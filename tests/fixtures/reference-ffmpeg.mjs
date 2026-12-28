import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

export function checkReferenceBuild(version, license) {
  const configuration = version.match(/^configuration: (.+)$/m)?.[1];
  assert(configuration?.trim(), 'FFmpeg must report its build configuration.');
  assert.doesNotMatch(configuration, /--enable-(?:gpl|nonfree|libfdk-aac|libx26[45])\b/, 'Use an LGPL-only FFmpeg executable.');
  assert.match(license, /GNU Lesser General Public License/, 'FFmpeg must report the LGPL.');
  return version.split(/\r?\n/)[0];
}

export const referenceFfmpeg = process.env.CASAI_REVIEW_FFMPEG;
export const referenceDecoder = referenceFfmpeg && checkReferenceBuild(
  execFileSync(referenceFfmpeg, ['-version'], { encoding: 'utf8' }),
  execFileSync(referenceFfmpeg, ['-hide_banner', '-L'], { encoding: 'utf8' }),
);
