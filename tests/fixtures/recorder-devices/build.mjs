import { build } from 'esbuild';

await build({
  stdin: { contents: "export { Transcriber, Translator } from 'casai'; export { createOpenAI } from '@ai-sdk/openai';", resolveDir: process.cwd() },
  bundle: true, platform: 'browser', minify: true, target: 'es2022', format: 'iife', globalName: 'casaiAudio',
  outfile: 'tests/fixtures/recorder-devices/casai-audio.js',
});
