import { prepareDecodedAudio } from './browser-pcm.js';
import { serveBrowserAudio } from './browser-worker-server.js';
import type { PrepareAudioSettings } from './preparation.js';

serveBrowserAudio(({ source, layout, settings }, abortSignal) => {
	if (!layout || !(source instanceof Uint8Array || Array.isArray(source))) throw new Error('Expected decoded PCM samples.');
	return prepareDecodedAudio(source, layout, { ...settings, abortSignal } as PrepareAudioSettings);
});
