// Type-checked against the same fork sources that the worker build bundles.
import { Input, BufferSource, BlobSource, ReadableStreamSource, UrlSource, AudioSampleSink, EncodedPacketSink, Conversion, Output,
  StreamTarget, WebMOutputFormat, Mp4OutputFormat, WavOutputFormat, MP4, QTFF, WEBM, MATROSKA, OGG, WAVE, FLAC, MP3,
  PCM_AUDIO_CODECS, UnsupportedInputFormatError, InvalidRecordingError, SourceCacheMissError, Logging, LogLevel, EncodedPacket, type ConversionAudioOptions } from 'mediabunny-casai';
import { ConfigError, ValidationError } from '../src/errors.js';
import { browserTargetSupported, prepareDecodedAudio, storageFormats } from '../src/audio/browser-pcm.js';
import { resampledFrameCount, sampleBytes } from '../src/audio/pcm-format.js';
import { browserFile } from '../src/audio/browser-file.js';
import { prepareBrowserInput, type RecordingOpen } from '../src/audio/browser-input.js';
import { type FileAudioFormat, checkPreparedAudioBytes, defaultPreparedAudioBytes } from '../src/audio/preparation.js';
import { readMovieHeader, observeMovieHeader, selectedMovieEdit, unverifiableMovie } from '../src/audio/movie-header.js';
import { audioResourceFetch } from '../src/audio/browser-resource.js';
import { serveBrowserAudio } from '../src/audio/browser-worker-server.js';

Logging.level = LogLevel.Silent;
const maxCacheSize = 256 * 1024;
// Bound optional copy inspection separately from the window retained by sequential readers.
const maxInspectionBytes = 256 * 1024;
const formats = [WAVE, MP3, FLAC, OGG, MATROSKA, WEBM, MP4, QTFF];
const pcmCodecs = { pcm_u8: 'pcm-u8', pcm_s16le: 'pcm-s16', pcm_s24le: 'pcm-s24', pcm_s32le: 'pcm-s32', pcm_f32le: 'pcm-f32', pcm_f64le: 'pcm-f64' } as const;
type PcmCodec = keyof typeof pcmCodecs;
const pcmCodecKeys = Object.keys(pcmCodecs) as PcmCodec[];

// The final check uses the bounded file that will be dispatched, including any padding introduced by the muxer.
async function checkCopiedDuration(audio: Uint8Array, limit: number | undefined) {
  if (limit === undefined) return;
  const file = new Input({ source: new BufferSource(audio), formats });
  try {
    const track = await file.getPrimaryAudioTrack();
    if (!track || !await track.fitsPlaybackDuration(limit)) throw new ValidationError('Cannot guarantee playback within fileAudioTarget.maxDurationSeconds.');
  } finally { file.dispose(); }
}
function openSource(source: RecordingOpen['source'], signal: AbortSignal, observeMovieBytes: (bytes: Uint8Array) => void) {
  const observe = (body: ReadableStream<Uint8Array>) => body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(bytes, controller) { observeMovieBytes(bytes); controller.enqueue(bytes); },
  }), { signal });
  if (typeof source === 'string') return new UrlSource(source, { fetchFn: audioResourceFetch(signal, observe), maxCacheSize, parallelism: 1, getRetryDelay: () => null });
  if (source instanceof Blob) return new BlobSource(source, { maxCacheSize, useStreamReader: false });
  if (source instanceof Uint8Array) return new BufferSource(source);
  return new ReadableStreamSource(observe(source), { maxCacheSize });
}

