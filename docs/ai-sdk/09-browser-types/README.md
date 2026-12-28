# Importing TranscriptionModel in a DOM-only project requires Node types

My browser code only exports a type from `ai`. With strict declaration checking, **TypeScript reports five TS2591 errors** for `Buffer`, `node:http` and `http`.

### How to reproduce

Unzip `browser-types.zip`. Run `npm ci --ignore-scripts` and `npm test`. The entire program is one line.

```ts
export type { TranscriptionModel } from 'ai';
```

The configuration uses ES2022, DOM, NodeNext resolution, `types: []` and `skipLibCheck: false`. Node types are installed for the control. Run `npm test -- --types node` to include them explicitly. That build succeeds with no other change.

### Expected behavior

Could a browser-only import avoid the Node declaration dependencies, or could the browser setup instructions document that Node ambient types are required? This is a type-checking issue. The example emits no JavaScript.

_AI SDK 7.1.21 · TypeScript 7.0.2 on Windows 11 · Written and tested with the help of an AI assistant._
