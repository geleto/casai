# Third-party material in the qualification patches

## Vercel AI SDK

`ai-sdk-transcription.patch` and `ai-sdk-realtime-turn.patch` include source and documentation from the Vercel AI SDK. Copyright 2023 Vercel, Inc. The upstream material is licensed under Apache License 2.0. Casai's patches change transcription uploads, streaming and realtime turn handling, and include the associated tests and documentation. Each diff identifies its modified paths. [Upstream revision](https://github.com/vercel/ai/tree/c39dedf99de495531017b7805dd7a99209798828) · [Apache License 2.0](../../LICENSE)

## Mediabunny

`mediabunny-recorder-timing.patch` includes source from Mediabunny v1.66.5. Copyright (c) 2026-present, Vanilagy and contributors. The covered source and its modifications are available under the Mozilla Public License 2.0. Casai's patch changes recorder input, timestamps and packet handling. The qualification build includes the corresponding modified source, license and source-location notice in `vendor/mediabunny/` alongside the compiled worker. [Upstream revision](https://github.com/Vanilagy/mediabunny/tree/52ca0157194bad6ae3f2a4238cf7cffaa7b8449a) · [Mozilla Public License 2.0](LICENSE-Mediabunny.txt)
