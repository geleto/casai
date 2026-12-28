# A type import from ai fails strict declaration checking with exactOptionalPropertyTypes

I re-export `TranscriptionModel` in a one-line TypeScript file. With `exactOptionalPropertyTypes` enabled, **the compiler reports 19 errors in the installed SDK declarations**. My example declares no tools and makes no runtime calls.

### How to reproduce

Unzip `exact-optional-types.zip`. Run `npm ci --ignore-scripts` and `npm test`.

```ts
export type { TranscriptionModel } from 'ai';
```

The project uses NodeNext, `strict: true` and `skipLibCheck: false`. Both Node and JSON Schema types are installed. The same import passes with `npm test -- --exactOptionalPropertyTypes false`.

| Declaration | Diagnostics |
| --- | --- |
| `@ai-sdk/provider-utils@5.0.99` | Seven TS2344 errors. The first traces the `Tool` constraint through `DynamicTool` and an optional `execute` property. |
| `ai@7.1.21` | Eleven more TS2344 errors involving tools. TS2420 also reports `DefaultStepResult.experimental_steeringMessages` as possibly `undefined` where `StepResult` requires a value if the property is present. |

I also saw seven provider-utils errors and twelve core errors with `ai@7.0.183`. Both compilers reported the same counts.

### Expected behavior

A strict consumer should be able to distinguish an absent property from an explicit `undefined` without errors inside the SDK declarations. [Issue #14703](https://github.com/vercel/ai/issues/14703) concerned a UI message part. This example uses the core package alone.

_AI SDK 7.1.21 · TypeScript 7.0.2 and 7.1.2 on Windows 11 · Written and tested with the help of an AI assistant._
