#!/usr/bin/env bash
set -euo pipefail

# FFmpeg 9 is required for the authored AAC and ALAC movie edits. Keep the CLI out of Casai.
target=$(node -p "process.platform + '-' + process.arch")
mkdir -p .cache/ffmpeg
dir=$(mktemp -d .cache/ffmpeg/lgpl.XXXXXXXX)
fetch() {
  curl -fsSL --retry 3 "$1" -o "$dir/archive"
  node --input-type=module - "$dir/archive" "$2" <<'JS'
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
const hash = createHash('sha256');
for await (const chunk of createReadStream(process.argv[2])) hash.update(chunk);
if (hash.digest('hex') !== process.argv[3]) throw new Error('FFmpeg archive checksum mismatch');
JS
}

case "$target" in
  win32-x64)   platform=win64;      sha=9d37c564e0d01c18cde184a079fa6ef04d7d2783ada41da81d04165cc8f1a650 ;;
  win32-arm64) platform=winarm64;   sha=d1981518b99a1c05d6b864200b1ac9459b09e2ee174feffe84b6e6bb0bfa79e2 ;;
  linux-x64)   platform=linux64;    sha=6046d6731b26f58887e953561551d254a6eec9fbca4100dfeab56e19af8328d5 ;;
  linux-arm64) platform=linuxarm64; sha=3d1f66827a73ce5a446312bc4924234dc1515726d3743e2df35c0177e1f82128 ;;
  darwin-x64|darwin-arm64)
    # The pinned binary release covers Windows and Linux. Build the same release series on macOS.
    fetch https://ffmpeg.org/releases/ffmpeg-9.0.2.tar.xz 8c3850283eb25fa026482078a04051e0be17347b09ef81a0849bec15a96e002e
    (
      brew install pkgconf opus libvorbis libvpx
      cd "$dir"
      tar -xf archive --strip-components=1
      ./configure --disable-autodetect --disable-gpl --disable-nonfree --disable-debug --disable-doc \
        --disable-ffplay --disable-ffprobe --disable-x86asm --enable-zlib --enable-libopus --enable-libvorbis --enable-libvpx
      make -j"$(sysctl -n hw.ncpu)" ffmpeg
    ) >&2
    ;;
  *) echo "Unsupported playback target $target" >&2; exit 1 ;;
esac

exe=ffmpeg
if [[ "$target" != darwin-* ]]; then
  name="ffmpeg-n9.0.2-39-g7adfbe40dc-$platform-lgpl-9.0"
  url="https://github.com/BtbN/FFmpeg-Builds/releases/download/autobuild-2026-10-31-12-59/$name"
  if [[ "$target" == win32-* ]]; then
    exe=ffmpeg.exe
    fetch "$url.zip" "$sha"
    unzip -p "$dir/archive" "$name/bin/$exe" > "$dir/$exe"
  else
    fetch "$url.tar.xz" "$sha"
    tar -xJOf "$dir/archive" "$name/bin/$exe" > "$dir/$exe"
    chmod +x "$dir/$exe"
  fi
fi
node --input-type=module - "$dir/$exe" <<'JS'
import { resolve } from 'node:path';
process.env.CASAI_REVIEW_FFMPEG = resolve(process.argv[2]);
const { referenceDecoder } = await import('./tests/fixtures/reference-ffmpeg.mjs');
console.error(referenceDecoder);
console.log(process.env.CASAI_REVIEW_FFMPEG);
JS
