# Installing @ai-sdk/provider leaves its public json-schema types unresolved

In a clean TypeScript project I only re-export a model type. The compiler reports **TS7016 in the first line of `@ai-sdk/provider/dist/index.d.ts`**. Another project with a development tool that happened to install the missing declarations passed.

### How to reproduce

Unzip `json-schema-types.zip`. Run `npm ci --ignore-scripts` and `npm test`. The entire program is one line.

```ts
export type { LanguageModelV4 } from '@ai-sdk/provider';
```

The project uses strict NodeNext resolution with `skipLibCheck: false`. The installed package imports `JSONSchema7` and `JSONSchema7Definition` from `json-schema`. Its dependencies bring in `json-schema@0.4.0`. The matching declarations are listed only under development dependencies.

### Expected behavior

A type import from the installed provider should resolve its referenced public types. Installing `npm install -D --save-exact @types/json-schema@7.0.15` and rerunning `npm test` clears the error. I also saw the missing declarations when importing `TranscriptionModel` from `ai@7.1.21` with Node types available.

_@ai-sdk/provider 4.0.43 · TypeScript 7.0.2 and 7.1.2 on Windows 11 · Written and tested with the help of an AI assistant._
