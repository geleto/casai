import { prepareDecodedAudio } from './browser-pcm.js';
import { serveBrowserAudio } from './browser-worker-server.js';
import type { PrepareAudioSettings } from './preparation.js';

serveBrowserAudio(({ source, layout, settings }, abortSignal) => {
	if (!layout || typeof source === 'string' || source instanceof ReadableStream) throw new Error('Expected decoded PCM samples.');
	const options = { ...settings, abortSignal } as PrepareAudioSettings;
	return source instanceof Blob ? prepareDecodedAudio(source.stream(), layout, options, source.size)
		: prepareDecodedAudio(source, layout, options);
});
