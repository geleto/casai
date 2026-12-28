# Returning a file from a Cascada script evaluates an unused getter

I pass a file through a script to an upload step. The file exposes base64 and byte representations. The upload only needs base64. **`return authored` invokes the byte getter before the upload can choose a representation.** If that getter throws, the script fails. When both representations work, returning the file reads each twice.

### How to reproduce

Extract `accessor-input.zip`. Run `npm ci --ignore-scripts` and `npm test`. The example uses only the published engine. This is the failing case.

```js
import { AsyncEnvironment } from 'cascada-engine';

const file = {
  mediaType: 'application/pdf',
  get base64() { return 'UERG'; },
  get uint8Array() { throw new Error('unused bytes'); },
};
const env = new AsyncEnvironment(null);
await env.renderScriptString('return authored', { authored: [file] });
```

| Script or input | Base64 reads | Byte reads | Result |
| --- | ---: | ---: | --- |
| `return authored[0].mediaType` | 0 | 0 | `application/pdf` |
| `return authored[0].base64` | 1 | 0 | `UERG` |
| Select just the media type and base64 in the script | 1 | 0 | File returned |
| Select those fields in the host before calling the script | 1 | 0 | File returned |
| `return authored`, byte getter throws | 1 | **1** | `unused bytes` |
| `return authored`, both getters work | **2** | **2** | File returned |

The last two rows give the same results for plain and frozen files. The example snapshots the counts before the host reads the returned file. The host selection row includes the read made to prepare the input.

### Expected behavior

A script that simply returns the input should preserve access to the file without evaluating either getter. The caller should still be able to read `base64` afterwards. Dropping both getters would lose the content.

### Where I looked

In `dist/runtime/errors.js`, `markValuePromiseHandled` visits each own enumerable key by reading `value[key]`. The runtime walks arguments and stored values. Could the promise traversal avoid invoking accessors while preserving the original file?

_Cascada Engine 0.7.0 · Node 24.14.1 on Windows 11 x64 · Written and tested with the help of an AI assistant._
