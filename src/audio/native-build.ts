import { ConfigError } from '../errors.js';
import type { NativeAv } from './native-interface.js';

/** The optional peer's install name is shared by different node-av distributions. */
export async function loadNativeAv(filename: string): Promise<NativeAv> {
	// The bundled worker can run as either CommonJS or ESM.
	const { existsSync, readFileSync } = await import('node:fs');
	const { findPackageJSON } = await import('node:module');
	const { dirname, join } = await import('node:path');
	const manifest = findPackageJSON(filename);
	const install = 'Native audio requires the LGPL build. Run npm install node-av@npm:node-av-lgpl@7.1.0.';
	if (!manifest) throw new ConfigError(install);
	const { name } = JSON.parse(readFileSync(manifest, 'utf8')) as { name?: string };
	if (name !== 'node-av-lgpl') throw new ConfigError(install);

	// The binding loader prefers local binaries over its published platform package.
	for (const directory of ['build/Release', 'binary', '.']) {
		if (existsSync(join(dirname(manifest), directory, 'node-av.node'))) throw new ConfigError(install);
	}
	const av = await import(filename) as NativeAv;
	const configuration = (av as Partial<NativeAv>).getFFmpegInfo?.().configuration;
	if (!configuration?.trim() || /--enable-(?:gpl|nonfree|libfdk-aac|libx26[45])\b/.test(configuration)) throw new ConfigError(install);
	return av;
}
