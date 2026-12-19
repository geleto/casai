# Third-party material in the audio patches

## Vercel AI SDK

`ai-sdk-transcription.patch` and `ai-sdk-realtime-turn.patch` include source and documentation from the Vercel AI SDK. Copyright 2023 Vercel, Inc. The upstream material is licensed under Apache License 2.0. Casai's patches change transcription uploads, streaming and realtime turn handling, and include the associated tests and documentation. Each diff identifies its modified paths. [Upstream revision](https://github.com/vercel/ai/tree/c39dedf99de495531017b7805dd7a99209798828) · [Apache License 2.0](../../LICENSE)

## Mediabunny

The [Casai fork](https://github.com/geleto/mediabunny/tree/casai) modifies recorder input, timestamps and packet handling in Mediabunny v1.66.8. Copyright (c) 2026-present, Vanilagy and contributors. The covered source and its modifications are available under the Mozilla Public License 2.0. The [build](../../scripts/build-recording-worker.mjs) copies the linked fork or reproduces its changes from the pinned npm release, [shared files](../../vendor/mediabunny/) and [temporary patch](../../vendor/mediabunny/recorder-timing.patch). Casai includes the corresponding modified source, license and notice under `dist/vendor/mediabunny/` in the package. [Upstream revision](https://github.com/Vanilagy/mediabunny/tree/4a470008c6ec73c0ae614d7446e84374f78770ac) · [Mozilla Public License 2.0](../../vendor/mediabunny/LICENSE)