async function* prepare({ source, settings }: RecordingOpen, signal: AbortSignal) {
  const movie = observeMovieHeader();
  let observedMovieBytes = false;
  const media = openSource(source, signal, bytes => { observedMovieBytes = true; movie.write(bytes); });
  const input = new Input({ source: media, formats, formatOptions: {
    flac: { requireCompleteData: true, skipMetadataTags: true }, wave: { requireCompleteData: true, skipMetadataTags: true },
    ogg: { requireSingleLink: true, requireCompleteData: true },
    matroska: { skipMetadataTags: true, progressiveOpus: true, requireCompleteData: true },
    isobmff: { skipMetadataTags: true, requireCompleteData: true },
  } });
  let output: Output | undefined, conversion: Conversion | undefined;
  const stop = () => {
    input.dispose();
    if (conversion) void conversion.cancel().catch(() => {});
    if (output && output.state !== 'finalized') void output.cancel().catch(() => {});
  };
  signal.addEventListener('abort', stop, { once: true });
  try {
    const container = await input.getFormat();
    const selected = await input.getPrimaryAudioTrack();
    if (!selected) throw new ValidationError('The recording has no audio track.');
    const track = selected;
    const codec = await track.getCodec(), channels = await track.getNumberOfChannels(), rate = await track.getSampleRate();
    if (!codec) throw new ValidationError('Unsupported audio track configuration.');
    const target = settings.fileAudioTarget;
    const budget = settings.maxPreparedAudioBytes ?? defaultPreparedAudioBytes;
    const fileLimit = target?.maxBytes ?? budget;
    const rawRate = settings.inputAudioFormat?.rate;
    if (rawRate !== undefined && rawRate >= rate && (container === FLAC || container === WAVE && PCM_AUDIO_CODECS.some(pcm => pcm === codec))) {
      const duration = await track.getDurationFromMetadata();
      if (duration !== null) checkPreparedAudioBytes(2 * resampledFrameCount(Math.round(duration * rate), rate / rawRate), budget);
    }
    let origin = 0, end = Infinity;
    const seekable = source instanceof Blob || source instanceof Uint8Array;
    const withinInspectionBudget = async () => (await media.getSizeOrNull() ?? Infinity) <= maxInspectionBytes;
    let indexedMovie = false;
    if (container === MP4 || container === QTFF) {
      const header = observedMovieBytes ? movie.finish()
        : await readMovieHeader(async (position, count) => await media.readBytes(position, count) ?? new Uint8Array(0));
      indexedMovie = !header.fragmented;
      const tracks = await input.getAudioTracks(), audio = header.tracks.filter(t => t.handler === 'soun');
      const ids = header.tracks.map(t => t.id);
      if (ids.some(id => !id) || new Set(ids).size !== ids.length || header.tracks.some(t => !t.handler)
        || tracks.length !== audio.length || tracks[track.number - 1] !== track) unverifiableMovie();
      const trackId = audio[track.number - 1]?.id;
      if (!trackId) unverifiableMovie();
      const edit = selectedMovieEdit(header, trackId, 'leading-empty');
      // The demuxer already subtracts a bounded edit's media start from each timestamp.
      if (edit === 'splice') unverifiableMovie();
      if (edit?.duration) {
        origin = Number(edit.delay) / edit.timescale;
        end = Number(edit.duration) / edit.timescale;
      }
      else if (edit) origin = await track.getFirstTimestamp() + Number(edit.mediaStart) / edit.mediaScale;
    }
    // In a movie or Matroska, even uncompressed packets carry a playback clock. A flat WAV muxer loses it.
    const pcm = pcmCodecKeys.find(key => pcmCodecs[key] === codec);
    const packed = container !== WAVE && pcm;
    // An empty WAVE has a valid layout but no first packet for the copy muxer.
    if (container === WAVE && pcm && target?.format === 'wav'
      && !await new EncodedPacketSink(track).getFirstPacket({ metadataOnly: true })) {
      return yield* prepareDecodedAudio(new Uint8Array(0), { sampleRate: rate, channels, encoding: pcm }, settings);
    }
    const encoding = packed || (codec === 'pcm-s16' ? 'pcm_s16le' : 'pcm_f32le');
    const layout = { sampleRate: rate, channels, encoding };
    async function* playbackSamples() {
      const stride = sampleBytes[encoding] * channels, block = Math.max(1, Math.floor(65536 / stride));
      const originFrame = Math.round(origin * rate), endFrame = Math.round(end * rate);
      const clock = packed ? await track.getTimeResolution() : 0;
      const samples = packed ? new EncodedPacketSink(track).packets() : new AudioSampleSink(track).samples();
      let position: number | undefined, nextPacketFrame: number | undefined;
      for await (const sample of samples) {
        try {
          signal.throwIfAborted();

          let start = Math.round(sample.timestamp * rate);
          const count = sample instanceof EncodedPacket ? sample.data.byteLength / stride : sample.numberOfFrames;
          if (sample instanceof EncodedPacket) {
            if (!Number.isInteger(count)) throw new ValidationError('PCM packet ends with an incomplete audio frame.');
            const tick = Math.round(sample.timestamp * clock);
            // Consecutive PCM may round either way at exactly half a coarse container tick.
            if (nextPacketFrame !== undefined && Math.abs(nextPacketFrame * clock - tick * rate) <= rate / 2) start = nextPacketFrame;
            nextPacketFrame = start + count;
          } else {
            if (sample.sampleRate !== rate || sample.numberOfChannels !== channels) throw new ValidationError('Audio layout changed during preparation.');
            if (start < endFrame && start + count > endFrame) unverifiableMovie();
          }
          const first = Math.min(endFrame, Math.max(originFrame, start)), last = Math.min(start + count, endFrame);
          if (start + count <= originFrame) continue;
          // Start at the first playable sample. Only gaps between samples are pauses.
          position ??= first;
          if (first < position) throw new ValidationError('Cannot verify overlapping audio playback times.');
          while (position < first) {
            const frames = Math.min(block, first - position);
            const silence = new Uint8Array(frames * stride);
            if (encoding === 'pcm_u8') silence.fill(128);
            yield silence;
            position += frames;
          }
          while (position < last) {
            const offset = position - start, frames = Math.min(block, last - position);
            if (sample instanceof EncodedPacket) yield sample.data.subarray(offset * stride, (offset + frames) * stride);
            else {
              const data = new Uint8Array(frames * stride);
              sample.copyTo(data, { frameOffset: offset, frameCount: frames, format: encoding === 'pcm_s16le' ? 's16' : 'f32', planeIndex: 0 });
              yield data;
            }
            position += frames;
          }
          if (position === endFrame) return;
        } finally { if (!(sample instanceof EncodedPacket)) sample.close(); }
      }

    }
    if (packed) return yield* prepareDecodedAudio(playbackSamples(), layout, settings);

    async function mux(profile: FileAudioFormat, options: ConversionAudioOptions, copy: boolean) {
      let pcmStart: number | undefined;
      // Native WAV conversion emits even-width PCM16 or float32 samples. Account for every data byte, including synthesized silence.
      const format = profile.format === 'wav' ? new WavOutputFormat(copy ? {} : { onHeader(data, start) { pcmStart = start + data.byteLength; } })
        : profile.format === 'webm' ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: false });
      const buffer = browserFile(fileLimit);
      output = new Output({ format, target: new StreamTarget(new WritableStream({ write({ position, data }) {
        if (pcmStart !== undefined) checkPreparedAudioBytes(position + data.byteLength - pcmStart, budget);
        buffer.write(position, data);
      } })) });
      output.setMetadataTags({});
      const start = copy ? Math.max(origin, await track.getFirstTimestamp()) : origin;
      if (start >= end) unverifiableMovie();
      conversion = await Conversion.init({ input, output, composable: true, showWarnings: false, tracks: 'all',
        video: { discard: true }, audio: candidate => candidate === track ? options : { discard: true },
        trim: { start, ...(Number.isFinite(end) && { end }) },
        ...(copy && { copy: { mode: 'forced', shiftTolerance: 0, boundaryTolerance: 0 } }) });
      if (conversion.utilizedTracks.length !== 1 || conversion.utilizedTracks[0] !== track || output.tracks.length !== 1) {
        await output.cancel(); output = conversion = undefined;
        return;
      }
      const metadata = output.tracks[0].metadata;
      delete metadata.name; delete metadata.languageCode; delete metadata.disposition;
      await output.start(); await conversion.execute();
      signal.throwIfAborted();

      await output.finalize();
      const audio = buffer.bytes();
      await checkCopiedDuration(audio, target?.maxDurationSeconds);
      return { audio, format: { format: profile.format, codec: profile.codec, rate: options.sampleRate ?? rate,
        channels: options.numberOfChannels ?? channels,
        ...(profile.format === 'wav' && { sampleFormat: storageFormats[profile.codec as PcmCodec] }) } };
    }
    // A copy that starts and fails ends the invocation. Select the fallback before reading packets for the muxer.
    if (target) for (const profile of [target, ...target.alternatives ?? []]) {
      if (!browserTargetSupported(profile)) continue;
      const wanted = profile.codec === 'libopus' ? 'opus' : profile.codec === 'aac' ? 'aac' : pcmCodecs[profile.codec as PcmCodec];
      if (wanted !== codec || profile.rate && profile.rate !== rate || profile.channels && profile.channels !== channels) continue;
      if (wanted === 'opus' && target.format === 'wav') {
        if (await track.getFirstTimestamp() < 0) continue;
        // Ogg needs a verified final granule before choosing a WebM alternative.
        // WebM can copy progressively, rejecting a later unrepresentable edit during muxing.
        if (seekable && await withinInspectionBudget()) {
          let trimmed = false;
          for await (const packet of new EncodedPacketSink(track).packets(undefined, undefined, { metadataOnly: true })) {
            if (packet.sideData.audioCodecDelay || packet.sideData.audioEndTrimmed) { trimmed = true; break; }
          }
          if (trimmed) continue;
        } else if (container === OGG) continue;
      }
      if (wanted === 'aac' && Number.isFinite(end)) {
        // Forced copy checks the start boundary, but can still include an entire packet crossing the edit's end.
        if (!indexedMovie && (!seekable || target.format === 'wav') && !await withinInspectionBudget()) continue;
        const endFrame = Math.round(end * rate);
        const last = await new EncodedPacketSink(track).getPacket((endFrame - 1) / rate, { metadataOnly: true });
        if (!last || last.duration <= 0 || Math.round((last.timestamp + last.duration) * rate) !== endFrame) continue;
      }
      if (wanted === 'aac' && target.maxDurationSeconds !== undefined) {
        if (target.format === 'wav') {
          // All AAC alternatives share the cap. Keep the source for WAV if inspecting it would require a replay.
          if (!indexedMovie && !await withinInspectionBudget()) break;
          if (!await track.fitsPlaybackDuration(target.maxDurationSeconds)) break;
        } else if (await track.getAacPacketFrameCount() === null) {
          throw new ValidationError('Cannot verify the AAC frame length for fileAudioTarget.maxDurationSeconds.');
        }
      }
      const file = await mux(profile, { codec: wanted }, true);
      if (file) return file;
    }
    if (target && target.format !== 'wav') throw new ValidationError('The recording cannot be copied to the requested file target.');
    if (container === MP3) throw new ValidationError('Cannot verify the playable MP3 end on this browser codec build.');
    if (codec === 'vorbis') throw new ValidationError('Cannot verify Vorbis playback boundaries on this browser codec build.');
    const config = await track.getDecoderConfig();
    if (!config) throw new ValidationError('Unsupported audio track configuration.');
    if (!PCM_AUDIO_CODECS.some(pcm => pcm === codec)) {
      if (typeof AudioDecoder === 'undefined') throw new ConfigError('The recording requires WebCodecs AudioDecoder in a secure context.');
      if (!(await AudioDecoder.isConfigSupported(config)).supported) throw new ValidationError('The selected audio track cannot be decoded.');
    }
    if (target?.codec === 'pcm_f32le' && (target.channels ?? channels) === channels && (container === WAVE || container === FLAC)) {
      const file = await mux(target, { codec: pcmCodecs[target.codec], forceTranscode: true, sampleRate: target.rate ?? rate,
        numberOfChannels: channels, sampleFormat: 'f32' }, false);
      if (file) return file;
    }
    if (target && target.codec !== 'pcm_s16le') throw new ValidationError('Cannot preserve the requested WAV precision.');
    // Copy eligibility was decided on the original track before opening a decoder.
    const primary = target ? { ...settings, fileAudioTarget: { ...target, alternatives: [] } } : settings;
    return yield* prepareDecodedAudio(playbackSamples(), layout, primary);
  } catch (error) {
    if (error instanceof UnsupportedInputFormatError) throw new ValidationError('Unsupported recording container.');
    if (error instanceof SourceCacheMissError) {
      throw new ValidationError('This recording needs earlier bytes outside the 256 KiB stream window. Pass a File or Blob, or use a URL that supports byte ranges. This can happen with interleaved video or an index at the end.');
    }
    if (error instanceof InvalidRecordingError) throw new ValidationError(error.message);
    throw error;
  } finally {
    signal.removeEventListener('abort', stop);
    if (output && output.state !== 'finalized') await Promise.allSettled([conversion?.cancel(), output.cancel()]);
    input.dispose();
  }
}
serveBrowserAudio((request, signal) => prepareBrowserInput(request, signal, prepare));
