# WebCodecs declarations conflict with TypeScript’s DOM library

I use `EncodedPacketSink` in a browser project with strict declaration checking. **Importing Mediabunny 1.66.8 produces five type errors** before the code can run.

### How to reproduce

Unzip `webcodecs-types.zip`. Run `npm ci --ignore-scripts` and `npm test`. The example opens a WebM buffer and asks for the first audio packet. No media file is needed for the type check.

| Diagnostic | Conflict |
| --- | --- |
| TS2374, twice | Duplicate numeric index signature |
| TS2300, twice | Duplicate `ImageBufferSource` |
| TS2717 | `data` has incompatible `BufferSource` and `AllowSharedBufferSource` types |

### What worked

Mediabunny pulls in `@types/dom-webcodecs@0.1.13`. Add this top-level entry to the example’s `package.json`, then run `npm install --ignore-scripts` and `npm test`.

```json
"overrides": { "@types/dom-webcodecs": "0.1.19" }
```

The example passes with `skipLibCheck: false` and the same DOM libraries. I also checked the compiler boundary with the same browser import in a [packed fork with the dependency update](https://github.com/geleto/mediabunny/commit/4e35f5a3102e741773f8578533edf4911e9c4482).

| Compiler | 0.1.13 | 0.1.19 |
| --- | --- | --- |
| TypeScript 5.7.3 | Passes | Missing `ImageBufferSource` |
| TypeScript 5.8.3 | Four errors | Passes |
| TypeScript 5.9.3, 6.0.3, 7.0.2 and 7.1.2 | Five errors | Passes |

[Issue #28](https://github.com/Vanilagy/mediabunny/issues/28) concerned missing WebCodecs types on older compilers. Here the conflict starts when a newer compiler supplies DOM declarations. Could the package update its WebCodecs dependency and document the new TypeScript 5.8 minimum so consumers can keep strict checking without an override?

_Mediabunny 1.66.8 · TypeScript 7.0.2 on Windows 11 · Written and tested with the help of an AI assistant._
