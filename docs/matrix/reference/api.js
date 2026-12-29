// Generated from installed public declarations. AI SDK: Apache-2.0; Cascada: BSD-2-Clause.
// Modified by Casai: extracted, deduplicated and grouped for documentation. See THIRD_PARTY.md for notices and licenses.
export default {
  "packages": {
    "casai": "0.7.0",
    "ai": "7.1.21",
    "@ai-sdk/provider-utils": "5.0.99",
    "@ai-sdk/provider": "4.0.43",
    "cascada-engine": "0.7.0"
  },
  "definitions": {
    "Template": {
      "name": "Template",
      "main": "template",
      "defaultMode": "async-template",
      "modifiers": {
        "withTemplate": "async-template",
        "loadsTemplate": "async-template-name"
      },
      "toolModes": [
        "async-template",
        "async-template-name"
      ],
      "required": [],
      "inlineRequired": [
        "template"
      ],
      "keys": [
        "template"
      ]
    },
    "Script": {
      "name": "Script",
      "main": "script",
      "defaultMode": "async-script",
      "modifiers": {
        "withScript": "async-script",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "async-script",
        "async-script-name"
      ],
      "required": [],
      "inlineRequired": [
        "script"
      ],
      "fixedSettings": [
        "schema"
      ],
      "keys": [
        "script",
        "schema"
      ]
    },
    "Function": {
      "name": "Function",
      "main": "execute",
      "defaultMode": null,
      "modifiers": {},
      "toolModes": [
        null
      ],
      "required": [
        "execute"
      ],
      "fixedSettings": [
        "execute",
        "schema"
      ],
      "keys": [
        "execute",
        "schema"
      ]
    },
    "LLMAgent": {
      "name": "LLMAgent",
      "main": "prompt",
      "defaultMode": "text",
      "modifiers": {
        "withText": "text",
        "withTemplate": "async-template",
        "loadsText": "text-name",
        "loadsTemplate": "async-template-name",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-template",
        "async-template-name",
        "async-script",
        "async-script-name",
        "text",
        "text-name"
      ],
      "required": [
        "model"
      ],
      "toolRequired": [
        "prompt"
      ],
      "asStream": true
    },
    "Decision": {
      "name": "Decision",
      "defaultMode": "text",
      "main": "state",
      "structured": "parts",
      "modifiers": {
        "withText": "text",
        "withTemplate": "async-template",
        "loadsText": "text-name",
        "loadsTemplate": "async-template-name",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-template",
        "async-template-name",
        "async-script",
        "async-script-name",
        "text",
        "text-name"
      ],
      "required": [
        "model",
        "questions"
      ],
      "fixedSettings": [
        "questions"
      ]
    },
    "Embedder": {
      "name": "Embedder",
      "defaultMode": "text",
      "main": "input",
      "modifiers": {
        "withText": "text",
        "withTemplate": "async-template",
        "loadsText": "text-name",
        "loadsTemplate": "async-template-name",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [],
      "required": [
        "model"
      ]
    },
    "Reranker": {
      "name": "Reranker",
      "defaultMode": "text",
      "main": "query",
      "modifiers": {
        "withText": "text",
        "withTemplate": "async-template",
        "loadsText": "text-name",
        "loadsTemplate": "async-template-name",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-template",
        "async-template-name",
        "async-script",
        "async-script-name",
        "text",
        "text-name"
      ],
      "required": [
        "model"
      ]
    },
    "ImageGenerator": {
      "name": "ImageGenerator",
      "defaultMode": "text",
      "main": "prompt",
      "structured": "image",
      "modifiers": {
        "withText": "text",
        "withTemplate": "async-template",
        "loadsText": "text-name",
        "loadsTemplate": "async-template-name",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-template",
        "async-template-name",
        "async-script",
        "async-script-name",
        "text",
        "text-name"
      ],
      "required": [
        "model"
      ]
    },
    "Transcriber": {
      "name": "Transcriber",
      "main": "audio",
      "defaultMode": "text",
      "modifiers": {
        "withAudio": "text",
        "loadsAudio": "audio-resource",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-script",
        "async-script-name",
        "text",
        "audio-resource"
      ],
      "required": [
        "model"
      ],
      "asStream": true
    },
    "SpeechGenerator": {
      "name": "SpeechGenerator",
      "defaultMode": "text",
      "main": "text",
      "modifiers": {
        "withText": "text",
        "withTemplate": "async-template",
        "loadsText": "text-name",
        "loadsTemplate": "async-template-name",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-template",
        "async-template-name",
        "async-script",
        "async-script-name",
        "text",
        "text-name"
      ],
      "required": [
        "model"
      ],
      "asStream": true
    },
    "Translator": {
      "name": "Translator",
      "defaultMode": "text",
      "main": "audio",
      "modifiers": {
        "withAudio": "text",
        "loadsAudio": "audio-resource",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-script",
        "async-script-name",
        "text",
        "audio-resource"
      ],
      "required": [
        "model"
      ],
      "toolRequired": [
        "inputAudioFormat",
        "targetLanguage"
      ],
      "asStream": true
    },
    "VoiceAgentBackend": {
      "name": "VoiceAgentBackend",
      "defaultMode": "text",
      "main": "instructions",
      "modifiers": {
        "withText": "text",
        "withTemplate": "async-template",
        "loadsText": "text-name",
        "loadsTemplate": "async-template-name",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [],
      "required": [
        "model"
      ],
      "fixedSettings": [
        "model"
      ]
    },
    "TranscriberStream": {
      "name": "Transcriber",
      "main": "audio",
      "defaultMode": "text",
      "modifiers": {
        "withAudio": "text",
        "loadsAudio": "audio-resource",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-script",
        "async-script-name",
        "text",
        "audio-resource"
      ],
      "required": [
        "model"
      ],
      "asStream": true
    },
    "SpeechGeneratorStream": {
      "name": "SpeechGenerator",
      "defaultMode": "text",
      "main": "text",
      "modifiers": {
        "withText": "text",
        "withTemplate": "async-template",
        "loadsText": "text-name",
        "loadsTemplate": "async-template-name",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-template",
        "async-template-name",
        "async-script",
        "async-script-name",
        "text",
        "text-name"
      ],
      "required": [
        "model"
      ],
      "asStream": true
    },
    "TranslatorStream": {
      "name": "Translator",
      "defaultMode": "text",
      "main": "audio",
      "modifiers": {
        "withAudio": "text",
        "loadsAudio": "audio-resource",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "function",
        "async-script",
        "async-script-name",
        "text",
        "audio-resource"
      ],
      "required": [
        "model"
      ],
      "toolRequired": [
        "inputAudioFormat",
        "targetLanguage"
      ],
      "asStream": true
    },
    "VoiceAgentClient": {
      "name": "VoiceAgentClient",
      "main": null,
      "defaultMode": null,
      "modifiers": {},
      "toolModes": [],
      "required": [
        "model",
        "api"
      ],
      "fixedSettings": [
        "model"
      ]
    },
    "VideoGenerator": {
      "name": "VideoGenerator",
      "main": "prompt",
      "defaultMode": "text",
      "structured": "image",
      "modifiers": {
        "withText": "text",
        "withTemplate": "async-template",
        "withScript": "async-script",
        "withFunction": "function",
        "loadsText": "text-name",
        "loadsTemplate": "async-template-name",
        "loadsScript": "async-script-name"
      },
      "toolModes": [
        "text",
        "async-template",
        "async-script",
        "function",
        "text-name",
        "async-template-name",
        "async-script-name"
      ],
      "required": [
        "model"
      ]
    }
  },
  "shapes": {
    "Template_config": [
      "inputSchema-f335a5a81f68",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "tools-05ebb5c95a02",
      "toolsContext-492a80518673",
      "template-902b6327f5ff"
    ],
    "Template_settings": [
      "template-902b6327f5ff",
      "inputSchema-f335a5a81f68",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "tools-05ebb5c95a02",
      "toolsContext-492a80518673"
    ],
    "Template_inputs": [
      "direct-c287cb6ac7c7",
      "template-7349d7682caf",
      "prepared-01eff35c8614"
    ],
    "Script_config": [
      "inputSchema-f335a5a81f68",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "tools-05ebb5c95a02",
      "toolsContext-492a80518673",
      "schema-288e8cf2b21a",
      "script-56e0c02bea00"
    ],
    "Script_settings": [
      "script-3ee7336160ef",
      "schema-288e8cf2b21a",
      "inputSchema-f335a5a81f68",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "tools-05ebb5c95a02",
      "toolsContext-492a80518673"
    ],
    "Script_inputs": [
      "direct-b5cef17f1666",
      "template-7349d7682caf",
      "prepared-360e241e4dcb"
    ],
    "Function_config": [
      "inputSchema-434f89f77423",
      "schema-1d2155b590a2",
      "execute-5deb85869c1d",
      "context-884c05d5299f",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "tools-05ebb5c95a02",
      "toolsContext-492a80518673"
    ],
    "Function_settings": [
      "inputSchema-434f89f77423",
      "schema-1d2155b590a2",
      "execute-5deb85869c1d",
      "context-884c05d5299f",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "tools-05ebb5c95a02",
      "toolsContext-492a80518673"
    ],
    "Function_inputs": [
      "direct-61182c4fc774",
      "template-7349d7682caf",
      "prepared-d70b23f5570a"
    ],
    "LLMAgent_config": [
      "inputSchema-d2ab2b864d21",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "tools-d8cac053f1e9",
      "toolsContext-be97e33328f3",
      "runtimeContext-7a52caf017f8",
      "providerOptions-d3aeca93b43b",
      "id-7c420ba44547",
      "output-960376aadf77",
      "maxOutputTokens-53d4ec0e156e",
      "temperature-cab974fcce98",
      "topP-2cd6f518c736",
      "topK-fcd5acd44b7e",
      "presencePenalty-23fbfe5bbceb",
      "frequencyPenalty-8844d911c48a",
      "stopSequences-b289a522052b",
      "seed-e2d88be1fc69",
      "reasoning-d9c74cbfc129",
      "maxRetries-7938437d427d",
      "headers-410acdbefcb8",
      "timeout-a709c4a157cf",
      "instructions-e8775302e727",
      "allowSystemInMessages-1eb1500544d3",
      "prompt-dbcb70464d4d",
      "model-4bbc9d3b7024",
      "toolChoice-f0e94121fba9",
      "telemetry-d02c55cd2040",
      "experimental_sandbox-bab48c510ecb",
      "activeTools-6af60f0e89a4",
      "toolOrder-3b8436aae603",
      "toolCallConcurrency-ce44ce028309",
      "experimental_toolCallers-ccde05be1d4a",
      "experimental_toolApprovalSecret-406ae5224a7b",
      "include-99e2c04f3e03",
      "streamRetries-4e01b6c3fe79",
      "stopWhen-fb42ba28c06a",
      "toolApproval-6a9876dda4cd",
      "experimental_download-339211b44f67",
      "repairToolCall-5401ceab17c1",
      "experimental_refineToolInput-fdf12acc03d8",
      "onStart-c175b325404b",
      "onStepStart-9053e2711378",
      "onLanguageModelCallStart-d5f244e3950e",
      "onLanguageModelCallEnd-25e2e9bc83ca",
      "onToolExecutionStart-81d084f43eb0",
      "onToolExecutionEnd-e56d20dd0b14",
      "onStepEnd-8b3fdb23f1d8",
      "onStepError-97a24c8aaa0f",
      "onWarning-297284192218",
      "onEnd-3644bf4f2d1c",
      "experimental_transform-89cd4ae316b3",
      "onChunk-53740e0f058c",
      "onError-74cbedca876d",
      "onAbort-1aceb31e0923",
      "prepareCall-1ce8440c2874",
      "prepareStep-b1fc7f13d5d4"
    ],
    "LLMAgent_settings": [
      "runtimeContext-7a52caf017f8",
      "providerOptions-d3aeca93b43b",
      "maxOutputTokens-53d4ec0e156e",
      "temperature-cab974fcce98",
      "topP-2cd6f518c736",
      "topK-fcd5acd44b7e",
      "presencePenalty-23fbfe5bbceb",
      "frequencyPenalty-8844d911c48a",
      "stopSequences-b289a522052b",
      "seed-e2d88be1fc69",
      "reasoning-d9c74cbfc129",
      "maxRetries-7938437d427d",
      "headers-410acdbefcb8",
      "timeout-a709c4a157cf",
      "instructions-e8775302e727",
      "allowSystemInMessages-1eb1500544d3",
      "model-4bbc9d3b7024",
      "toolChoice-f0e94121fba9",
      "stopWhen-145134f3c704",
      "telemetry-d02c55cd2040",
      "experimental_sandbox-bab48c510ecb",
      "activeTools-6af60f0e89a4",
      "toolOrder-3b8436aae603",
      "toolCallConcurrency-ce44ce028309",
      "toolApproval-7d5976e33a18",
      "experimental_toolCallers-ccde05be1d4a",
      "experimental_toolApprovalSecret-406ae5224a7b",
      "experimental_download-525e516ee536",
      "repairToolCall-a9209f6cf014",
      "experimental_refineToolInput-29166dc6592f",
      "onStart-5eb782d7299c",
      "onStepStart-43e5e888e833",
      "onLanguageModelCallStart-000ffe8e3a4d",
      "onLanguageModelCallEnd-73c7d4a04150",
      "onToolExecutionStart-c11e0ee4534d",
      "onToolExecutionEnd-3d11c9a569c9",
      "onStepEnd-0614cfec6ae0",
      "onStepError-e0d5d9a1dcbf",
      "onWarning-fea7aa7d70f2",
      "onEnd-7597088a197c",
      "include-99e2c04f3e03",
      "experimental_transform-662e1739faba",
      "onChunk-3c49e043af44",
      "onError-10b2a357e9ef",
      "streamRetries-4e01b6c3fe79",
      "onAbort-d83819de7fd6",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "id-7c420ba44547",
      "output-960376aadf77",
      "prompt-dbcb70464d4d",
      "inputSchema-d2ab2b864d21",
      "tools-d8cac053f1e9",
      "toolsContext-be97e33328f3"
    ],
    "LLMAgent_inputs": [
      "direct-92236f2a65ad",
      "template-cb881cd7cb54",
      "prepared-3c21b736ebb0"
    ],
    "Decision_config": [
      "runtimeContext-781087639fb6",
      "providerOptions-2d16db7426c3",
      "maxOutputTokens-4b361df78022",
      "reasoning-cb1845db8571",
      "maxRetries-29536e662600",
      "headers-53df263d88c5",
      "model-4291eb0cadce",
      "telemetry-f33aa7f74a1d",
      "experimental_download-d875cad0f4b5",
      "onStart-50bbc4a76f10",
      "onEnd-9a8a00d83003",
      "questions-bd193bcabfdd",
      "state-c4ae0af1c70d",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "Decision_settings": [
      "runtimeContext-781087639fb6",
      "providerOptions-2d16db7426c3",
      "maxOutputTokens-4b361df78022",
      "reasoning-cb1845db8571",
      "maxRetries-29536e662600",
      "abortSignal-2cd2b742b92d",
      "headers-53df263d88c5",
      "model-6877050ce8b2",
      "telemetry-f33aa7f74a1d",
      "experimental_download-d875cad0f4b5",
      "onStart-50bbc4a76f10",
      "onEnd-9a8a00d83003",
      "questions-bd193bcabfdd",
      "state-bfcea6440ecc"
    ],
    "Decision_inputs": [
      "direct-4220c2e46718",
      "template-253255eef9d6",
      "prepared-258afc619895"
    ],
    "Embedder_config": [
      "runtimeContext-4753da0a35ed",
      "providerOptions-3bcaee8699d5",
      "maxRetries-c4c29d9ff715",
      "headers-738a883c8686",
      "model-7e5c834a21ef",
      "telemetry-1ac8048037fe",
      "experimental_telemetry-6f3d7f04175d",
      "onStart-7a8f614c88a9",
      "experimental_onStart-7f5ee90e13cd",
      "onEnd-9715dfa915cb",
      "dimensions-36d49174804b",
      "maxParallelCalls-0e49d3ae5ac5",
      "experimental_onEnd-c22751a13840",
      "input-c07766aea5e2",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "Embedder_settings": [
      "runtimeContext-4753da0a35ed",
      "providerOptions-3bcaee8699d5",
      "maxRetries-c4c29d9ff715",
      "abortSignal-8e6399320f2f",
      "headers-738a883c8686",
      "model-11d7abbbc0de",
      "telemetry-1ac8048037fe",
      "experimental_telemetry-6f3d7f04175d",
      "onStart-7a8f614c88a9",
      "experimental_onStart-7f5ee90e13cd",
      "onEnd-9715dfa915cb",
      "dimensions-36d49174804b",
      "maxParallelCalls-0e49d3ae5ac5",
      "experimental_onEnd-c22751a13840",
      "input-e64b1f0d0d21"
    ],
    "Embedder_inputs": [
      "direct-587a7239316b",
      "template-7349d7682caf",
      "prepared-fb2c4e6a5f03"
    ],
    "Reranker_config": [
      "runtimeContext-9e5b9e7e8453",
      "providerOptions-40b48f409805",
      "maxRetries-3b571ce46812",
      "headers-ff841b8e8ac1",
      "model-5ded89f28a62",
      "telemetry-daec4c8205c2",
      "experimental_telemetry-729c9eb96185",
      "onStart-dfac964798ed",
      "experimental_onStart-d46e2581112c",
      "onEnd-7502bf6ecc64",
      "experimental_onEnd-8bc5e45636b9",
      "documents-980ba76c52c7",
      "topN-51852fb8f41d",
      "query-bf57c694fea9",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "Reranker_settings": [
      "runtimeContext-9e5b9e7e8453",
      "providerOptions-40b48f409805",
      "maxRetries-3b571ce46812",
      "abortSignal-30ba52375a1b",
      "headers-ff841b8e8ac1",
      "model-2101bf67e1ac",
      "telemetry-daec4c8205c2",
      "experimental_telemetry-729c9eb96185",
      "onStart-dfac964798ed",
      "experimental_onStart-d46e2581112c",
      "onEnd-7502bf6ecc64",
      "experimental_onEnd-8bc5e45636b9",
      "query-107b499da517",
      "topN-51852fb8f41d",
      "documents-78507446282c"
    ],
    "Reranker_inputs": [
      "direct-c287cb6ac7c7",
      "template-7349d7682caf",
      "prepared-443e2e85b058"
    ],
    "ImageGenerator_config": [
      "providerOptions-dc1461104121",
      "seed-c1fe69b3791d",
      "maxRetries-3d1ba977710e",
      "headers-1c7b04d48670",
      "model-3e5799a3311e",
      "n-8adc0041e0cf",
      "maxImagesPerCall-b928dc7e4a56",
      "size-cecdaefc2656",
      "aspectRatio-25424b0223f1",
      "images-d496ebc1147a",
      "mask-e5dbc58f8f2f",
      "prompt-893455dc302b",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "ImageGenerator_settings": [
      "providerOptions-dc1461104121",
      "seed-c1fe69b3791d",
      "maxRetries-3d1ba977710e",
      "abortSignal-f4c302e646a3",
      "headers-1c7b04d48670",
      "model-56eb143810fc",
      "n-8adc0041e0cf",
      "maxImagesPerCall-b928dc7e4a56",
      "size-cecdaefc2656",
      "aspectRatio-25424b0223f1",
      "prompt-0f455966bbf9",
      "images-d496ebc1147a",
      "mask-e5dbc58f8f2f"
    ],
    "ImageGenerator_inputs": [
      "direct-e60ba1bcd046",
      "template-bfedd384b428",
      "prepared-0e2fad155abf"
    ],
    "Transcriber_config": [
      "providerOptions-461d4e7290b3",
      "maxRetries-c4ecfc4948b3",
      "headers-4c8a046aa49c",
      "model-22fcb06a9056",
      "telemetry-7cd5be0df1cf",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb",
      "timestampGranularities-1110ac503d8c",
      "download-41ba1d0866c1",
      "audio-780963a6f848",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "Transcriber_settings": [
      "providerOptions-461d4e7290b3",
      "maxRetries-c4ecfc4948b3",
      "abortSignal-00d7e8cd2ceb",
      "headers-4c8a046aa49c",
      "model-ebecca682af8",
      "telemetry-7cd5be0df1cf",
      "timestampGranularities-1110ac503d8c",
      "download-41ba1d0866c1",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb",
      "audio-85d865798339"
    ],
    "Transcriber_inputs": [
      "direct-ecbe47595be0",
      "prepared-c9fde1ece4d6"
    ],
    "SpeechGenerator_config": [
      "language-5606982ec6e9",
      "providerOptions-eb92529511bb",
      "maxRetries-42903a116835",
      "headers-ec00317e4646",
      "instructions-4d24d369a4ca",
      "model-ea125c2c345e",
      "telemetry-31b0c1cc1267",
      "voice-fd1197d85018",
      "outputFormat-bff3834dc2ee",
      "speed-a27090d6ffb6",
      "text-9952b743697d",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "SpeechGenerator_settings": [
      "text-4b30fb2ef30d",
      "language-5606982ec6e9",
      "providerOptions-eb92529511bb",
      "maxRetries-42903a116835",
      "abortSignal-eee39b8790f1",
      "headers-ec00317e4646",
      "instructions-4d24d369a4ca",
      "model-4e4a531b7251",
      "telemetry-31b0c1cc1267",
      "voice-fd1197d85018",
      "outputFormat-bff3834dc2ee",
      "speed-a27090d6ffb6"
    ],
    "SpeechGenerator_inputs": [
      "direct-5306f56796f6",
      "prepared-b47e988fe35e",
      "template-7349d7682caf"
    ],
    "Translator_config": [
      "providerOptions-5c2c967ab19a",
      "headers-63b563e6a060",
      "model-adf56767fa48",
      "inputAudioFormat-6f05e442b109",
      "targetLanguage-79d17ea00c8b",
      "outputAudioFormat-4333041f8d2c",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb",
      "sourceLanguage-62b3b5869ab8",
      "audio-c563898406e8",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "Translator_settings": [
      "providerOptions-5c2c967ab19a",
      "abortSignal-00ccfdce7ac0",
      "headers-63b563e6a060",
      "model-b97a5992e4ef",
      "audio-87d9e2ee44af",
      "inputAudioFormat-53d00fc83b08",
      "targetLanguage-739d3576902d",
      "outputAudioFormat-4333041f8d2c",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb",
      "sourceLanguage-62b3b5869ab8"
    ],
    "Translator_inputs": [
      "direct-1d822026b786",
      "prepared-8ec1b7b87830"
    ],
    "VoiceAgentBackend_config": [
      "providerOptions-3081d6f7d9bb",
      "model-c2646b18c643",
      "inputAudioFormat-2d80182f3512",
      "voice-9543d49e32a2",
      "outputModalities-52cf533ff0dd",
      "inputAudioTranscription-55ebed9cdd29",
      "outputAudioTranscription-215e573f3c5d",
      "outputAudioFormat-75ad1c3a89cc",
      "turnDetection-88c2465d244b",
      "expiresAfterSeconds-aba3bba0b06f",
      "instructions-cda74c669be0",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "VoiceAgentBackend_settings": [
      "providerOptions-3081d6f7d9bb",
      "instructions-d13c7f6407d0",
      "inputAudioFormat-2d80182f3512",
      "voice-9543d49e32a2",
      "outputModalities-52cf533ff0dd",
      "inputAudioTranscription-55ebed9cdd29",
      "outputAudioTranscription-215e573f3c5d",
      "outputAudioFormat-75ad1c3a89cc",
      "turnDetection-88c2465d244b",
      "expiresAfterSeconds-aba3bba0b06f",
      "model-c2646b18c643"
    ],
    "VoiceAgentBackend_inputs": [
      "direct-b5cef17f1666",
      "template-7349d7682caf",
      "prepared-360e241e4dcb"
    ],
    "Tool": [
      "toolContextSchema-d7c206b57ff4",
      "onInputAvailable-73376ae3e275",
      "onInputStart-0cc83235457b",
      "onInputDelta-b52a1d81ddca",
      "needsApproval-0a76d3695955",
      "title-779a38345b92",
      "deferLoading-30dfdd18dfbe",
      "providerOptions-74f5da45f854",
      "metadata-3db0d6f11cee",
      "toModelOutput-7bbd313ca4be",
      "strict-1cb09fa55850",
      "inputExamples-0c2671661486",
      "description-e0df7f9e2319",
      "inputSchema-47ed76ea66b3"
    ],
    "AgentRun": [
      "debug-cdff8d93c93d",
      "description-094750903948",
      "runtimeContext-7a52caf017f8",
      "providerOptions-d3aeca93b43b",
      "maxOutputTokens-53d4ec0e156e",
      "temperature-cab974fcce98",
      "topP-2cd6f518c736",
      "topK-fcd5acd44b7e",
      "presencePenalty-23fbfe5bbceb",
      "frequencyPenalty-8844d911c48a",
      "stopSequences-b289a522052b",
      "seed-e2d88be1fc69",
      "reasoning-d9c74cbfc129",
      "maxRetries-7938437d427d",
      "headers-410acdbefcb8",
      "timeout-5eb88ea34521",
      "instructions-e8775302e727",
      "allowSystemInMessages-1eb1500544d3",
      "toolChoice-157e0bfca499",
      "telemetry-78d857ea2879",
      "experimental_sandbox-bab48c510ecb",
      "activeTools-a2a004966161",
      "toolOrder-a7d694b01e43",
      "toolCallConcurrency-ce44ce028309",
      "experimental_toolCallers-315403932a49",
      "experimental_toolApprovalSecret-406ae5224a7b",
      "include-99e2c04f3e03",
      "streamRetries-4e01b6c3fe79",
      "experimental_steering-589a3c8317fb",
      "prompt-04819735feed",
      "messageHistory-28b5863cf918",
      "stopWhen-ff0af44bb75f",
      "toolApproval-c6b1e240ae25",
      "experimental_download-339211b44f67",
      "repairToolCall-2a971774557c",
      "experimental_refineToolInput-98f7247ec4dd",
      "onStart-64b4743c0ba2",
      "onStepStart-eb7ccd45b965",
      "onLanguageModelCallStart-d5f244e3950e",
      "onLanguageModelCallEnd-6758c6032d86",
      "onToolExecutionStart-582c7170e9f4",
      "onToolExecutionEnd-0e3a45072d00",
      "onStepEnd-41a36140d3f2",
      "onStepError-bcce88d062ae",
      "onWarning-297284192218",
      "onEnd-457c295e22f5",
      "experimental_transform-7216d3f250a7",
      "onChunk-776bfe13cff3",
      "onError-74cbedca876d",
      "onAbort-e8b00af800f1",
      "prepareCall-80fbe84c6775",
      "prepareStep-8ac0218841fa",
      "tools-fdfe05249bc3",
      "model-9cc84a88e236"
    ],
    "NativeGenerate": [
      "options-755f38b50733",
      "prompt-1d5337a74a22",
      "messages-8fb94f293be7",
      "abortSignal-5b719f0f074b",
      "timeout-0439747b4a24",
      "onStart-d88161f62459",
      "experimental_onStart-847b3f32fe68",
      "onStepStart-bf2f25fa4d97",
      "experimental_onStepStart-f389de8839e1",
      "onToolExecutionStart-91efcd5bd01f",
      "experimental_onToolCallStart-a71a158f7dcb",
      "onToolExecutionEnd-b12d70ab7458",
      "experimental_onToolCallFinish-3352d22a3e0e",
      "onStepEnd-f12cf6f1fae0",
      "onStepFinish-ac9938e9af52",
      "onEnd-096b73ce3d32",
      "onFinish-d1328443f52c",
      "experimental_sandbox-225c80628966"
    ],
    "NativeStream": [
      "options-755f38b50733",
      "prompt-1d5337a74a22",
      "messages-8fb94f293be7",
      "abortSignal-5b719f0f074b",
      "timeout-2c35e5661da3",
      "onStart-1ec80b2bf61e",
      "experimental_onStart-64f234afcf17",
      "onStepStart-03964ede2a1d",
      "experimental_onStepStart-5e6f4487b880",
      "onToolExecutionStart-9d987f27632e",
      "experimental_onToolCallStart-39c78a574311",
      "onToolExecutionEnd-3cd9c9b03bb0",
      "experimental_onToolCallFinish-b977676aeee0",
      "onStepEnd-45c237cb2c49",
      "onStepFinish-d5f17c3c7fc7",
      "onEnd-ef74a5656ed4",
      "onFinish-779d7be49e06",
      "experimental_sandbox-225c80628966",
      "experimental_transform-04d3903cfba1"
    ],
    "GenerateSettings": [
      "maxOutputTokens-53d4ec0e156e",
      "temperature-cab974fcce98",
      "topP-2cd6f518c736",
      "topK-fcd5acd44b7e",
      "presencePenalty-23fbfe5bbceb",
      "frequencyPenalty-8844d911c48a",
      "stopSequences-b289a522052b",
      "seed-e2d88be1fc69",
      "reasoning-d9c74cbfc129",
      "maxRetries-7938437d427d",
      "abortSignal-bcc57a2cb6ea",
      "headers-410acdbefcb8",
      "timeout-a709c4a157cf",
      "instructions-e8775302e727",
      "system-19bd8784db3f",
      "allowSystemInMessages-1eb1500544d3",
      "prompt-97992f0dd83f",
      "messages-2f3d2fb7b96d",
      "tools-b1910c91768b",
      "model-19dd05750929",
      "toolChoice-9acb16fbdb8c",
      "stopWhen-b47c5dcd59b0",
      "telemetry-57dac0c7b386",
      "experimental_telemetry-7eb8762e7a64",
      "providerOptions-28cd7b34df51",
      "experimental_sandbox-57295f57835e",
      "experimental_steering-99bceaf4bb46",
      "runtimeContext-92d7f8d5e0e7",
      "activeTools-aad61ff7294b",
      "toolOrder-81d5110aaa77",
      "toolCallConcurrency-646122a7cfd4",
      "output-5389e3ace85a",
      "toolApproval-508ff65c24ad",
      "experimental_toolCallers-8d63f8e28fbb",
      "experimental_toolApprovalSecret-7778947238ec",
      "experimental_download-33b176b2a66e",
      "prepareStep-d2f383447493",
      "repairToolCall-c7da8f2adcdc",
      "experimental_repairToolCall-2785752e988a",
      "experimental_refineToolInput-3a90affa3b48",
      "onStart-d84f0e5834d4",
      "experimental_onStart-1360ad1c853f",
      "onStepStart-48178024c289",
      "experimental_onStepStart-e72c1719749d",
      "onLanguageModelCallStart-afa76988d7cf",
      "experimental_onLanguageModelCallStart-f9fad2349e66",
      "onLanguageModelCallEnd-bb67d10eec05",
      "experimental_onLanguageModelCallEnd-19f30ea44705",
      "onToolExecutionStart-47f7cf0fd92e",
      "experimental_onToolCallStart-e45c79ffd25f",
      "onToolExecutionEnd-ac0fa98d4954",
      "experimental_onToolCallFinish-b078a2254683",
      "onStepEnd-66916cb0ebbf",
      "onStepError-41b4eb5b63d9",
      "onWarning-3d94b17604b9",
      "onStepFinish-6f2808810daa",
      "onEnd-a2296e02e6d1",
      "onFinish-f927f6b16b73",
      "include-ccaa391ad404",
      "experimental_include-b2c36e346efa",
      "_internal-1ec9a655625e"
    ],
    "StreamSettings": [
      "maxOutputTokens-53d4ec0e156e",
      "temperature-cab974fcce98",
      "topP-2cd6f518c736",
      "topK-fcd5acd44b7e",
      "presencePenalty-23fbfe5bbceb",
      "frequencyPenalty-8844d911c48a",
      "stopSequences-b289a522052b",
      "seed-e2d88be1fc69",
      "reasoning-d9c74cbfc129",
      "maxRetries-7938437d427d",
      "abortSignal-bcc57a2cb6ea",
      "headers-410acdbefcb8",
      "timeout-a709c4a157cf",
      "instructions-e8775302e727",
      "system-19bd8784db3f",
      "allowSystemInMessages-1eb1500544d3",
      "prompt-97992f0dd83f",
      "messages-2f3d2fb7b96d",
      "tools-b1910c91768b",
      "model-4bbc9d3b7024",
      "toolChoice-f0e94121fba9",
      "stopWhen-6f5c80354455",
      "telemetry-9c2151423948",
      "experimental_telemetry-703496e83852",
      "providerOptions-722cb6b58faa",
      "experimental_sandbox-bab48c510ecb",
      "experimental_steering-589a3c8317fb",
      "runtimeContext-8cffdc62f102",
      "activeTools-6af60f0e89a4",
      "toolOrder-3b8436aae603",
      "toolCallConcurrency-ce44ce028309",
      "output-4d3a5ce11548",
      "toolApproval-8d9b312f45cf",
      "experimental_toolCallers-ccde05be1d4a",
      "experimental_toolApprovalSecret-406ae5224a7b",
      "prepareStep-56735df9106b",
      "repairToolCall-a9209f6cf014",
      "experimental_repairToolCall-1b536fb26327",
      "experimental_refineToolInput-29166dc6592f",
      "experimental_transform-662e1739faba",
      "experimental_download-525e516ee536",
      "includeRawChunks-4c4d69d7f1ad",
      "onChunk-3c49e043af44",
      "onError-10b2a357e9ef",
      "streamRetries-4e01b6c3fe79",
      "onEnd-2453f4c19392",
      "onFinish-f77ee2ff6140",
      "onAbort-41bffad52b65",
      "onStepEnd-51ecbf7ef365",
      "onStepError-5e59ac8df9fd",
      "onWarning-fea7aa7d70f2",
      "onStepFinish-2a361d7cc682",
      "onStart-c612b31ef979",
      "experimental_onStart-4196a276a7ef",
      "onStepStart-14968716ae45",
      "experimental_onStepStart-9157238719eb",
      "onLanguageModelCallStart-000ffe8e3a4d",
      "experimental_onLanguageModelCallStart-62bfce589948",
      "onLanguageModelCallEnd-73c7d4a04150",
      "experimental_onLanguageModelCallEnd-b9e90bac8a6f",
      "onToolExecutionStart-c11e0ee4534d",
      "experimental_onToolCallStart-9232a64ddb3f",
      "onToolExecutionEnd-3d11c9a569c9",
      "experimental_onToolCallFinish-f2de35ab96a9",
      "include-99e2c04f3e03",
      "experimental_include-bd4d2df9d726",
      "_internal-ca4a19e9e000"
    ],
    "RenderOptions": [
      "replayAsyncIterables-1922b83c46d7",
      "autoescape-0fd82da2d919",
      "throwOnUndefined-fa7eeddad50a",
      "trimBlocks-a103e1e5c1c7",
      "lstripBlocks-360a57b29864",
      "watch-6c8d7c97cb8b",
      "noCache-c16665203f1a",
      "dev-c66bed597c2b",
      "web-026db73498ee",
      "express-6645ad524cc8",
      "tags-b567e55e7b4a"
    ],
    "ExecutionOptions": [
      "abortSignal-663556ebd2dd",
      "experimental_sandbox-645b9e18d145",
      "toolCallId-7ddd1950f956",
      "messages-b0cbbea1300a"
    ],
    "Output": [
      "array-1fb9157c76ad",
      "choice-01ba6e652050",
      "json-b4801c0b556f",
      "object-11130156cf72",
      "text-326c7f565442"
    ],
    "SessionConfig": [
      "instructions-d13c7f6407d0",
      "voice-9543d49e32a2",
      "outputModalities-52cf533ff0dd",
      "inputAudioFormat-2d80182f3512",
      "inputAudioTranscription-55ebed9cdd29",
      "outputAudioTranscription-215e573f3c5d",
      "outputAudioFormat-75ad1c3a89cc",
      "turnDetection-88c2465d244b",
      "tools-939dba1dfc13",
      "providerOptions-3081d6f7d9bb"
    ],
    "VoiceSessionConfig_result": [
      "instructions-d13c7f6407d0",
      "voice-9543d49e32a2",
      "outputModalities-52cf533ff0dd",
      "inputAudioFormat-2d80182f3512",
      "inputAudioTranscription-55ebed9cdd29",
      "outputAudioTranscription-215e573f3c5d",
      "outputAudioFormat-75ad1c3a89cc",
      "turnDetection-88c2465d244b",
      "tools-939dba1dfc13",
      "providerOptions-3081d6f7d9bb"
    ],
    "VoiceWebRTC_result": [
      "sessionId-856ec667107b",
      "sdp-055221d91233"
    ],
    "LLMAgent_result": [
      "content-bee6026ca2bb",
      "text-e72c87e902fd",
      "reasoning-62d2f766c1e3",
      "reasoningText-9ad06c519e47",
      "files-4ae93277af16",
      "sources-9ea8b72aeec2",
      "toolCalls-7cad9c27fe09",
      "staticToolCalls-c1576bf13ad6",
      "dynamicToolCalls-a73a35bb7205",
      "toolResults-bced448cda0c",
      "staticToolResults-9134380cf0e4",
      "dynamicToolResults-1fd1b925da42",
      "finishReason-01a528005db8",
      "rawFinishReason-556371466a00",
      "stoppedBy-5160610ab219",
      "usage-14356cb690d4",
      "totalUsage-17454f6021cd",
      "warnings-8c84ea03342c",
      "request-c4d78b84d7ca",
      "response-c059cf3bb6fb",
      "responseMessages-fbb4e32b458f",
      "providerMetadata-a54fc7a635e5",
      "steps-0065c41b03a9",
      "finalStep-50ef7c364a28",
      "output-bbf113d44412"
    ],
    "LLMAgent_native": [
      "maxOutputTokens-53d4ec0e156e",
      "temperature-cab974fcce98",
      "topP-2cd6f518c736",
      "topK-fcd5acd44b7e",
      "presencePenalty-23fbfe5bbceb",
      "frequencyPenalty-8844d911c48a",
      "stopSequences-b289a522052b",
      "seed-e2d88be1fc69",
      "reasoning-d9c74cbfc129",
      "maxRetries-7938437d427d",
      "abortSignal-bcc57a2cb6ea",
      "headers-410acdbefcb8",
      "timeout-a709c4a157cf",
      "instructions-e8775302e727",
      "system-19bd8784db3f",
      "allowSystemInMessages-1eb1500544d3",
      "prompt-97992f0dd83f",
      "messages-2f3d2fb7b96d",
      "tools-b1910c91768b",
      "model-19dd05750929",
      "toolChoice-9acb16fbdb8c",
      "stopWhen-b47c5dcd59b0",
      "telemetry-57dac0c7b386",
      "experimental_telemetry-7eb8762e7a64",
      "providerOptions-28cd7b34df51",
      "experimental_sandbox-57295f57835e",
      "experimental_steering-99bceaf4bb46",
      "runtimeContext-92d7f8d5e0e7",
      "activeTools-aad61ff7294b",
      "toolOrder-81d5110aaa77",
      "toolCallConcurrency-646122a7cfd4",
      "output-5389e3ace85a",
      "toolApproval-508ff65c24ad",
      "experimental_toolCallers-8d63f8e28fbb",
      "experimental_toolApprovalSecret-7778947238ec",
      "experimental_download-33b176b2a66e",
      "prepareStep-d2f383447493",
      "repairToolCall-c7da8f2adcdc",
      "experimental_repairToolCall-2785752e988a",
      "experimental_refineToolInput-3a90affa3b48",
      "onStart-d84f0e5834d4",
      "experimental_onStart-1360ad1c853f",
      "onStepStart-48178024c289",
      "experimental_onStepStart-e72c1719749d",
      "onLanguageModelCallStart-afa76988d7cf",
      "experimental_onLanguageModelCallStart-f9fad2349e66",
      "onLanguageModelCallEnd-bb67d10eec05",
      "experimental_onLanguageModelCallEnd-19f30ea44705",
      "onToolExecutionStart-47f7cf0fd92e",
      "experimental_onToolCallStart-e45c79ffd25f",
      "onToolExecutionEnd-ac0fa98d4954",
      "experimental_onToolCallFinish-b078a2254683",
      "onStepEnd-66916cb0ebbf",
      "onStepError-41b4eb5b63d9",
      "onWarning-3d94b17604b9",
      "onStepFinish-6f2808810daa",
      "onEnd-a2296e02e6d1",
      "onFinish-f927f6b16b73",
      "include-ccaa391ad404",
      "experimental_include-b2c36e346efa",
      "_internal-1ec9a655625e"
    ],
    "LLMAgentStream_result": [
      "content-a0e60aeb5d61",
      "text-de58679eaff0",
      "reasoning-30093162de72",
      "reasoningText-42bcdeacf847",
      "files-2ec5691d23df",
      "sources-c943af4c6dcf",
      "toolCalls-a90c78fcd968",
      "staticToolCalls-db3e2257a8ba",
      "dynamicToolCalls-2cfc03215529",
      "staticToolResults-98bc6c913f51",
      "dynamicToolResults-84f0dc2c785c",
      "toolResults-96d05a0ce078",
      "finishReason-f29b2a91811e",
      "rawFinishReason-00e90d3474a0",
      "stoppedBy-ab661b18f24a",
      "usage-6597b31d7f6b",
      "totalUsage-8d1762ac921f",
      "warnings-696a6d449284",
      "steps-43f414b95b4a",
      "finalStep-8fb4104a437d",
      "request-003d3ab67e05",
      "response-e64021fba9a6",
      "responseMessages-41b5fb74af07",
      "providerMetadata-7b20320224b9",
      "textStream-921d7095c766",
      "stream-788b319c72bc",
      "fullStream-e2768af1e34d",
      "experimental_partialOutputStream-4c020c31511e",
      "partialOutputStream-35deb0fb840b",
      "elementStream-73886fdb612e",
      "output-4c5aa717ec6a",
      "consumeStream-ab9a54556f8b",
      "toUIMessageStream-ce3452e94721",
      "pipeUIMessageStreamToResponse-b84b9775348d",
      "pipeTextStreamToResponse-597ecc65a63d",
      "toUIMessageStreamResponse-ffb5355131fb",
      "toTextStreamResponse-b91e8a2063f1"
    ],
    "LLMAgentStream_native": [
      "maxOutputTokens-53d4ec0e156e",
      "temperature-cab974fcce98",
      "topP-2cd6f518c736",
      "topK-fcd5acd44b7e",
      "presencePenalty-23fbfe5bbceb",
      "frequencyPenalty-8844d911c48a",
      "stopSequences-b289a522052b",
      "seed-e2d88be1fc69",
      "reasoning-d9c74cbfc129",
      "maxRetries-7938437d427d",
      "abortSignal-bcc57a2cb6ea",
      "headers-410acdbefcb8",
      "timeout-a709c4a157cf",
      "instructions-e8775302e727",
      "system-19bd8784db3f",
      "allowSystemInMessages-1eb1500544d3",
      "prompt-97992f0dd83f",
      "messages-2f3d2fb7b96d",
      "tools-b1910c91768b",
      "model-4bbc9d3b7024",
      "toolChoice-f0e94121fba9",
      "stopWhen-6f5c80354455",
      "telemetry-9c2151423948",
      "experimental_telemetry-703496e83852",
      "providerOptions-722cb6b58faa",
      "experimental_sandbox-bab48c510ecb",
      "experimental_steering-589a3c8317fb",
      "runtimeContext-8cffdc62f102",
      "activeTools-6af60f0e89a4",
      "toolOrder-3b8436aae603",
      "toolCallConcurrency-ce44ce028309",
      "output-4d3a5ce11548",
      "toolApproval-8d9b312f45cf",
      "experimental_toolCallers-ccde05be1d4a",
      "experimental_toolApprovalSecret-406ae5224a7b",
      "prepareStep-56735df9106b",
      "repairToolCall-a9209f6cf014",
      "experimental_repairToolCall-1b536fb26327",
      "experimental_refineToolInput-29166dc6592f",
      "experimental_transform-662e1739faba",
      "experimental_download-525e516ee536",
      "includeRawChunks-4c4d69d7f1ad",
      "onChunk-3c49e043af44",
      "onError-10b2a357e9ef",
      "streamRetries-4e01b6c3fe79",
      "onEnd-2453f4c19392",
      "onFinish-f77ee2ff6140",
      "onAbort-41bffad52b65",
      "onStepEnd-51ecbf7ef365",
      "onStepError-5e59ac8df9fd",
      "onWarning-fea7aa7d70f2",
      "onStepFinish-2a361d7cc682",
      "onStart-c612b31ef979",
      "experimental_onStart-4196a276a7ef",
      "onStepStart-14968716ae45",
      "experimental_onStepStart-9157238719eb",
      "onLanguageModelCallStart-000ffe8e3a4d",
      "experimental_onLanguageModelCallStart-62bfce589948",
      "onLanguageModelCallEnd-73c7d4a04150",
      "experimental_onLanguageModelCallEnd-b9e90bac8a6f",
      "onToolExecutionStart-c11e0ee4534d",
      "experimental_onToolCallStart-9232a64ddb3f",
      "onToolExecutionEnd-3d11c9a569c9",
      "experimental_onToolCallFinish-f2de35ab96a9",
      "include-99e2c04f3e03",
      "experimental_include-bd4d2df9d726",
      "_internal-ca4a19e9e000"
    ],
    "Decision_result": [
      "answers-88a12a881c6d",
      "usage-3a61d616fab6",
      "warnings-4e52170abe9c",
      "rounding-4f54cb481389",
      "providerMetadata-72b03eafb75a",
      "response-129520c6a6d4"
    ],
    "Decision_native": [
      "model-6877050ce8b2",
      "state-d92fc1fce1cf",
      "questions-bd193bcabfdd",
      "maxOutputTokens-4b361df78022",
      "reasoning-cb1845db8571",
      "maxRetries-29536e662600",
      "abortSignal-2cd2b742b92d",
      "experimental_download-d875cad0f4b5",
      "headers-53df263d88c5",
      "providerOptions-7b3cd8d853e8",
      "telemetry-4421bb61e27b",
      "runtimeContext-57431282e77e",
      "onStart-9efbfe032b61",
      "onEnd-08d7e3916cd3",
      "_internal-a76461a09328"
    ],
    "Embedder_result": [
      "value-0952f7df62c1",
      "embedding-c75330877b28",
      "usage-5be1aed82863",
      "warnings-a72a11403f55",
      "providerMetadata-b91cedab2797",
      "response-489c8e845a70"
    ],
    "Embedder_native": [
      "model-6f5bf7758116",
      "value-59bad6d69c7d",
      "dimensions-9850ff05315e",
      "maxRetries-1108b3657991",
      "abortSignal-4029748bdbfd",
      "headers-960394a8a709",
      "providerOptions-cd22e84838de",
      "telemetry-f56a78769c13",
      "experimental_telemetry-b9060b89dcf1",
      "runtimeContext-c2b694231203",
      "onStart-0eee26cb837c",
      "experimental_onStart-e2738680525a",
      "onEnd-4f013ef3d5b1",
      "experimental_onEnd-2212e0a3965d",
      "_internal-2724b093c4b8"
    ],
    "EmbedderBatch_result": [
      "values-23a50cb60aea",
      "embeddings-8772c81b4dd2",
      "usage-9d831ab59c04",
      "warnings-dd2ab6decaf6",
      "providerMetadata-661b52b16a3b",
      "responses-9e8eba381253"
    ],
    "EmbedderBatch_native": [
      "model-11d7abbbc0de",
      "values-9c7ce9e778c1",
      "dimensions-36d49174804b",
      "maxRetries-c4c29d9ff715",
      "abortSignal-8e6399320f2f",
      "headers-738a883c8686",
      "telemetry-d3b85af6fb42",
      "experimental_telemetry-e18d14fa4930",
      "runtimeContext-e7f3b369e75b",
      "providerOptions-fcb04bfd434c",
      "maxParallelCalls-0e49d3ae5ac5",
      "onStart-304d68b0fff3",
      "experimental_onStart-4cfa21dba246",
      "onEnd-2d9934eeac0f",
      "experimental_onEnd-4f2bb5766895",
      "_internal-a6eb6273d29b"
    ],
    "Reranker_result": [
      "originalDocuments-7305b24c315d",
      "rerankedDocuments-7cc948acc7b5",
      "ranking-f62f73f35d07",
      "providerMetadata-e1c6ca8cc81d",
      "response-97af3a64cb55"
    ],
    "Reranker_native": [
      "model-2101bf67e1ac",
      "documents-b9bc95f7d274",
      "query-107b499da517",
      "topN-51852fb8f41d",
      "maxRetries-3b571ce46812",
      "abortSignal-30ba52375a1b",
      "headers-ff841b8e8ac1",
      "telemetry-6c01564aecff",
      "experimental_telemetry-7e6babf107e8",
      "runtimeContext-78f845276495",
      "providerOptions-12b6804c2c8c",
      "onStart-771b573d8e31",
      "experimental_onStart-b776716c6a01",
      "onEnd-dabd484c2e23",
      "experimental_onEnd-1b95cee13d16",
      "_internal-37fc6cdabad5"
    ],
    "ImageGenerator_result": [
      "image-c40be2fce0c1",
      "images-9a120db53847",
      "calls-90ffb27e7434",
      "warnings-05e8b63205a9",
      "responses-b89d335fe018",
      "providerMetadata-6d61b2330f77",
      "usage-8c103e127158"
    ],
    "ImageGenerator_native": [
      "model-56eb143810fc",
      "prompt-1459b7ed35b7",
      "n-8adc0041e0cf",
      "maxImagesPerCall-b928dc7e4a56",
      "size-cecdaefc2656",
      "aspectRatio-25424b0223f1",
      "seed-c1fe69b3791d",
      "providerOptions-dc1461104121",
      "maxRetries-3d1ba977710e",
      "abortSignal-f4c302e646a3",
      "headers-1c7b04d48670"
    ],
    "Transcriber_result": [
      "text-461a2f25082c",
      "segments-db866b57b953",
      "words-4d6ea1aa51cc",
      "language-910a3812629c",
      "durationInSeconds-888e3d1df0c8",
      "warnings-50352cb14c5b",
      "responses-a0fe8831e7df",
      "providerMetadata-749e2c939fa7"
    ],
    "Transcriber_native": [
      "model-ebecca682af8",
      "audio-f6a4b22aa46d",
      "providerOptions-461d4e7290b3",
      "timestampGranularities-1110ac503d8c",
      "maxRetries-c4ecfc4948b3",
      "abortSignal-00d7e8cd2ceb",
      "headers-4c8a046aa49c",
      "telemetry-7cd5be0df1cf",
      "download-41ba1d0866c1",
      "_internal-7ee89febbd4a"
    ],
    "TranscriberStream_result": [
      "text-f397735eff56",
      "segments-974ba7efe516",
      "language-827380286295",
      "durationInSeconds-6703fe474154",
      "warnings-946b17d354ba",
      "responses-4a7920bc0cc7",
      "providerMetadata-6cb125feaecb",
      "fullStream-cae0eae19f70"
    ],
    "TranscriberStream_native": [
      "model-058545551a45",
      "audio-ace60505c43a",
      "inputAudioFormat-cd72c74cbd2f",
      "providerOptions-7a0459c68360",
      "abortSignal-a0ac9af8e6f1",
      "headers-119756a57c60",
      "includeRawChunks-5568d5b6035a",
      "telemetry-1c769980ac88",
      "_internal-9abc5e93e778"
    ],
    "SpeechGenerator_result": [
      "audioFormat-0fe6713e23a4",
      "usage-bf7204927792",
      "audio-7dc6fd88c5cd",
      "warnings-db4db90945d5",
      "responses-eddeb29a2d8d",
      "providerMetadata-2d49ffcf4394"
    ],
    "SpeechGenerator_native": [
      "model-4e4a531b7251",
      "text-4b30fb2ef30d",
      "voice-fd1197d85018",
      "outputFormat-bff3834dc2ee",
      "instructions-4d24d369a4ca",
      "speed-a27090d6ffb6",
      "language-5606982ec6e9",
      "providerOptions-eb92529511bb",
      "maxRetries-42903a116835",
      "abortSignal-eee39b8790f1",
      "headers-ec00317e4646",
      "telemetry-31b0c1cc1267",
      "_internal-e34d8606435d"
    ],
    "SpeechGeneratorStream_result": [
      "usage-3e50b0ddcda9",
      "warnings-fefbacb6cb7c",
      "responses-1a0aaa97b563",
      "providerMetadata-1f1b5fd62ef5",
      "audioStream-828d095f0c30",
      "fullStream-298a54b98946"
    ],
    "SpeechGeneratorStream_native": [
      "model-001a77add8d8",
      "text-41d239644cb6",
      "voice-65679e310d1e",
      "outputFormat-287509c1d597",
      "instructions-edf23b4c7cca",
      "speed-21b6954e1404",
      "language-49a885f16668",
      "providerOptions-33f43e196066",
      "abortSignal-694d53eac0be",
      "headers-ac8651fd17b6",
      "includeRawChunks-7f3f3e2ae6fe",
      "onError-6d0c47a742c0",
      "_internal-b7e1805bb88f"
    ],
    "Translator_result": [
      "providerMetadata-a1890558f6d7",
      "warnings-2a1d84032a96",
      "response-473e4f6faa96",
      "usage-66baaa2fd138",
      "sourceText-61a4fc8c3ce4",
      "translationText-5685980a9448",
      "durationInSeconds-3e9796df05cf",
      "audio-e6a2faccc8b9"
    ],
    "Translator_native": [
      "model-b97a5992e4ef",
      "audio-38e635c6d293",
      "inputAudioFormat-53d00fc83b08",
      "targetLanguage-739d3576902d",
      "sourceLanguage-62b3b5869ab8",
      "outputAudioFormat-4333041f8d2c",
      "providerOptions-5c2c967ab19a",
      "abortSignal-00ccfdce7ac0",
      "headers-63b563e6a060",
      "includeRawChunks-0ffc187e2d91",
      "_internal-fa3e5ae28f54"
    ],
    "TranslatorStream_result": [
      "sourceText-fde7ccba1ec0",
      "translationText-c13ca6117486",
      "durationInSeconds-c4c240b36f60",
      "usage-92800b428761",
      "warnings-4fd75e243419",
      "response-ff7ca277035b",
      "providerMetadata-f76638a6820f",
      "fullStream-761dbc9be147"
    ],
    "TranslatorStream_native": [
      "model-b97a5992e4ef",
      "audio-38e635c6d293",
      "inputAudioFormat-53d00fc83b08",
      "targetLanguage-739d3576902d",
      "sourceLanguage-62b3b5869ab8",
      "outputAudioFormat-4333041f8d2c",
      "providerOptions-5c2c967ab19a",
      "abortSignal-00ccfdce7ac0",
      "headers-63b563e6a060",
      "includeRawChunks-0ffc187e2d91",
      "_internal-fa3e5ae28f54"
    ],
    "VoiceAgentBackend_result": [
      "token-5e28ca05fc07",
      "url-799914ef169c",
      "expiresAt-3510227965a8",
      "tools-77941a98285d"
    ],
    "TranscriberStream_config": [
      "providerOptions-7a0459c68360",
      "headers-119756a57c60",
      "model-ac07f6b3c3fa",
      "telemetry-1c769980ac88",
      "includeRawChunks-5568d5b6035a",
      "inputAudioFormat-6a9bbf3af99e",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-ad4f648f02b7",
      "audio-98f82870cd7d",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "TranscriberStream_settings": [
      "providerOptions-7a0459c68360",
      "abortSignal-a0ac9af8e6f1",
      "headers-119756a57c60",
      "model-058545551a45",
      "telemetry-1c769980ac88",
      "includeRawChunks-5568d5b6035a",
      "inputAudioFormat-6a9bbf3af99e",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb",
      "audio-8c1eb303e8ae"
    ],
    "TranscriberStream_inputs": [
      "direct-542302141c1e",
      "prepared-1f4fc3099ee2"
    ],
    "SpeechGeneratorStream_config": [
      "language-49a885f16668",
      "providerOptions-33f43e196066",
      "headers-ac8651fd17b6",
      "instructions-edf23b4c7cca",
      "model-087714e682b3",
      "includeRawChunks-7f3f3e2ae6fe",
      "onError-6d0c47a742c0",
      "voice-65679e310d1e",
      "outputFormat-287509c1d597",
      "speed-21b6954e1404",
      "text-85a9dc177766",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "SpeechGeneratorStream_settings": [
      "text-41d239644cb6",
      "language-49a885f16668",
      "providerOptions-33f43e196066",
      "abortSignal-694d53eac0be",
      "headers-ac8651fd17b6",
      "instructions-edf23b4c7cca",
      "model-001a77add8d8",
      "includeRawChunks-7f3f3e2ae6fe",
      "onError-6d0c47a742c0",
      "voice-65679e310d1e",
      "outputFormat-287509c1d597",
      "speed-21b6954e1404"
    ],
    "SpeechGeneratorStream_inputs": [
      "direct-5306f56796f6",
      "prepared-b47e988fe35e",
      "template-7349d7682caf"
    ],
    "TranslatorStream_config": [
      "providerOptions-5c2c967ab19a",
      "headers-63b563e6a060",
      "model-adf56767fa48",
      "includeRawChunks-0ffc187e2d91",
      "inputAudioFormat-6f05e442b109",
      "targetLanguage-79d17ea00c8b",
      "outputAudioFormat-4333041f8d2c",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb",
      "sourceLanguage-62b3b5869ab8",
      "audio-c563898406e8",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "TranslatorStream_settings": [
      "providerOptions-5c2c967ab19a",
      "abortSignal-00ccfdce7ac0",
      "headers-63b563e6a060",
      "model-b97a5992e4ef",
      "includeRawChunks-0ffc187e2d91",
      "inputAudioFormat-53d00fc83b08",
      "targetLanguage-739d3576902d",
      "outputAudioFormat-4333041f8d2c",
      "sourceLanguage-62b3b5869ab8",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb",
      "audio-87d9e2ee44af"
    ],
    "TranslatorStream_inputs": [
      "direct-1d822026b786",
      "prepared-8ec1b7b87830"
    ],
    "TranscriberLive_native": [
      "model-058545551a45",
      "audio-ace60505c43a",
      "inputAudioFormat-cd72c74cbd2f",
      "providerOptions-7a0459c68360",
      "abortSignal-a0ac9af8e6f1",
      "headers-119756a57c60",
      "includeRawChunks-5568d5b6035a",
      "telemetry-1c769980ac88",
      "_internal-9abc5e93e778"
    ],
    "TranscriberFile_settings": [
      "providerOptions-461d4e7290b3",
      "maxRetries-c4ecfc4948b3",
      "abortSignal-00d7e8cd2ceb",
      "headers-4c8a046aa49c",
      "model-ebecca682af8",
      "telemetry-7cd5be0df1cf",
      "timestampGranularities-1110ac503d8c",
      "download-41ba1d0866c1",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb",
      "audio-85d865798339"
    ],
    "TranscriberRaw_settings": [
      "providerOptions-7a0459c68360",
      "abortSignal-a0ac9af8e6f1",
      "headers-119756a57c60",
      "model-058545551a45",
      "telemetry-1c769980ac88",
      "audio-68daa1e68956",
      "inputAudioFormat-cd72c74cbd2f",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb"
    ],
    "TranscriberRaw_config": [
      "providerOptions-7a0459c68360",
      "headers-119756a57c60",
      "model-ac07f6b3c3fa",
      "telemetry-1c769980ac88",
      "inputAudioFormat-cd72c74cbd2f",
      "maxPreparedAudioBytes-595959558a15",
      "sourceFormat-160cb13602cb",
      "audio-c563898406e8",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "SpeechGeneratorComplete_settings": [
      "text-4b30fb2ef30d",
      "language-5606982ec6e9",
      "providerOptions-eb92529511bb",
      "maxRetries-42903a116835",
      "abortSignal-eee39b8790f1",
      "headers-ec00317e4646",
      "instructions-4d24d369a4ca",
      "model-4e4a531b7251",
      "telemetry-31b0c1cc1267",
      "voice-fd1197d85018",
      "outputFormat-bff3834dc2ee",
      "speed-a27090d6ffb6"
    ],
    "SpeechGeneratorCollected_settings": [
      "text-41d239644cb6",
      "language-49a885f16668",
      "providerOptions-33f43e196066",
      "abortSignal-694d53eac0be",
      "headers-ac8651fd17b6",
      "instructions-edf23b4c7cca",
      "model-001a77add8d8",
      "onError-6d0c47a742c0",
      "voice-65679e310d1e",
      "outputFormat-287509c1d597",
      "speed-21b6954e1404"
    ],
    "SpeechGeneratorCollected_config": [
      "language-49a885f16668",
      "providerOptions-33f43e196066",
      "headers-ac8651fd17b6",
      "instructions-edf23b4c7cca",
      "model-087714e682b3",
      "onError-6d0c47a742c0",
      "voice-65679e310d1e",
      "outputFormat-27a92d87c4ab",
      "speed-21b6954e1404",
      "text-85a9dc177766",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "toolContextSchema-d7c206b57ff4",
      "inputSchema-e1f157741580",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010"
    ],
    "SpeechGeneratorFormat_properties": [
      "outputFormat-9943949af5af"
    ],
    "AudioPreparation_config": [
      "inputAudioFormat-9d5855cee1c6",
      "mediaSettings-9a4327368f34",
      "fileAudioTarget-d18884450161"
    ],
    "RawAudioPreparation_config": [
      "inputAudioFormat-9d5855cee1c6",
      "mediaSettings-9a4327368f34"
    ],
    "VoiceAgentClient_config": [
      "model-e983daa6612e",
      "api-dc40adb3fdf0",
      "sessionConfig-540979dcb18b",
      "sampleRate-159a362e1d61",
      "maxEvents-86c60dae243e",
      "startupTimeoutMs-776a9a5f0cad",
      "closeTimeoutMs-cd7ae8c3e00b",
      "rtcDisconnectTimeoutMs-bff230676184",
      "maxPlaybackBufferSeconds-427da1b01c6d",
      "onToolCall-7d57ef993c9d",
      "onEvent-a066b1d7f493",
      "onError-8f0f46439728"
    ],
    "VoiceAgentClient_settings": [
      "model-e983daa6612e",
      "api-dc40adb3fdf0",
      "sessionConfig-540979dcb18b",
      "sampleRate-159a362e1d61",
      "maxEvents-86c60dae243e",
      "startupTimeoutMs-776a9a5f0cad",
      "closeTimeoutMs-cd7ae8c3e00b",
      "rtcDisconnectTimeoutMs-bff230676184",
      "maxPlaybackBufferSeconds-427da1b01c6d",
      "onToolCall-7d57ef993c9d",
      "onEvent-a066b1d7f493",
      "onError-8f0f46439728"
    ],
    "VoiceAgentClient_native": [
      "model-e983daa6612e",
      "api-dc40adb3fdf0",
      "sessionConfig-540979dcb18b",
      "sampleRate-159a362e1d61",
      "maxEvents-86c60dae243e",
      "startupTimeoutMs-776a9a5f0cad",
      "closeTimeoutMs-cd7ae8c3e00b",
      "rtcDisconnectTimeoutMs-bff230676184",
      "maxPlaybackBufferSeconds-427da1b01c6d",
      "onToolCall-7d57ef993c9d",
      "onEvent-a066b1d7f493",
      "onError-8f0f46439728"
    ],
    "VoiceAgentClient_inputs": [],
    "VoiceAgentClient_result": [
      "onError-06564eae6100",
      "onToolCall-6e35acd3b040",
      "onEvent-33807b954744",
      "connect-3df845fa1677",
      "disconnect-2e0e09ffeddf",
      "close-cecccf7c62f7",
      "sendEvent-90cd8869a329",
      "sendTextMessage-b294f6a5cdf0",
      "sendAudio-01ba00408ef4",
      "commitAudio-799d9f66d7c2",
      "clearAudioBuffer-18183a8347b2",
      "requestResponse-66edf4bd97ee",
      "cancelResponse-daa86a63365d",
      "addToolOutput-f19c935426d7",
      "startAudioCapture-76639f577e81",
      "resumeAudioCapture-a844cd4160b4",
      "stopAudioCapture-397f727196e8",
      "stopPlayback-64a898402e80",
      "resumePlayback-699862e76030",
      "dispose-b0f24e822847",
      "getSnapshot-b4938edff73b",
      "subscribe-d65210706930"
    ],
    "VideoGenerator_settings": [
      "model-5a1814817315",
      "prompt-809cfafd836b",
      "n-a9f28d459b30",
      "maxVideosPerCall-04fe41ce18fc",
      "aspectRatio-105f2e98a745",
      "resolution-b21d5389f3bf",
      "duration-bac1cd97e9f4",
      "fps-47e011e52f76",
      "seed-1ac4ff20e250",
      "frameImages-f88dd870597f",
      "inputReferences-0757cbcb873a",
      "generateAudio-d6853e39f184",
      "providerOptions-813a46c499da",
      "maxRetries-75840f378cd7",
      "abortSignal-0b884d7aa21c",
      "headers-fe8f6935bda0",
      "download-fe4026b3f973",
      "poll-ab91633dd168",
      "webhook-7e7178139cd8"
    ],
    "VideoGenerator_native": [
      "model-5a1814817315",
      "prompt-809cfafd836b",
      "n-a9f28d459b30",
      "maxVideosPerCall-04fe41ce18fc",
      "aspectRatio-105f2e98a745",
      "resolution-b21d5389f3bf",
      "duration-bac1cd97e9f4",
      "fps-47e011e52f76",
      "seed-1ac4ff20e250",
      "frameImages-f88dd870597f",
      "inputReferences-0757cbcb873a",
      "generateAudio-d6853e39f184",
      "providerOptions-813a46c499da",
      "maxRetries-75840f378cd7",
      "abortSignal-0b884d7aa21c",
      "headers-fe8f6935bda0",
      "download-fe4026b3f973",
      "poll-ab91633dd168",
      "webhook-7e7178139cd8"
    ],
    "VideoGenerator_config": [
      "inputSchema-e1f157741580",
      "filters-e21828790709",
      "renderOptions-0b6a6f477332",
      "loader-5d45bab68a1b",
      "context-9009039f251e",
      "debug-cdff8d93c93d",
      "description-094750903948",
      "tools-f8808df35909",
      "toolsContext-a026c14e3010",
      "toolContextSchema-d7c206b57ff4",
      "providerOptions-813a46c499da",
      "seed-1ac4ff20e250",
      "maxRetries-75840f378cd7",
      "headers-fe8f6935bda0",
      "prompt-7d8a1b6db807",
      "model-6c2a94fd7e98",
      "n-a9f28d459b30",
      "aspectRatio-105f2e98a745",
      "download-fe4026b3f973",
      "maxVideosPerCall-04fe41ce18fc",
      "resolution-b21d5389f3bf",
      "duration-bac1cd97e9f4",
      "fps-47e011e52f76",
      "frameImages-f88dd870597f",
      "inputReferences-0757cbcb873a",
      "generateAudio-d6853e39f184",
      "poll-ab91633dd168",
      "webhook-7e7178139cd8"
    ],
    "VideoGenerator_inputs": [
      "direct-4ea07477228e",
      "prepared-220b47dc8244",
      "template-698edd69db01"
    ],
    "VideoGenerator_result": [
      "video-4f46029f81d7",
      "videos-338dfcb70cf6",
      "uploadedVideos-fe7ce09603ee",
      "warnings-bd9276ece305",
      "responses-da971cadec7a",
      "providerMetadata-d4abc849aa08"
    ],
    "Telemetry:0": [
      "isEnabled-405acbdf1a9a",
      "recordInputs-8775d93bcf18",
      "recordOutputs-8564c147771a",
      "functionId-bc8acb98d03e",
      "includeRuntimeContext-6654add1ae29",
      "includeToolsContext-37ba709bffa1",
      "integrations-a1536c6ae63b"
    ],
    "Timeout:0": [],
    "Timeout:1": [
      "totalMs-57bd0c6a167f",
      "stepMs-a8aa61ee0eed",
      "firstChunkMs-4b84e4ffe8d4",
      "chunkMs-5acccf83b4c8",
      "toolMs-5a6ef7b07d8d",
      "tools-44ecf77b1548"
    ],
    "StreamInclude:0": [
      "requestBody-869fbe8e0264",
      "requestMessages-5101387b8ef6",
      "rawChunks-d0d5a5100057"
    ],
    "AudioFormat:0": [
      "type-b0c398741b79",
      "rate-a6e6b11b9f0a"
    ],
    "SessionTranscription:0": [
      "model-5518afe77c39",
      "language-218928214c32",
      "prompt-da52d8ba3750"
    ],
    "TurnDetection:0": [],
    "TurnDetection:1": [
      "type-c6048f4bce82",
      "threshold-00821b6c14b4",
      "silenceDurationMs-fe0c443d9b65",
      "prefixPaddingMs-24e48b6a6009"
    ],
    "DecisionQuestion:0": [
      "type-c59a0f8bb722",
      "instructions-39d83af675b4",
      "criteria-6a8fa1f52a12"
    ],
    "DecisionQuestion:1": [
      "type-a09f18127cbc",
      "instructions-c659f4a95c3a",
      "criteria-cde20a9073d8"
    ],
    "DecisionQuestion:2": [
      "type-f4a99f4acf8b",
      "instructions-faefcf739ed2"
    ],
    "DecisionQuestion:3": [
      "type-c656a99ead30",
      "instructions-f7c7b0bcd4c6",
      "criteria-f6864df5e94b"
    ],
    "ModelMessage:0": [
      "role-bae6ee56871b",
      "content-f9355512e4be",
      "providerOptions-6162de6b5e8b",
      "summary-233ba1b92f0f"
    ],
    "ModelMessage:1": [
      "role-27b87489064a",
      "content-9347dae189b1",
      "providerOptions-e62e5f0625b4",
      "summary-13d74b95edc8"
    ],
    "ModelMessage:2": [
      "role-9beb81851848",
      "content-5d2041996069",
      "providerOptions-7dceee8fbc05",
      "summary-cc1595508532"
    ],
    "ModelMessage:3": [
      "role-282f1c59ee05",
      "content-faed31548596",
      "providerOptions-d39d92494d0d",
      "summary-3bebe1d0c1fe"
    ],
    "ImagePrompt:0": [
      "images-83349664fcf9",
      "text-b8d8f995a497",
      "mask-98bc1f03d276"
    ],
    "GeneratedFile:0": [
      "base64-e03ad07770df",
      "uint8Array-7b126d5c294f",
      "text-c96f35b71e9a",
      "mediaType-9151a86ceb74",
      "providerMetadata-22e1bc406fbf"
    ],
    "GeneratedAudioFile:0": [
      "format-4e861efbb5d0",
      "base64-e03ad07770df",
      "uint8Array-7b126d5c294f",
      "text-c96f35b71e9a",
      "mediaType-9151a86ceb74",
      "providerMetadata-22e1bc406fbf"
    ],
    "RealtimeToolDefinition:0": [
      "type-b0c6ce23f7a7",
      "name-1ef670d2aedd",
      "description-792d988c1eda",
      "parameters-9fb8e949ab39"
    ],
    "OutputObject:0": [
      "name-cc7f0c9853b3",
      "description-36e340f28d0d"
    ],
    "OutputArray:0": [
      "minItems-064b82dd0df7",
      "maxItems-ab0b7ec1a986",
      "name-73a75cc6995a",
      "description-bdab9139b177"
    ],
    "OutputChoice:0": [
      "options-97659bf6f8a7",
      "name-a29bf0f743e8",
      "description-652d67b902a9"
    ],
    "OutputJSON:0": [
      "name-9de9f035f088",
      "description-92d643953ff5"
    ],
    "RenderTags:0": [
      "blockStart-2d9e8e293c8e",
      "blockEnd-92457faa33e6",
      "variableStart-2604c83110e3",
      "variableEnd-c69d53ced37c",
      "commentStart-d075610c694f",
      "commentEnd-15c1f3fdf84e"
    ],
    "RenderWeb:0": [
      "useCache-dfe9d6549f5e",
      "async-4c6c34746bff"
    ],
    "PcmSourceFormat:0": [
      "sampleRate-e218b27f2dde",
      "channels-be4c78da1440",
      "encoding-eb246eac9517"
    ],
    "MediaSettings:0": [
      "track-98df75e50d51",
      "format-73ad4ac5e40e",
      "options-0d1056e36318"
    ],
    "FileAudioTarget:0": [
      "alternatives-59b9f94fb784",
      "maxBytes-fca8f7c77776",
      "maxDurationSeconds-f26f5bb9cf39",
      "format-3830762ed05e",
      "codec-1ed700c3b786",
      "rate-1a21e41da923",
      "channels-bc7a34f98268",
      "sampleFormat-44a58aaa5de6"
    ],
    "FileAudioFormat:0": [
      "format-3830762ed05e",
      "codec-1ed700c3b786",
      "rate-1a21e41da923",
      "channels-bc7a34f98268",
      "sampleFormat-44a58aaa5de6"
    ],
    "SpeechAudioFormat:0": [
      "type-b0c398741b79",
      "rate-a6e6b11b9f0a"
    ],
    "SpeechTextPart:0": [
      "type-b01065b85b3f",
      "text-5bdaefdff998",
      "voice-9fa09d57c333",
      "providerOptions-b2b0c85be5f9"
    ],
    "VoiceClientApi:0": [
      "token-6801bb93d67f"
    ],
    "VoiceClientApi:1": [
      "session-aedb2b5c101b"
    ],
    "VoiceClientApi:2": [
      "provider-b7a4a3ac0c3d"
    ],
    "VoiceClientApi:3": [
      "websocket-8e7e2325b581",
      "protocols-ee42b0596fed"
    ],
    "VoiceClientSnapshot:0": [
      "status-6503e7aea652",
      "messages-3306fd98bb97",
      "events-fbbb50152047",
      "isCapturing-404bf13ee869",
      "isPlaying-d49e12934984",
      "session-b81bf0bafd26"
    ],
    "VoiceClientSessionConfig:0": [
      "instructions-d13c7f6407d0",
      "voice-9543d49e32a2",
      "outputModalities-52cf533ff0dd",
      "inputAudioFormat-2d80182f3512",
      "inputAudioTranscription-55ebed9cdd29",
      "outputAudioTranscription-215e573f3c5d",
      "outputAudioFormat-75ad1c3a89cc",
      "turnDetection-88c2465d244b",
      "tools-939dba1dfc13",
      "providerOptions-3081d6f7d9bb"
    ],
    "VideoPrompt:0": [
      "image-40caf39c7b6d",
      "text-6f9ede334a11"
    ],
    "VideoPoll:0": [
      "intervalMs-022e326625e7",
      "timeoutMs-61cafed1d316",
      "delay-ce52ba4f1de8"
    ],
    "VideoFrame:0": [
      "image-29a0d5b75a04",
      "frameType-366b7aee79b2"
    ],
    "VideoReference:0": [
      "data-d62b4c2b3461",
      "mediaType-60c06d69aa09"
    ]
  },
  "properties": {
    "inputSchema-f335a5a81f68": {
      "name": "inputSchema",
      "type": "SchemaType<Record<string, any>> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "filters-e21828790709": {
      "name": "filters",
      "type": "Record<string, (input: any, ...args: any[]) => any> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "renderOptions-0b6a6f477332": {
      "name": "renderOptions",
      "type": "ConfigureOptions | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "loader-5d45bab68a1b": {
      "name": "loader",
      "type": "LoaderInput | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "context-9009039f251e": {
      "name": "context",
      "type": "Record<string, any> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "debug-cdff8d93c93d": {
      "name": "debug",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "description-094750903948": {
      "name": "description",
      "type": "string | ((options: { context: any; experimental_sandbox?: SandboxSession; }) => string) | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "tools-05ebb5c95a02": {
      "name": "tools",
      "type": "ToolRegistry | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "toolsContext-492a80518673": {
      "name": "toolsContext",
      "type": "Record<string, unknown> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "template-902b6327f5ff": {
      "name": "template",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "direct-c287cb6ac7c7": {
      "name": "direct",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": []
    },
    "template-7349d7682caf": {
      "name": "template",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-01eff35c8614": {
      "name": "prepared",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": []
    },
    "schema-288e8cf2b21a": {
      "name": "schema",
      "type": "SchemaType<unknown> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "script-56e0c02bea00": {
      "name": "script",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "script-3ee7336160ef": {
      "name": "script",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "direct-b5cef17f1666": {
      "name": "direct",
      "type": "string | undefined",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-360e241e4dcb": {
      "name": "prepared",
      "type": "string | undefined",
      "optional": false,
      "description": "",
      "tags": []
    },
    "inputSchema-434f89f77423": {
      "name": "inputSchema",
      "type": "any",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "schema-1d2155b590a2": {
      "name": "schema",
      "type": "any",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "execute-5deb85869c1d": {
      "name": "execute",
      "type": "FunctionImplementation<any, any, any, (input: any) => any>",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "context-884c05d5299f": {
      "name": "context",
      "type": "any",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "direct-61182c4fc774": {
      "name": "direct",
      "type": "FunctionImplementation<any, any, any, (input: any) => any>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-d70b23f5570a": {
      "name": "prepared",
      "type": "FunctionImplementation<any, any, any, (input: any) => any>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "inputSchema-d2ab2b864d21": {
      "name": "inputSchema",
      "type": "SchemaType<Record<string, any>> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "tools-d8cac053f1e9": {
      "name": "tools",
      "type": "{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; } | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "toolsContext-be97e33328f3": {
      "name": "toolsContext",
      "type": "ToolContexts<ToolSet> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "runtimeContext-7a52caf017f8": {
      "name": "runtimeContext",
      "type": "Record<string, unknown> | undefined",
      "optional": true,
      "description": "Runtime context. Treat runtime context as immutable.\nIf you need to mutate runtime context, update it in `prepareStep`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4243,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4243"
      }
    },
    "providerOptions-d3aeca93b43b": {
      "name": "providerOptions",
      "type": "LanguageModelProviderOptionsInput<LanguageModel, never> | undefined",
      "optional": true,
      "description": "Additional provider-specific options. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4228,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4228"
      }
    },
    "id-7c420ba44547": {
      "name": "id",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "output-960376aadf77": {
      "name": "output",
      "type": "AIOutput | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "maxOutputTokens-53d4ec0e156e": {
      "name": "maxOutputTokens",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of tokens to generate.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 836,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L836"
      }
    },
    "temperature-cab974fcce98": {
      "name": "temperature",
      "type": "number | undefined",
      "optional": true,
      "description": "Temperature setting. The range depends on the provider and model.\n\nIt is recommended to set either `temperature` or `topP`, but not both.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 842,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L842"
      }
    },
    "topP-2cd6f518c736": {
      "name": "topP",
      "type": "number | undefined",
      "optional": true,
      "description": "Nucleus sampling. This is a number between 0 and 1.\n\nE.g. 0.1 would mean that only tokens with the top 10% probability mass\nare considered.\n\nIt is recommended to set either `temperature` or `topP`, but not both.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 851,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L851"
      }
    },
    "topK-fcd5acd44b7e": {
      "name": "topK",
      "type": "number | undefined",
      "optional": true,
      "description": "Only sample from the top K options for each subsequent token.\n\nUsed to remove \"long tail\" low probability responses.\nRecommended for advanced use cases only. You usually only need to use temperature.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 858,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L858"
      }
    },
    "presencePenalty-23fbfe5bbceb": {
      "name": "presencePenalty",
      "type": "number | undefined",
      "optional": true,
      "description": "Presence penalty setting. It affects the likelihood of the model to\nrepeat information that is already in the prompt.\n\nThe presence penalty is a number between -1 (increase repetition)\nand 1 (maximum penalty, decrease repetition). 0 means no penalty.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 866,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L866"
      }
    },
    "frequencyPenalty-8844d911c48a": {
      "name": "frequencyPenalty",
      "type": "number | undefined",
      "optional": true,
      "description": "Frequency penalty setting. It affects the likelihood of the model\nto repeatedly use the same words or phrases.\n\nThe frequency penalty is a number between -1 (increase repetition)\nand 1 (maximum penalty, decrease repetition). 0 means no penalty.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 874,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L874"
      }
    },
    "stopSequences-b289a522052b": {
      "name": "stopSequences",
      "type": "string[] | undefined",
      "optional": true,
      "description": "Stop sequences.\nIf set, the model will stop generating text when one of the stop sequences is generated.\nProviders may have limits on the number of stop sequences.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 880,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L880"
      }
    },
    "seed-e2d88be1fc69": {
      "name": "seed",
      "type": "number | undefined",
      "optional": true,
      "description": "The seed (integer) to use for random sampling. If set and supported\nby the model, calls will generate deterministic results.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 885,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L885"
      }
    },
    "reasoning-d9c74cbfc129": {
      "name": "reasoning",
      "type": "\"provider-default\" | \"none\" | \"minimal\" | \"low\" | \"medium\" | \"high\" | \"xhigh\" | \"max\" | undefined",
      "optional": true,
      "description": "Reasoning effort level for the model. Controls how much reasoning\nthe model performs before generating a response.\n\nUse `'provider-default'` to use the provider's default reasoning level.\nUse `'none'` to disable reasoning (if supported by the provider).",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 893,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L893"
      }
    },
    "maxRetries-7938437d427d": {
      "name": "maxRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of retries. Set to 0 to disable retries.",
      "tags": [
        {
          "name": "default",
          "text": "2"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 954,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L954"
      }
    },
    "headers-410acdbefcb8": {
      "name": "headers",
      "type": "Record<string, string | undefined> | undefined",
      "optional": true,
      "description": "Additional HTTP headers to be sent with the request.\nOnly applicable for HTTP-based providers.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 963,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L963"
      }
    },
    "timeout-a709c4a157cf": {
      "name": "timeout",
      "type": "TimeoutConfiguration<ToolSet> | undefined",
      "optional": true,
      "description": "Timeout configuration for the request.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 967,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L967"
      }
    },
    "instructions-e8775302e727": {
      "name": "instructions",
      "type": "Instructions | undefined",
      "optional": true,
      "description": "Instructions to include in the prompt. Can be used with `prompt` or `messages`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 986,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L986"
      }
    },
    "allowSystemInMessages-1eb1500544d3": {
      "name": "allowSystemInMessages",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether system messages are allowed in the `prompt` or `messages` fields.\n\nWhen disabled, system messages must be provided through the `instructions`\noption.",
      "tags": [
        {
          "name": "default",
          "text": "false"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1001,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1001"
      }
    },
    "prompt-dbcb70464d4d": {
      "name": "prompt",
      "type": "PromptValue | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "model-4bbc9d3b7024": {
      "name": "model",
      "type": "LanguageModel",
      "optional": false,
      "description": "The language model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4201,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4201"
      }
    },
    "toolChoice-f0e94121fba9": {
      "name": "toolChoice",
      "type": "ToolChoice<ToolSet> | undefined",
      "optional": true,
      "description": "The tool choice strategy. Default: 'auto'.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4205,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4205"
      }
    },
    "telemetry-d02c55cd2040": {
      "name": "telemetry",
      "type": "TelemetryOptions<Record<string, unknown>, NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4216,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4216"
      }
    },
    "experimental_sandbox-bab48c510ecb": {
      "name": "experimental_sandbox",
      "type": "SandboxSession | undefined",
      "optional": true,
      "description": "The sandbox environment that is passed through to tool execution.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4232,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4232"
      }
    },
    "activeTools-6af60f0e89a4": {
      "name": "activeTools",
      "type": "ActiveTools<NoInfer<ToolSet>>",
      "optional": true,
      "description": "Limits the tools that are available for the model to call without\nchanging the tool call and result types in the result.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4248,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4248"
      }
    },
    "toolOrder-3b8436aae603": {
      "name": "toolOrder",
      "type": "ToolOrder<NoInfer<ToolSet>>",
      "optional": true,
      "description": "Controls the order in which tools are sent to the provider.\n\nThe list can be partial. Tools not listed in `toolOrder` are sent after\nthe listed tools, sorted alphabetically. This can improve provider-side\ncaching by keeping tool definitions in a stable order.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4256,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4256"
      }
    },
    "toolCallConcurrency-ce44ce028309": {
      "name": "toolCallConcurrency",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of tool calls that may execute concurrently within a step.\n\nSet to `1` to execute tool calls sequentially in the order they were\ngenerated. By default, all tool calls execute concurrently.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4263,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4263"
      }
    },
    "experimental_toolCallers-ccde05be1d4a": {
      "name": "experimental_toolCallers",
      "type": "Experimental_ToolCallers<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Configures which caller tools may invoke each tool.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4277,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4277"
      }
    },
    "experimental_toolApprovalSecret-406ae5224a7b": {
      "name": "experimental_toolApprovalSecret",
      "type": "string | Uint8Array<ArrayBufferLike> | undefined",
      "optional": true,
      "description": "Secret for HMAC-signing tool approval requests. When set, the server\nsigns approval requests at issuance and verifies the signature when\nthe approval is replayed, preventing client-forged approvals.\nApproval requests for automatically denied tool calls are not signed.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4284,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4284"
      }
    },
    "include-99e2c04f3e03": {
      "name": "include",
      "type": "StreamTextInclude | undefined",
      "optional": true,
      "description": "Settings for controlling what data is included in step results.\nDisabling inclusion can help reduce memory usage when processing\nlarge payloads like images.\n\nBy default, request bodies and request messages are excluded.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4482,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4482"
      }
    },
    "streamRetries-4e01b6c3fe79": {
      "name": "streamRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of automatic retries for provider errors received after\nresponse streaming has started. Each retry reruns only the current model\nstep. Completed earlier steps and their tool results are preserved.\n\nPartial output from a failed attempt that was already emitted cannot be\nretracted and remains in consumer-facing streams. It is excluded from\nthe recovered step result, structured output parsing, response messages,\nand subsequent model steps.\n\nSet to `0` to disable automatic retries while allowing `onError` to\nrequest one retry. When automatic retries are configured, `onError` can\nrequest at most one additional retry after they are exhausted. Omit this\noption to disable all stream retry behavior and preserve incremental tool\nstreaming for existing `onError` observers.",
      "tags": [
        {
          "name": "default",
          "text": "0 (stream retry behavior disabled when omitted)"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4370,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4370"
      }
    },
    "stopWhen-fb42ba28c06a": {
      "name": "stopWhen",
      "type": "Arrayable<StopCondition<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>, Record<string, unknown>>>",
      "optional": true,
      "description": "",
      "tags": []
    },
    "toolApproval-6a9876dda4cd": {
      "name": "toolApproval",
      "type": "ToolApprovalConfiguration<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>, Record<string, unknown>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "experimental_download-339211b44f67": {
      "name": "experimental_download",
      "type": "DownloadFunction | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "repairToolCall-5401ceab17c1": {
      "name": "repairToolCall",
      "type": "ToolCallRepairFunction<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "experimental_refineToolInput-fdf12acc03d8": {
      "name": "experimental_refineToolInput",
      "type": "ToolInputRefinement<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onStart-c175b325404b": {
      "name": "onStart",
      "type": "GenerateTextOnStartCallback<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>, NoInfer<Record<string, unknown>>, NoInfer<AIOutput>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onStepStart-9053e2711378": {
      "name": "onStepStart",
      "type": "GenerateTextOnStepStartCallback<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>, NoInfer<Record<string, unknown>>, NoInfer<AIOutput>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onLanguageModelCallStart-d5f244e3950e": {
      "name": "onLanguageModelCallStart",
      "type": "OnLanguageModelCallStartCallback | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onLanguageModelCallEnd-25e2e9bc83ca": {
      "name": "onLanguageModelCallEnd",
      "type": "OnLanguageModelCallEndCallback<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onToolExecutionStart-81d084f43eb0": {
      "name": "onToolExecutionStart",
      "type": "OnToolExecutionStartCallback<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onToolExecutionEnd-e56d20dd0b14": {
      "name": "onToolExecutionEnd",
      "type": "OnToolExecutionEndCallback<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onStepEnd-8b3fdb23f1d8": {
      "name": "onStepEnd",
      "type": "GenerateTextOnStepEndCallback<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>, NoInfer<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onStepError-97a24c8aaa0f": {
      "name": "onStepError",
      "type": "GenerateTextOnStepErrorCallback<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>, NoInfer<Record<string, unknown>>, NoInfer<AIOutput>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onWarning-297284192218": {
      "name": "onWarning",
      "type": "LogWarningsFunction | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onEnd-3644bf4f2d1c": {
      "name": "onEnd",
      "type": "StreamTextOnEndCallback<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>, NoInfer<Record<string, unknown>>, NoInfer<AIOutput>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "experimental_transform-89cd4ae316b3": {
      "name": "experimental_transform",
      "type": "Arrayable<StreamTextTransform<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>>",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onChunk-53740e0f058c": {
      "name": "onChunk",
      "type": "StreamTextOnChunkCallback<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onError-74cbedca876d": {
      "name": "onError",
      "type": "StreamTextOnErrorCallback | StreamTextOnErrorRetryCallback | StreamTextOnErrorHandler | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onAbort-1aceb31e0923": {
      "name": "onAbort",
      "type": "StreamTextOnAbortCallback<NoInfer<ResolvedTools<{ [x: string]: ((Tool<never, never, any> | Tool<any, any, any> | Tool<any, never, any> | Tool<never, any, any>) & Pick<Tool<any, any, any>, \"execute\" | \"onInputAvailable\" | \"onInputStart\" | \"onInputDelta\" | \"needsApproval\">) | null | undefined; }>>, NoInfer<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "prepareCall-1ce8440c2874": {
      "name": "prepareCall",
      "type": "PrepareCall<Pick<AgentSettings<ToolSet, Record<string, any>, PromptValue, AIOutput, Record<string, unknown>>, \"inputSchema\" | \"context\" | \"tools\" | \"toolsContext\" | \"runtimeContext\" | \"output\">, false> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "prepareStep-b1fc7f13d5d4": {
      "name": "prepareStep",
      "type": "PrepareStep<Pick<AgentSettings<ToolSet, Record<string, any>, PromptValue, AIOutput, Record<string, unknown>>, \"inputSchema\" | \"context\" | \"tools\" | \"toolsContext\" | \"runtimeContext\" | \"output\">, false> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "stopWhen-145134f3c704": {
      "name": "stopWhen",
      "type": "Arrayable<StopCondition<NoInfer<ToolSet>, Record<string, unknown>>>",
      "optional": true,
      "description": "Condition for stopping the generation when there are tool results in the last step.\nWhen the condition is an array, any of the conditions can be met to stop the generation.",
      "tags": [
        {
          "name": "default",
          "text": "isStepCount(1)"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4212,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4212"
      }
    },
    "toolApproval-7d5976e33a18": {
      "name": "toolApproval",
      "type": "ToolApprovalConfiguration<ToolSet, Record<string, unknown>> | undefined",
      "optional": true,
      "description": "Optional tool approval configuration.\n\nThis configuration takes precedence over tool-defined approval settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4273,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4273"
      }
    },
    "experimental_download-525e516ee536": {
      "name": "experimental_download",
      "type": "DownloadFunction | undefined",
      "optional": true,
      "description": "Custom download function to use for URLs in the prompt and for\ngenerated file URLs returned by the model.\n\nBy default, prompt files are downloaded if the model does not support\nthe URL for the given media type. Generated file URLs are always\ndownloaded; returning `null` for them is an error.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4328,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4328"
      }
    },
    "repairToolCall-a9209f6cf014": {
      "name": "repairToolCall",
      "type": "ToolCallRepairFunction<ToolSet> | undefined",
      "optional": true,
      "description": "A function that attempts to repair a tool call that failed to parse.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4300,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4300"
      }
    },
    "experimental_refineToolInput-29166dc6592f": {
      "name": "experimental_refineToolInput",
      "type": "ToolInputRefinement<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Optional mapping of tool names to functions that refine parsed tool inputs.\n\nThe refined input must have the same type shape as the tool input. Refined\ninputs are used for tool execution, stream parts, callbacks, and telemetry.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4313,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4313"
      }
    },
    "onStart-5eb782d7299c": {
      "name": "onStart",
      "type": "GenerateTextOnStartCallback<NoInfer<ToolSet>, NoInfer<Record<string, unknown>>, NoInfer<AIOutput>> | undefined",
      "optional": true,
      "description": "Callback that is called when the streamText operation begins,\nbefore any LLM calls are made.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4413,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4413"
      }
    },
    "onStepStart-43e5e888e833": {
      "name": "onStepStart",
      "type": "GenerateTextOnStepStartCallback<NoInfer<ToolSet>, NoInfer<Record<string, unknown>>, NoInfer<AIOutput>> | undefined",
      "optional": true,
      "description": "Callback that is called when a step (LLM call) begins,\nbefore the provider is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4425,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4425"
      }
    },
    "onLanguageModelCallStart-000ffe8e3a4d": {
      "name": "onLanguageModelCallStart",
      "type": "OnLanguageModelCallStartCallback | undefined",
      "optional": true,
      "description": "Callback that is called immediately before the provider model call begins.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4436,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4436"
      }
    },
    "onLanguageModelCallEnd-73c7d4a04150": {
      "name": "onLanguageModelCallEnd",
      "type": "OnLanguageModelCallEndCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called after the model response has been normalized and parsed,\nbut before any client-side tool execution begins.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4447,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4447"
      }
    },
    "onToolExecutionStart-c11e0ee4534d": {
      "name": "onToolExecutionStart",
      "type": "OnToolExecutionStartCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called right before a tool's execute function runs.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4458,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4458"
      }
    },
    "onToolExecutionEnd-3d11c9a569c9": {
      "name": "onToolExecutionEnd",
      "type": "OnToolExecutionEndCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called right after a tool's execute function completes (or errors).",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4468,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4468"
      }
    },
    "onStepEnd-0614cfec6ae0": {
      "name": "onStepEnd",
      "type": "GenerateTextOnStepEndCallback<NoInfer<ToolSet>, NoInfer<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Callback that is called when each step (LLM call) ends, including intermediate steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4391,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4391"
      }
    },
    "onStepError-e0d5d9a1dcbf": {
      "name": "onStepError",
      "type": "GenerateTextOnStepErrorCallback<NoInfer<ToolSet>, NoInfer<Record<string, unknown>>, NoInfer<AIOutput>> | undefined",
      "optional": true,
      "description": "Callback that is called when a step that started fails before it\nproduces a step result. `onStepEnd` is not called for such a step.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4396,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4396"
      }
    },
    "onWarning-fea7aa7d70f2": {
      "name": "onWarning",
      "type": "LogWarningsFunction | undefined",
      "optional": true,
      "description": "Callback that receives the warnings of the call, e.g. unsupported\nsettings or deprecated prompt parts. When it is set, the warnings are\nnot sent to the global warning logger (`AI_SDK_LOG_WARNINGS`).",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4402,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4402"
      }
    },
    "onEnd-7597088a197c": {
      "name": "onEnd",
      "type": "StreamTextOnEndCallback<NoInfer<ToolSet>, NoInfer<Record<string, unknown>>, NoInfer<AIOutput>> | undefined",
      "optional": true,
      "description": "Callback that is called when the LLM response and all request tool executions\n(for tools that have an `execute` function) are finished.\n\nThe usage is the combined usage of all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4377,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4377"
      }
    },
    "experimental_transform-662e1739faba": {
      "name": "experimental_transform",
      "type": "Arrayable<StreamTextTransform<ToolSet>>",
      "optional": true,
      "description": "Optional stream transformations.\nThey are applied in the order they are provided.\nThe stream transformations must maintain the stream structure for streamText to work correctly.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4319,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4319"
      }
    },
    "onChunk-3c49e043af44": {
      "name": "onChunk",
      "type": "StreamTextOnChunkCallback<ToolSet> | undefined",
      "optional": true,
      "description": "Callback that is called for each chunk of the stream.\nThe stream processing will pause until the callback promise is resolved.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4342,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4342"
      }
    },
    "onError-10b2a357e9ef": {
      "name": "onError",
      "type": "StreamTextOnErrorCallback | StreamTextOnErrorRetryCallback | StreamTextOnErrorHandler | undefined",
      "optional": true,
      "description": "Callback that is invoked when an error occurs during streaming.\nYou can use it to log errors.\nReturn `{ retry: true }` to retry the current model step after a provider\nerror is received from the response stream when `streamRetries` is\nexplicitly configured.\nThe stream processing will pause until the callback promise is resolved.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4351,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4351"
      }
    },
    "onAbort-d83819de7fd6": {
      "name": "onAbort",
      "type": "StreamTextOnAbortCallback<NoInfer<ToolSet>, NoInfer<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4387,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4387"
      }
    },
    "direct-92236f2a65ad": {
      "name": "direct",
      "type": "PromptValue | undefined",
      "optional": false,
      "description": "",
      "tags": []
    },
    "template-cb881cd7cb54": {
      "name": "template",
      "type": "PromptValue",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-3c21b736ebb0": {
      "name": "prepared",
      "type": "PromptValue | undefined",
      "optional": false,
      "description": "",
      "tags": []
    },
    "runtimeContext-781087639fb6": {
      "name": "runtimeContext",
      "type": "Record<string, unknown> | undefined",
      "optional": true,
      "description": "User-defined runtime context. Treat runtime context as immutable.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2524,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2524"
      }
    },
    "providerOptions-2d16db7426c3": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<DecisionModel, never> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2520,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2520"
      }
    },
    "maxOutputTokens-4b361df78022": {
      "name": "maxOutputTokens",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum output tokens for supported models. Must be an integer >= 1.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2508,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2508"
      }
    },
    "reasoning-cb1845db8571": {
      "name": "reasoning",
      "type": "\"provider-default\" | \"none\" | \"minimal\" | \"low\" | \"medium\" | \"high\" | \"xhigh\" | \"max\" | undefined",
      "optional": true,
      "description": "Reasoning effort for supported models. Language-model adapters default to none.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2510,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2510"
      }
    },
    "maxRetries-29536e662600": {
      "name": "maxRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum retries for transient provider failures. Defaults to 2.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2512,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2512"
      }
    },
    "headers-53df263d88c5": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2519,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2519"
      }
    },
    "model-4291eb0cadce": {
      "name": "model",
      "type": "(DecisionModel | undefined) & DecisionModel",
      "optional": false,
      "description": "A decision model instance or an ID resolved by the configured default provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2504,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2504"
      }
    },
    "telemetry-f33aa7f74a1d": {
      "name": "telemetry",
      "type": "TelemetryOptions<Record<string, unknown>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2522,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2522"
      }
    },
    "experimental_download-d875cad0f4b5": {
      "name": "experimental_download",
      "type": "DownloadFunction | undefined",
      "optional": true,
      "description": "Download function required for URL-backed file state. Use createDownload({ fetch })\nwith a DNS-protected transport for untrusted URLs. The model's fetch is not used.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2518,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2518"
      }
    },
    "onStart-50bbc4a76f10": {
      "name": "onStart",
      "type": "Callback<DecideStartEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Called when the decide operation begins.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2526,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2526"
      }
    },
    "onEnd-9a8a00d83003": {
      "name": "onEnd",
      "type": "Callback<DecideEndEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Called when the decide operation completes.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2528,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2528"
      }
    },
    "questions-bd193bcabfdd": {
      "name": "questions",
      "type": "Record<string, DecisionModelV4Question>",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2506,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2506"
      }
    },
    "state-c4ae0af1c70d": {
      "name": "state",
      "type": "string | Readonly<JSONObject> | readonly (DecisionStatePart | SelectedFilePart)[] | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "toolContextSchema-d7c206b57ff4": {
      "name": "toolContextSchema",
      "type": "SchemaType<unknown> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "inputSchema-e1f157741580": {
      "name": "inputSchema",
      "type": "SchemaType<Record<string, any>> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/component.ts"
      }
    },
    "tools-f8808df35909": {
      "name": "tools",
      "type": "ToolRegistry | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/component.ts"
      }
    },
    "toolsContext-a026c14e3010": {
      "name": "toolsContext",
      "type": "Record<string, unknown> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/component.ts"
      }
    },
    "abortSignal-2cd2b742b92d": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2513,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2513"
      }
    },
    "model-6877050ce8b2": {
      "name": "model",
      "type": "DecisionModel",
      "optional": false,
      "description": "A decision model instance or an ID resolved by the configured default provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2504,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2504"
      }
    },
    "state-bfcea6440ecc": {
      "name": "state",
      "type": "string | Readonly<JSONObject> | readonly (DecisionStatePart | SelectedFilePart)[]",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Decision.ts"
      }
    },
    "direct-4220c2e46718": {
      "name": "direct",
      "type": "string | Readonly<JSONObject> | readonly (DecisionStatePart | SelectedFilePart)[]",
      "optional": false,
      "description": "",
      "tags": []
    },
    "template-253255eef9d6": {
      "name": "template",
      "type": "string | readonly (DecisionStatePart | SelectedFilePart)[]",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-258afc619895": {
      "name": "prepared",
      "type": "string | Readonly<JSONObject> | readonly (DecisionStatePart | SelectedFilePart)[]",
      "optional": false,
      "description": "",
      "tags": []
    },
    "runtimeContext-4753da0a35ed": {
      "name": "runtimeContext",
      "type": "Record<string, unknown> | undefined",
      "optional": true,
      "description": "User-defined runtime context. Treat runtime context as immutable.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2056,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2056"
      }
    },
    "providerOptions-3bcaee8699d5": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<EmbeddingModel, never> | undefined",
      "optional": true,
      "description": "Additional provider-specific options. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2062,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2062"
      }
    },
    "maxRetries-c4c29d9ff715": {
      "name": "maxRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of retries per embedding model call. Set to 0 to disable retries.",
      "tags": [
        {
          "name": "default",
          "text": "2"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2033,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2033"
      }
    },
    "headers-738a883c8686": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request.\nOnly applicable for HTTP-based providers.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2042,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2042"
      }
    },
    "model-7e5c834a21ef": {
      "name": "model",
      "type": "string | EmbeddingModelV4 | EmbeddingModelV3 | EmbeddingModelV2<string> | (string & EmbeddingModelV4) | (string & EmbeddingModelV3) | (string & EmbeddingModelV2<string>) | (EmbeddingModelV4 & string) | (EmbeddingModelV3 & string) | (EmbeddingModelV2<string> & string)",
      "optional": false,
      "description": "The embedding model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2017,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2017"
      }
    },
    "telemetry-1ac8048037fe": {
      "name": "telemetry",
      "type": "TelemetryOptions<Record<string, unknown>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2046,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2046"
      }
    },
    "experimental_telemetry-6f3d7f04175d": {
      "name": "experimental_telemetry",
      "type": "TelemetryOptions<Record<string, unknown>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `telemetry` instead. This alias will be removed in a future major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2052,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2052"
      }
    },
    "onStart-7a8f614c88a9": {
      "name": "onStart",
      "type": "Callback<EmbedStartEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embedMany operation begins,\nbefore the embedding model is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2074,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2074"
      }
    },
    "experimental_onStart-7f5ee90e13cd": {
      "name": "experimental_onStart",
      "type": "Callback<EmbedStartEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embedMany operation begins,\nbefore the embedding model is called.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2081,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2081"
      }
    },
    "onEnd-9715dfa915cb": {
      "name": "onEnd",
      "type": "Callback<EmbedEndEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embedMany operation completes,\nafter all embedding model calls return.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2086,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2086"
      }
    },
    "dimensions-36d49174804b": {
      "name": "dimensions",
      "type": "number | undefined",
      "optional": true,
      "description": "The requested number of dimensions for the output embeddings.\nMust be a positive integer. Support and allowed values depend on the model\nand provider implementation.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2027,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2027"
      }
    },
    "maxParallelCalls-0e49d3ae5ac5": {
      "name": "maxParallelCalls",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of concurrent requests when a request is split into multiple model calls.\nMust be greater than 0 when the model supports parallel calls.",
      "tags": [
        {
          "name": "default",
          "text": "Infinity"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2069,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2069"
      }
    },
    "experimental_onEnd-c22751a13840": {
      "name": "experimental_onEnd",
      "type": "Callback<EmbedEndEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embedMany operation completes,\nafter all embedding model calls return.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2093,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2093"
      }
    },
    "input-c07766aea5e2": {
      "name": "input",
      "type": "string | readonly string[] | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "abortSignal-8e6399320f2f": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2037,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2037"
      }
    },
    "model-11d7abbbc0de": {
      "name": "model",
      "type": "EmbeddingModel",
      "optional": false,
      "description": "The embedding model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2017,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2017"
      }
    },
    "input-e64b1f0d0d21": {
      "name": "input",
      "type": "string | readonly string[]",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Embedder.ts"
      }
    },
    "direct-587a7239316b": {
      "name": "direct",
      "type": "string | readonly string[]",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-fb2c4e6a5f03": {
      "name": "prepared",
      "type": "string | readonly string[]",
      "optional": false,
      "description": "",
      "tags": []
    },
    "runtimeContext-9e5b9e7e8453": {
      "name": "runtimeContext",
      "type": "Record<string, unknown> | undefined",
      "optional": true,
      "description": "User-defined runtime context. Treat runtime context as immutable.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4889,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4889"
      }
    },
    "providerOptions-40b48f409805": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<RerankingModel, never> | undefined",
      "optional": true,
      "description": "Additional provider-specific options. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4895,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4895"
      }
    },
    "maxRetries-3b571ce46812": {
      "name": "maxRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of retries per reranking model call. Set to 0 to disable retries.",
      "tags": [
        {
          "name": "default",
          "text": "2"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4866,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4866"
      }
    },
    "headers-ff841b8e8ac1": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request.\nOnly applicable for HTTP-based providers.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4875,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4875"
      }
    },
    "model-5ded89f28a62": {
      "name": "model",
      "type": "string | RerankingModelV4 | RerankingModelV3 | (string & RerankingModelV4) | (string & RerankingModelV3) | (RerankingModelV4 & string) | (RerankingModelV3 & string)",
      "optional": false,
      "description": "The reranking model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4848,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4848"
      }
    },
    "telemetry-daec4c8205c2": {
      "name": "telemetry",
      "type": "TelemetryOptions<Record<string, unknown>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4879,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4879"
      }
    },
    "experimental_telemetry-729c9eb96185": {
      "name": "experimental_telemetry",
      "type": "TelemetryOptions<Record<string, unknown>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `telemetry` instead. This alias will be removed in a future major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4885,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4885"
      }
    },
    "onStart-dfac964798ed": {
      "name": "onStart",
      "type": "Callback<RerankStartEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the rerank operation begins,\nbefore the reranking model is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4900,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4900"
      }
    },
    "experimental_onStart-d46e2581112c": {
      "name": "experimental_onStart",
      "type": "Callback<RerankStartEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the rerank operation begins,\nbefore the reranking model is called.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4907,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4907"
      }
    },
    "onEnd-7502bf6ecc64": {
      "name": "onEnd",
      "type": "Callback<RerankEndEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the rerank operation completes,\nafter the reranking model returns.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4912,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4912"
      }
    },
    "experimental_onEnd-8bc5e45636b9": {
      "name": "experimental_onEnd",
      "type": "Callback<RerankEndEvent<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the rerank operation completes,\nafter the reranking model returns.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4919,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4919"
      }
    },
    "documents-980ba76c52c7": {
      "name": "documents",
      "type": "readonly string[] | readonly JSONObject[] | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Reranker.ts"
      }
    },
    "topN-51852fb8f41d": {
      "name": "topN",
      "type": "number | undefined",
      "optional": true,
      "description": "Number of top documents to return.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4860,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4860"
      }
    },
    "query-bf57c694fea9": {
      "name": "query",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "abortSignal-30ba52375a1b": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4870,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4870"
      }
    },
    "model-2101bf67e1ac": {
      "name": "model",
      "type": "RerankingModel",
      "optional": false,
      "description": "The reranking model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4848,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4848"
      }
    },
    "query-107b499da517": {
      "name": "query",
      "type": "string",
      "optional": false,
      "description": "The query to rerank the documents against.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4856,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4856"
      }
    },
    "documents-78507446282c": {
      "name": "documents",
      "type": "readonly string[] | readonly JSONObject[]",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Reranker.ts"
      }
    },
    "prepared-443e2e85b058": {
      "name": "prepared",
      "type": "string | QueryDocuments",
      "optional": false,
      "description": "",
      "tags": []
    },
    "providerOptions-dc1461104121": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<ImageModel, ModelProviderOptionsInput<any, any>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options that are passed through to the provider\nas body parameters.\n\nThe outer record is keyed by the provider name, and the inner\nrecord is keyed by the provider-specific metadata key.\n```ts\n{\n\"openai\": {\n\"style\": \"vivid\"\n}\n}\n```",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1514,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1514"
      }
    },
    "seed-c1fe69b3791d": {
      "name": "seed",
      "type": "number | undefined",
      "optional": true,
      "description": "Seed for the image generation. If not provided, the default seed will be used.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1499,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1499"
      }
    },
    "maxRetries-3d1ba977710e": {
      "name": "maxRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of retries per image model call, including retries after\nunclassified empty responses. Empty responses marked as not retryable by\nthe provider are not retried. Set to 0 to disable retries.",
      "tags": [
        {
          "name": "default",
          "text": "2"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1522,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1522"
      }
    },
    "headers-1c7b04d48670": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request.\nOnly applicable for HTTP-based providers.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1531,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1531"
      }
    },
    "model-3e5799a3311e": {
      "name": "model",
      "type": "string | ImageModelV4 | ImageModelV3 | ImageModelV2 | (string & ImageModelV4) | (string & ImageModelV3) | (string & ImageModelV2) | (ImageModelV4 & string) | (ImageModelV3 & string) | (ImageModelV2 & string)",
      "optional": false,
      "description": "The image model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1475,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1475"
      }
    },
    "n-8adc0041e0cf": {
      "name": "n",
      "type": "number | undefined",
      "optional": true,
      "description": "Number of images to generate.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1483,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1483"
      }
    },
    "maxImagesPerCall-b928dc7e4a56": {
      "name": "maxImagesPerCall",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of images to generate in a single API call. If not provided, the model's default will be used.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1487,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1487"
      }
    },
    "size-cecdaefc2656": {
      "name": "size",
      "type": "`${number}x${number}` | undefined",
      "optional": true,
      "description": "Size of the images to generate. Must have the format `{width}x{height}`. If not provided, the default size will be used.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1491,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1491"
      }
    },
    "aspectRatio-25424b0223f1": {
      "name": "aspectRatio",
      "type": "`${number}:${number}` | undefined",
      "optional": true,
      "description": "Aspect ratio of the images to generate. Must have the format `{width}:{height}`. If not provided, the default aspect ratio will be used.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1495,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1495"
      }
    },
    "images-d496ebc1147a": {
      "name": "images",
      "type": "readonly ImageInput[] | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/ImageGenerator.ts"
      }
    },
    "mask-e5dbc58f8f2f": {
      "name": "mask",
      "type": "ImageInput | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/ImageGenerator.ts"
      }
    },
    "prompt-893455dc302b": {
      "name": "prompt",
      "type": "string | ImagePrompt | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "abortSignal-f4c302e646a3": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1526,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1526"
      }
    },
    "model-56eb143810fc": {
      "name": "model",
      "type": "ImageModel",
      "optional": false,
      "description": "The image model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1475,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1475"
      }
    },
    "prompt-0f455966bbf9": {
      "name": "prompt",
      "type": "string | ImagePrompt",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/ImageGenerator.ts"
      }
    },
    "direct-e60ba1bcd046": {
      "name": "direct",
      "type": "string | ImagePrompt",
      "optional": false,
      "description": "",
      "tags": []
    },
    "template-bfedd384b428": {
      "name": "template",
      "type": "string | ImagePrompt",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-0e2fad155abf": {
      "name": "prepared",
      "type": "string | ImagePrompt",
      "optional": false,
      "description": "",
      "tags": []
    },
    "providerOptions-461d4e7290b3": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<TranscriptionModel, ModelProviderOptionsInput<any, any>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options that are passed through to the provider\nas body parameters.\n\nThe outer record is keyed by the provider name, and the inner\nrecord is keyed by the provider-specific metadata key.\n```ts\n{\n  \"openai\": {\n    \"temperature\": 0\n  }\n}\n```",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5098,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5098"
      }
    },
    "maxRetries-c4ecfc4948b3": {
      "name": "maxRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of retries per transcript model call. Set to 0 to disable retries.",
      "tags": [
        {
          "name": "default",
          "text": "2"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5113,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5113"
      }
    },
    "headers-4c8a046aa49c": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request.\nOnly applicable for HTTP-based providers.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5122,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5122"
      }
    },
    "model-22fcb06a9056": {
      "name": "model",
      "type": "string | TranscriptionModelV4 | TranscriptionModelV3 | TranscriptionModelV2 | (string & TranscriptionModelV4) | (string & TranscriptionModelV3) | (string & TranscriptionModelV2) | (TranscriptionModelV4 & string) | (TranscriptionModelV3 & string) | (TranscriptionModelV2 & string)",
      "optional": false,
      "description": "The transcription model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5079,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5079"
      }
    },
    "telemetry-7cd5be0df1cf": {
      "name": "telemetry",
      "type": "TelemetryOptions | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5126,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5126"
      }
    },
    "maxPreparedAudioBytes-595959558a15": {
      "name": "maxPreparedAudioBytes",
      "type": "number | undefined",
      "optional": true,
      "description": "Byte budget for recording preparation and decoded PCM sent to an encoder. Defaults to 32 MiB.",
      "tags": [],
      "source": {
        "path": "src/audio.ts"
      }
    },
    "sourceFormat-160cb13602cb": {
      "name": "sourceFormat",
      "type": "PcmSourceFormat | undefined",
      "optional": true,
      "description": "Original layout of headerless PCM. Omit for WAV or Web Audio AudioBuffer. Numeric sample arrays supply their encoding.",
      "tags": [],
      "source": {
        "path": "src/audio.ts"
      }
    },
    "timestampGranularities-1110ac503d8c": {
      "name": "timestampGranularities",
      "type": "TranscriptionModelV4TimestampGranularity[] | undefined",
      "optional": true,
      "description": "Word and segment timings to request.\n\nSupported adapters map this onto the provider's native control when the\nmatching provider option is omitted. An explicit provider option wins.\nSupported adapters warn when they cannot return a requested granularity.\nAn empty array requests no shared timing granularity; provider defaults may vary.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5107,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5107"
      }
    },
    "download-41ba1d0866c1": {
      "name": "download",
      "type": "((options: { url: URL; abortSignal?: AbortSignal; }) => Promise<{ data: Uint8Array; mediaType: string | undefined; }>) | undefined",
      "optional": true,
      "description": "Custom download function for fetching audio from URLs.\nProviding this option forces local downloading even when the provider\nsupports native URL transcription.\nUse `createDownload()` from `ai` to create a download function with custom size limits.",
      "tags": [
        {
          "name": "default",
          "text": "createDownload() (2 GiB limit)"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5135,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5135"
      }
    },
    "audio-780963a6f848": {
      "name": "audio",
      "type": "string | URL | SuppliedAudio | TranscriptionFile | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "abortSignal-00d7e8cd2ceb": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5117,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5117"
      }
    },
    "model-ebecca682af8": {
      "name": "model",
      "type": "TranscriptionModel",
      "optional": false,
      "description": "The transcription model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5079,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5079"
      }
    },
    "audio-85d865798339": {
      "name": "audio",
      "type": "string | URL | SuppliedAudio | TranscriptionFile",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Transcriber.ts"
      }
    },
    "direct-ecbe47595be0": {
      "name": "direct",
      "type": "string | ArrayBuffer | URL | Uint8Array<ArrayBufferLike> | Blob | Int16Array<ArrayBufferLike> | Int32Array<ArrayBufferLike> | Float32Array<ArrayBufferLike> | Float64Array<ArrayBufferLike> | AudioFilePayload | GeneratedFile | AudioBufferSource | TranscriptionFile | ReadableStream<string | Uint8Array<ArrayBufferLike>> | AsyncIterable<string | Uint8Array<ArrayBufferLike>>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-c9fde1ece4d6": {
      "name": "prepared",
      "type": "string | ArrayBuffer | URL | Uint8Array<ArrayBufferLike> | Blob | Int16Array<ArrayBufferLike> | Int32Array<ArrayBufferLike> | Float32Array<ArrayBufferLike> | Float64Array<ArrayBufferLike> | AudioFilePayload | GeneratedFile | AudioBufferSource | TranscriptionFile | ReadableStream<string | Uint8Array<ArrayBufferLike>> | AsyncIterable<string | Uint8Array<ArrayBufferLike>>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "language-5606982ec6e9": {
      "name": "language",
      "type": "string | undefined",
      "optional": true,
      "description": "The language for speech generation. This should be an ISO 639-1 language code (e.g. \"en\", \"es\", \"fr\")\nor \"auto\" for automatic language detection. Provider support varies.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3310,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3310"
      }
    },
    "providerOptions-eb92529511bb": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<SpeechModel, ModelProviderOptionsInput<any, any>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options that are passed through to the provider\nas body parameters.\n\nThe outer record is keyed by the provider name, and the inner\nrecord is keyed by the provider-specific metadata key.\n```ts\n{\n\"openai\": {}\n}\n```",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3323,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3323"
      }
    },
    "maxRetries-42903a116835": {
      "name": "maxRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of retries per speech model call. Set to 0 to disable retries.",
      "tags": [
        {
          "name": "default",
          "text": "2"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3329,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3329"
      }
    },
    "headers-ec00317e4646": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request.\nOnly applicable for HTTP-based providers.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3338,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3338"
      }
    },
    "instructions-4d24d369a4ca": {
      "name": "instructions",
      "type": "string | undefined",
      "optional": true,
      "description": "Instructions for the speech generation e.g. \"Speak in a slow and steady tone\".",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3301,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3301"
      }
    },
    "model-ea125c2c345e": {
      "name": "model",
      "type": "string | SpeechModelV4 | SpeechModelV3 | SpeechModelV2 | (string & SpeechModelV4) | (string & SpeechModelV3) | (string & SpeechModelV2) | (SpeechModelV4 & string) | (SpeechModelV3 & string) | (SpeechModelV2 & string)",
      "optional": false,
      "description": "The speech model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3285,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3285"
      }
    },
    "telemetry-31b0c1cc1267": {
      "name": "telemetry",
      "type": "TelemetryOptions | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3342,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3342"
      }
    },
    "voice-fd1197d85018": {
      "name": "voice",
      "type": "string | undefined",
      "optional": true,
      "description": "The voice to use for speech generation.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3293,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3293"
      }
    },
    "outputFormat-bff3834dc2ee": {
      "name": "outputFormat",
      "type": "(string & {}) | \"mp3\" | \"wav\" | undefined",
      "optional": true,
      "description": "The desired output format for the audio e.g. \"mp3\", \"wav\", etc.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3297,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3297"
      }
    },
    "speed-a27090d6ffb6": {
      "name": "speed",
      "type": "number | undefined",
      "optional": true,
      "description": "The speed of the speech generation.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3305,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3305"
      }
    },
    "text-9952b743697d": {
      "name": "text",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "text-4b30fb2ef30d": {
      "name": "text",
      "type": "string",
      "optional": false,
      "description": "The text to convert to speech.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3289,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3289"
      }
    },
    "abortSignal-eee39b8790f1": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3333,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3333"
      }
    },
    "model-4e4a531b7251": {
      "name": "model",
      "type": "SpeechModel",
      "optional": false,
      "description": "The speech model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3285,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3285"
      }
    },
    "direct-5306f56796f6": {
      "name": "direct",
      "type": "string | Iterable<string | SpeechTextPart> | AsyncIterable<string | SpeechTextPart> | ReadableStream<string | SpeechTextPart>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-b47e988fe35e": {
      "name": "prepared",
      "type": "string | Iterable<string | SpeechTextPart> | AsyncIterable<string | SpeechTextPart> | ReadableStream<string | SpeechTextPart>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "providerOptions-5c2c967ab19a": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<SpeechTranslationModel, ModelProviderOptionsInput<any, any>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5453,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5453"
      }
    },
    "headers-63b563e6a060": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request, if supported by the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5461,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5461"
      }
    },
    "model-adf56767fa48": {
      "name": "model",
      "type": "(SpeechTranslationModel | undefined) & SpeechTranslationModel",
      "optional": false,
      "description": "The speech translation model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5425,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5425"
      }
    },
    "inputAudioFormat-6f05e442b109": {
      "name": "inputAudioFormat",
      "type": "SharedV4AudioFormat | undefined",
      "optional": true,
      "description": "The input audio format for the raw audio chunks.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5433,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5433"
      }
    },
    "targetLanguage-79d17ea00c8b": {
      "name": "targetLanguage",
      "type": "string | undefined",
      "optional": true,
      "description": "The language to translate the audio into, as a BCP-47-style language\ntag (e.g. `en`, `es`, `fr-CA`). Supported values are provider-specific\nand validated by the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5439,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5439"
      }
    },
    "outputAudioFormat-4333041f8d2c": {
      "name": "outputAudioFormat",
      "type": "SharedV4AudioFormat | undefined",
      "optional": true,
      "description": "The desired audio format for translated audio chunks.\nWhen absent, the provider default output format is used.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5449,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5449"
      }
    },
    "sourceLanguage-62b3b5869ab8": {
      "name": "sourceLanguage",
      "type": "string | undefined",
      "optional": true,
      "description": "The language of the source audio, as a BCP-47-style language tag.\nWhen absent, providers auto-detect the source language.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5444,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5444"
      }
    },
    "audio-c563898406e8": {
      "name": "audio",
      "type": "RawAudio | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "abortSignal-00ccfdce7ac0": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5457,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5457"
      }
    },
    "model-b97a5992e4ef": {
      "name": "model",
      "type": "SpeechTranslationModel",
      "optional": false,
      "description": "The speech translation model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5425,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5425"
      }
    },
    "audio-87d9e2ee44af": {
      "name": "audio",
      "type": "RawAudio",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Translator.ts"
      }
    },
    "inputAudioFormat-53d00fc83b08": {
      "name": "inputAudioFormat",
      "type": "SharedV4AudioFormat",
      "optional": false,
      "description": "The input audio format for the raw audio chunks.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5433,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5433"
      }
    },
    "targetLanguage-739d3576902d": {
      "name": "targetLanguage",
      "type": "string",
      "optional": false,
      "description": "The language to translate the audio into, as a BCP-47-style language\ntag (e.g. `en`, `es`, `fr-CA`). Supported values are provider-specific\nand validated by the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5439,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5439"
      }
    },
    "direct-1d822026b786": {
      "name": "direct",
      "type": "RawAudio",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-8ec1b7b87830": {
      "name": "prepared",
      "type": "RawAudio",
      "optional": false,
      "description": "",
      "tags": []
    },
    "providerOptions-3081d6f7d9bb": {
      "name": "providerOptions",
      "type": "Record<string, unknown> | undefined",
      "optional": true,
      "description": "Provider-specific options that are passed through to the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7807,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7807"
      }
    },
    "model-c2646b18c643": {
      "name": "model",
      "type": "RealtimeModelV4",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/VoiceAgentBackend.ts"
      }
    },
    "inputAudioFormat-2d80182f3512": {
      "name": "inputAudioFormat",
      "type": "SharedV4AudioFormat | undefined",
      "optional": true,
      "description": "Audio format configuration for input audio.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7725,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7725"
      }
    },
    "voice-9543d49e32a2": {
      "name": "voice",
      "type": "string | undefined",
      "optional": true,
      "description": "Voice to use for audio output.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7717,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7717"
      }
    },
    "outputModalities-52cf533ff0dd": {
      "name": "outputModalities",
      "type": "(\"text\" | \"audio\")[] | undefined",
      "optional": true,
      "description": "Which output modalities the model should produce.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7721,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7721"
      }
    },
    "inputAudioTranscription-55ebed9cdd29": {
      "name": "inputAudioTranscription",
      "type": "{ model?: string; language?: string; prompt?: string; } | undefined",
      "optional": true,
      "description": "Input audio transcription configuration.\n\nWhen enabled, providers that support input transcription emit normalized\n`input-transcription-completed` events that can be rendered as user\nmessages.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7733,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7733"
      }
    },
    "outputAudioTranscription-215e573f3c5d": {
      "name": "outputAudioTranscription",
      "type": "{ model?: string; language?: string; prompt?: string; } | undefined",
      "optional": true,
      "description": "Output audio transcription configuration.\n\nWhen enabled, providers that support output transcription emit normalized\n`audio-transcript-delta` / `audio-transcript-done` events for the model's\nspoken response. Some providers transcribe output by default; setting this\nmakes the behavior explicit rather than relying on that default.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7755,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7755"
      }
    },
    "outputAudioFormat-75ad1c3a89cc": {
      "name": "outputAudioFormat",
      "type": "SharedV4AudioFormat | undefined",
      "optional": true,
      "description": "Audio format configuration for output audio.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7772,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7772"
      }
    },
    "turnDetection-88c2465d244b": {
      "name": "turnDetection",
      "type": "{ type: \"server-vad\" | \"semantic-vad\" | \"disabled\"; threshold?: number; silenceDurationMs?: number; prefixPaddingMs?: number; } | null | undefined",
      "optional": true,
      "description": "Voice activity detection configuration.\nSet to null or type 'disabled' to turn off VAD (push-to-talk mode).",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7777,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7777"
      }
    },
    "expiresAfterSeconds-aba3bba0b06f": {
      "name": "expiresAfterSeconds",
      "type": "number | undefined",
      "optional": true,
      "description": "Number of seconds until the client secret expires.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7819,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7819"
      }
    },
    "instructions-cda74c669be0": {
      "name": "instructions",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "instructions-d13c7f6407d0": {
      "name": "instructions",
      "type": "string | undefined",
      "optional": true,
      "description": "System instructions for the model.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7713,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7713"
      }
    },
    "onInputAvailable-73376ae3e275": {
      "name": "onInputAvailable",
      "type": "((options: { input: Record<string, unknown>; } & ToolExecutionOptions<unknown>) => void | PromiseLike<void>) | undefined",
      "optional": true,
      "description": "Optional function that is called when a tool call can be started,\neven if the execute function is not provided.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2335,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2335"
      }
    },
    "onInputStart-0cc83235457b": {
      "name": "onInputStart",
      "type": "((options: ToolExecutionOptions<unknown>) => void | PromiseLike<void>) | undefined",
      "optional": true,
      "description": "Optional function that is called when the model starts generating the tool input.\nIn non-streaming contexts, it is called immediately before `onInputAvailable`.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2323,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2323"
      }
    },
    "onInputDelta-b52a1d81ddca": {
      "name": "onInputDelta",
      "type": "((options: { inputTextDelta: string; } & ToolExecutionOptions<unknown>) => void | PromiseLike<void>) | undefined",
      "optional": true,
      "description": "Optional function that is called when an argument streaming delta is available.\nOnly called when the tool is used in a streaming context.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2328,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2328"
      }
    },
    "needsApproval-0a76d3695955": {
      "name": "needsApproval",
      "type": "boolean | ToolNeedsApprovalFunction<Record<string, unknown>, unknown> | undefined",
      "optional": true,
      "description": "Whether the tool needs approval before it can be executed.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Tool approval is handled on a `generateText` / `streamText` level now."
        }
      ],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2318,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2318"
      }
    },
    "title-779a38345b92": {
      "name": "title",
      "type": "string | undefined",
      "optional": true,
      "description": "An optional title of the tool.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `providerMetadata` for source-specific tool display metadata."
        }
      ],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2282,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2282"
      }
    },
    "deferLoading-30dfdd18dfbe": {
      "name": "deferLoading",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Defer exposing this tool until it is discovered by `toolSearch`.\nSupports direct calls and local callers that announce tools in conversation\nmessages (code mode with `toolDiscovery: 'conversation'`). Discovered tools\nbecome available on the next model step.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2262,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2262"
      }
    },
    "providerOptions-74f5da45f854": {
      "name": "providerOptions",
      "type": "SharedV4ProviderOptions | undefined",
      "optional": true,
      "description": "Additional provider-specific metadata. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2288,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2288"
      }
    },
    "metadata-3db0d6f11cee": {
      "name": "metadata",
      "type": "JSONObject | undefined",
      "optional": true,
      "description": "Optional metadata about the tool itself (e.g. its source).\n\nUnlike `providerOptions`, this metadata is not sent to the language\nmodel. Instead, it is propagated onto the resulting tool call's\n`toolMetadata` so consumers can read it from tool call / result parts\nand UI message parts. This is useful for sources of dynamic tools (e.g.\nan MCP server) to identify themselves.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2298,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2298"
      }
    },
    "toModelOutput-7bbd313ca4be": {
      "name": "toModelOutput",
      "type": "((options: { toolCallId: string; input: Record<string, unknown>; output: unknown; }) => ToolResultOutput | PromiseLike<ToolResultOutput>) | undefined",
      "optional": true,
      "description": "Optional conversion function that maps the tool result to an output that can be used by the language model.\n\nIf not provided, the tool result will be sent as a JSON object.\n\nThis function is invoked on the server by `convertToModelMessages`, so ensure that you pass the same \"tools\" (ToolSet) to both \"convertToModelMessages\" and \"streamText\" (or other generation APIs).",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2345,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2345"
      }
    },
    "strict-1cb09fa55850": {
      "name": "strict",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Strict mode setting for the tool.\n\nProviders that support strict mode will use this setting to determine\nhow the input should be generated. Strict mode will always produce\nvalid inputs, but it might limit what input schemas are supported.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2385,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2385"
      }
    },
    "inputExamples-0c2671661486": {
      "name": "inputExamples",
      "type": "{ input: NoInfer<Record<string, unknown>>; }[] | undefined",
      "optional": true,
      "description": "An optional list of input examples that show the language\nmodel what the input should look like.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2390,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2390"
      }
    },
    "description-e0df7f9e2319": {
      "name": "description",
      "type": "string | ((options: { context: unknown; experimental_sandbox?: SandboxSession; }) => string) | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "inputSchema-47ed76ea66b3": {
      "name": "inputSchema",
      "type": "SchemaType<Record<string, unknown>>",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/config.ts"
      }
    },
    "timeout-5eb88ea34521": {
      "name": "timeout",
      "type": "TimeoutConfiguration<EmptyMap> | undefined",
      "optional": true,
      "description": "Timeout configuration for the request.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 967,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L967"
      }
    },
    "toolChoice-157e0bfca499": {
      "name": "toolChoice",
      "type": "ToolChoice<EmptyMap> | undefined",
      "optional": true,
      "description": "The tool choice strategy. Default: 'auto'.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4205,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4205"
      }
    },
    "telemetry-78d857ea2879": {
      "name": "telemetry",
      "type": "TelemetryOptions<Record<string, unknown>, NoInfer<EmptyMap>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4216,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4216"
      }
    },
    "activeTools-a2a004966161": {
      "name": "activeTools",
      "type": "ActiveTools<NoInfer<EmptyMap>>",
      "optional": true,
      "description": "Limits the tools that are available for the model to call without\nchanging the tool call and result types in the result.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4248,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4248"
      }
    },
    "toolOrder-a7d694b01e43": {
      "name": "toolOrder",
      "type": "ToolOrder<NoInfer<EmptyMap>>",
      "optional": true,
      "description": "Controls the order in which tools are sent to the provider.\n\nThe list can be partial. Tools not listed in `toolOrder` are sent after\nthe listed tools, sorted alphabetically. This can improve provider-side\ncaching by keeping tool definitions in a stable order.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4256,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4256"
      }
    },
    "experimental_toolCallers-315403932a49": {
      "name": "experimental_toolCallers",
      "type": "Experimental_ToolCallers<NoInfer<EmptyMap>> | undefined",
      "optional": true,
      "description": "Configures which caller tools may invoke each tool.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4277,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4277"
      }
    },
    "experimental_steering-589a3c8317fb": {
      "name": "experimental_steering",
      "type": "Steering | undefined",
      "optional": true,
      "description": "A steering object created with `experimental_createSteering()`.\nMessages sent with it are added to the generation at the next step\nboundary.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4238,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4238"
      }
    },
    "prompt-04819735feed": {
      "name": "prompt",
      "type": "string | (Omit<SystemModelMessage, \"content\"> & { content: string; }) | (Omit<UserModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ImagePart)[]; }) | (Omit<AssistantModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ReasoningPart | ReasoningFilePart | ToolResultPart | PromptToolResult | CustomPart | ToolCallPart | ToolApprovalRequest)[]; }) | (Omit<ToolModelMessage, \"content\"> & { content: (ToolResultPart | PromptToolResult | ToolApprovalResponse)[]; }) | readonly PromptMessage[] | (string & Omit<SystemModelMessage, \"content\"> & { content: string; }) | (string & Omit<UserModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ImagePart)[]; }) | (string & Omit<AssistantModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ReasoningPart | ReasoningFilePart | ToolResultPart | PromptToolResult | CustomPart | ToolCallPart | ToolApprovalRequest)[]; }) | (string & Omit<ToolModelMessage, \"content\"> & { content: (ToolResultPart | PromptToolResult | ToolApprovalResponse)[]; }) | (string & readonly PromptMessage[]) | (Omit<SystemModelMessage, \"content\"> & { content: string; } & string) | (Omit<SystemModelMessage, \"content\"> & { content: string; } & readonly PromptMessage[]) | (Omit<UserModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ImagePart)[]; } & string) | (Omit<UserModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ImagePart)[]; } & readonly PromptMessage[]) | (Omit<AssistantModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ReasoningPart | ReasoningFilePart | ToolResultPart | PromptToolResult | CustomPart | ToolCallPart | ToolApprovalRequest)[]; } & string) | (Omit<AssistantModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ReasoningPart | ReasoningFilePart | ToolResultPart | PromptToolResult | CustomPart | ToolCallPart | ToolApprovalRequest)[]; } & readonly PromptMessage[]) | (Omit<ToolModelMessage, \"content\"> & { content: (ToolResultPart | PromptToolResult | ToolApprovalResponse)[]; } & string) | (Omit<ToolModelMessage, \"content\"> & { content: (ToolResultPart | PromptToolResult | ToolApprovalResponse)[]; } & readonly PromptMessage[]) | (readonly PromptMessage[] & string) | (readonly PromptMessage[] & Omit<SystemModelMessage, \"content\"> & { content: string; }) | (readonly PromptMessage[] & Omit<UserModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ImagePart)[]; }) | (readonly PromptMessage[] & Omit<AssistantModelMessage, \"content\"> & { content: string | (TextPart | FilePart | SelectedFilePart | ReasoningPart | ReasoningFilePart | ToolResultPart | PromptToolResult | CustomPart | ToolCallPart | ToolApprovalRequest)[]; }) | (readonly PromptMessage[] & Omit<ToolModelMessage, \"content\"> & { content: (ToolResultPart | PromptToolResult | ToolApprovalResponse)[]; }) | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "messageHistory-28b5863cf918": {
      "name": "messageHistory",
      "type": "readonly PromptMessage[] | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "stopWhen-ff0af44bb75f": {
      "name": "stopWhen",
      "type": "Arrayable<StopCondition<NoInfer<EmptyMap>, Record<string, unknown>>>",
      "optional": true,
      "description": "",
      "tags": []
    },
    "toolApproval-c6b1e240ae25": {
      "name": "toolApproval",
      "type": "ToolApprovalConfiguration<EmptyMap, Record<string, unknown>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "repairToolCall-2a971774557c": {
      "name": "repairToolCall",
      "type": "ToolCallRepairFunction<EmptyMap> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "experimental_refineToolInput-98f7247ec4dd": {
      "name": "experimental_refineToolInput",
      "type": "ToolInputRefinement<NoInfer<EmptyMap>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onStart-64b4743c0ba2": {
      "name": "onStart",
      "type": "GenerateTextOnStartCallback<NoInfer<EmptyMap>, NoInfer<Record<string, unknown>>, NoInfer<Output<string, string, never>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onStepStart-eb7ccd45b965": {
      "name": "onStepStart",
      "type": "GenerateTextOnStepStartCallback<NoInfer<EmptyMap>, NoInfer<Record<string, unknown>>, NoInfer<Output<string, string, never>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onLanguageModelCallEnd-6758c6032d86": {
      "name": "onLanguageModelCallEnd",
      "type": "OnLanguageModelCallEndCallback<NoInfer<EmptyMap>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onToolExecutionStart-582c7170e9f4": {
      "name": "onToolExecutionStart",
      "type": "OnToolExecutionStartCallback<NoInfer<EmptyMap>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onToolExecutionEnd-0e3a45072d00": {
      "name": "onToolExecutionEnd",
      "type": "OnToolExecutionEndCallback<NoInfer<EmptyMap>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onStepEnd-41a36140d3f2": {
      "name": "onStepEnd",
      "type": "GenerateTextOnStepEndCallback<NoInfer<EmptyMap>, NoInfer<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onStepError-bcce88d062ae": {
      "name": "onStepError",
      "type": "GenerateTextOnStepErrorCallback<NoInfer<EmptyMap>, NoInfer<Record<string, unknown>>, NoInfer<Output<string, string, never>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onEnd-457c295e22f5": {
      "name": "onEnd",
      "type": "StreamTextOnEndCallback<NoInfer<EmptyMap>, NoInfer<Record<string, unknown>>, NoInfer<Output<string, string, never>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "experimental_transform-7216d3f250a7": {
      "name": "experimental_transform",
      "type": "Arrayable<StreamTextTransform<EmptyMap>>",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onChunk-776bfe13cff3": {
      "name": "onChunk",
      "type": "StreamTextOnChunkCallback<EmptyMap> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "onAbort-e8b00af800f1": {
      "name": "onAbort",
      "type": "StreamTextOnAbortCallback<NoInfer<EmptyMap>, NoInfer<Record<string, unknown>>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "prepareCall-80fbe84c6775": {
      "name": "prepareCall",
      "type": "PrepareCall<{}, false> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "prepareStep-8ac0218841fa": {
      "name": "prepareStep",
      "type": "PrepareStep<{}, false> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "tools-fdfe05249bc3": {
      "name": "tools",
      "type": "RunTools<{}> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "model-9cc84a88e236": {
      "name": "model",
      "type": "ModelOverride | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/types/agent.ts"
      }
    },
    "options-755f38b50733": {
      "name": "options",
      "type": "unknown",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 357,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L357"
      }
    },
    "prompt-1d5337a74a22": {
      "name": "prompt",
      "type": "string | ModelMessage[] | undefined",
      "optional": true,
      "description": "A prompt. It can be either a text prompt or a list of messages.\n\nYou can either use `prompt` or `messages` but not both.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 364,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L364"
      }
    },
    "messages-8fb94f293be7": {
      "name": "messages",
      "type": "ModelMessage[] | undefined",
      "optional": true,
      "description": "A list of messages.\n\nYou can either use `prompt` or `messages` but not both.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 370,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L370"
      }
    },
    "abortSignal-5b719f0f074b": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 388,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L388"
      }
    },
    "timeout-0439747b4a24": {
      "name": "timeout",
      "type": "TimeoutConfiguration<{}> | undefined",
      "optional": true,
      "description": "Timeout in milliseconds. Can be specified as a number or as an object\nwith total, per-step, first-content, inter-content, and tool timeouts.\nFirst-content and inter-content timeouts are only enforced by streaming\ncalls.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 395,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L395"
      }
    },
    "onStart-d88161f62459": {
      "name": "onStart",
      "type": "GenerateTextOnStartCallback<{}, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when the agent operation begins, before any LLM calls.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 399,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L399"
      }
    },
    "experimental_onStart-847b3f32fe68": {
      "name": "experimental_onStart",
      "type": "GenerateTextOnStartCallback<{}, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when the agent operation begins, before any LLM calls.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 405,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L405"
      }
    },
    "onStepStart-bf2f25fa4d97": {
      "name": "onStepStart",
      "type": "GenerateTextOnStepStartCallback<{}, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when a step (LLM call) begins, before the provider is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 409,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L409"
      }
    },
    "experimental_onStepStart-f389de8839e1": {
      "name": "experimental_onStepStart",
      "type": "GenerateTextOnStepStartCallback<{}, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when a step (LLM call) begins, before the provider is called.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStepStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 415,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L415"
      }
    },
    "onToolExecutionStart-91efcd5bd01f": {
      "name": "onToolExecutionStart",
      "type": "OnToolExecutionStartCallback<{}> | undefined",
      "optional": true,
      "description": "Callback that is called before each tool execution begins.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 419,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L419"
      }
    },
    "experimental_onToolCallStart-a71a158f7dcb": {
      "name": "experimental_onToolCallStart",
      "type": "OnToolExecutionStartCallback<{}> | undefined",
      "optional": true,
      "description": "Callback that is called before each tool execution begins.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onToolExecutionStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 425,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L425"
      }
    },
    "onToolExecutionEnd-b12d70ab7458": {
      "name": "onToolExecutionEnd",
      "type": "OnToolExecutionEndCallback<{}> | undefined",
      "optional": true,
      "description": "Callback that is called after each tool execution completes.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 429,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L429"
      }
    },
    "experimental_onToolCallFinish-3352d22a3e0e": {
      "name": "experimental_onToolCallFinish",
      "type": "OnToolExecutionEndCallback<{}> | undefined",
      "optional": true,
      "description": "Callback that is called after each tool execution completes.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onToolExecutionEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 435,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L435"
      }
    },
    "onStepEnd-f12cf6f1fae0": {
      "name": "onStepEnd",
      "type": "GenerateTextOnStepEndCallback<{}, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when each step (LLM call) ends, including intermediate steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 439,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L439"
      }
    },
    "onStepFinish-ac9938e9af52": {
      "name": "onStepFinish",
      "type": "GenerateTextOnStepFinishCallback<{}, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when each step (LLM call) ends, including intermediate steps.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStepEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 445,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L445"
      }
    },
    "onEnd-096b73ce3d32": {
      "name": "onEnd",
      "type": "GenerateTextOnEndCallback<{}, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when all steps are finished and the response is complete.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 449,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L449"
      }
    },
    "onFinish-d1328443f52c": {
      "name": "onFinish",
      "type": "GenerateTextOnEndCallback<{}, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when all steps are finished and the response is complete.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 455,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L455"
      }
    },
    "experimental_sandbox-225c80628966": {
      "name": "experimental_sandbox",
      "type": "SandboxSession | undefined",
      "optional": true,
      "description": "The sandbox environment that is passed through to tool execution.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 459,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L459"
      }
    },
    "timeout-2c35e5661da3": {
      "name": "timeout",
      "type": "TimeoutConfiguration<ToolSet> | undefined",
      "optional": true,
      "description": "Timeout in milliseconds. Can be specified as a number or as an object\nwith total, per-step, first-content, inter-content, and tool timeouts.\nFirst-content and inter-content timeouts are only enforced by streaming\ncalls.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 395,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L395"
      }
    },
    "onStart-1ec80b2bf61e": {
      "name": "onStart",
      "type": "GenerateTextOnStartCallback<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when the agent operation begins, before any LLM calls.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 399,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L399"
      }
    },
    "experimental_onStart-64f234afcf17": {
      "name": "experimental_onStart",
      "type": "GenerateTextOnStartCallback<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when the agent operation begins, before any LLM calls.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 405,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L405"
      }
    },
    "onStepStart-03964ede2a1d": {
      "name": "onStepStart",
      "type": "GenerateTextOnStepStartCallback<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when a step (LLM call) begins, before the provider is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 409,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L409"
      }
    },
    "experimental_onStepStart-5e6f4487b880": {
      "name": "experimental_onStepStart",
      "type": "GenerateTextOnStepStartCallback<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when a step (LLM call) begins, before the provider is called.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStepStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 415,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L415"
      }
    },
    "onToolExecutionStart-9d987f27632e": {
      "name": "onToolExecutionStart",
      "type": "OnToolExecutionStartCallback<ToolSet> | undefined",
      "optional": true,
      "description": "Callback that is called before each tool execution begins.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 419,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L419"
      }
    },
    "experimental_onToolCallStart-39c78a574311": {
      "name": "experimental_onToolCallStart",
      "type": "OnToolExecutionStartCallback<ToolSet> | undefined",
      "optional": true,
      "description": "Callback that is called before each tool execution begins.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onToolExecutionStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 425,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L425"
      }
    },
    "onToolExecutionEnd-3cd9c9b03bb0": {
      "name": "onToolExecutionEnd",
      "type": "OnToolExecutionEndCallback<ToolSet> | undefined",
      "optional": true,
      "description": "Callback that is called after each tool execution completes.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 429,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L429"
      }
    },
    "experimental_onToolCallFinish-b977676aeee0": {
      "name": "experimental_onToolCallFinish",
      "type": "OnToolExecutionEndCallback<ToolSet> | undefined",
      "optional": true,
      "description": "Callback that is called after each tool execution completes.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onToolExecutionEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 435,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L435"
      }
    },
    "onStepEnd-45c237cb2c49": {
      "name": "onStepEnd",
      "type": "GenerateTextOnStepEndCallback<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when each step (LLM call) ends, including intermediate steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 439,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L439"
      }
    },
    "onStepFinish-d5f17c3c7fc7": {
      "name": "onStepFinish",
      "type": "GenerateTextOnStepFinishCallback<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when each step (LLM call) ends, including intermediate steps.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStepEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 445,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L445"
      }
    },
    "onEnd-ef74a5656ed4": {
      "name": "onEnd",
      "type": "GenerateTextOnEndCallback<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when all steps are finished and the response is complete.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 449,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L449"
      }
    },
    "onFinish-779d7be49e06": {
      "name": "onFinish",
      "type": "GenerateTextOnEndCallback<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Callback that is called when all steps are finished and the response is complete.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 455,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L455"
      }
    },
    "experimental_transform-04d3903cfba1": {
      "name": "experimental_transform",
      "type": "Arrayable<StreamTextTransform<ToolSet>>",
      "optional": true,
      "description": "Optional stream transformations.\nThey are applied in the order they are provided.\nThe stream transformations must maintain the stream structure for streamText to work correctly.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 470,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L470"
      }
    },
    "abortSignal-bcc57a2cb6ea": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 958,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L958"
      }
    },
    "system-19bd8784db3f": {
      "name": "system",
      "type": "Instructions | undefined",
      "optional": true,
      "description": "Instructions to include in the prompt. Can be used with `prompt` or `messages`.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `instructions` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 992,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L992"
      }
    },
    "prompt-97992f0dd83f": {
      "name": "prompt",
      "type": "string | ModelMessage[] | undefined",
      "optional": true,
      "description": "A prompt. It can be either a text prompt or a list of messages.\n\nYou can either use `prompt` or `messages` but not both.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1008,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1008"
      }
    },
    "messages-2f3d2fb7b96d": {
      "name": "messages",
      "type": "ModelMessage[] | undefined",
      "optional": true,
      "description": "A list of messages.\n\nYou can either use `prompt` or `messages` but not both.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1014,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1014"
      }
    },
    "tools-b1910c91768b": {
      "name": "tools",
      "type": "ToolSet | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4027,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4027"
      }
    },
    "model-19dd05750929": {
      "name": "model",
      "type": "LanguageModel",
      "optional": false,
      "description": "The language model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 601,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L601"
      }
    },
    "toolChoice-9acb16fbdb8c": {
      "name": "toolChoice",
      "type": "ToolChoice<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "The tool choice strategy. Default: 'auto'.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 605,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L605"
      }
    },
    "stopWhen-b47c5dcd59b0": {
      "name": "stopWhen",
      "type": "Arrayable<StopCondition<NoInfer<ToolSet>, Context>>",
      "optional": true,
      "description": "Condition for stopping the generation when there are tool results in the last step.\nWhen the condition is an array, any of the conditions can be met to stop the generation.",
      "tags": [
        {
          "name": "default",
          "text": "isStepCount(1)"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 612,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L612"
      }
    },
    "telemetry-57dac0c7b386": {
      "name": "telemetry",
      "type": "TelemetryOptions<Context, NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 616,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L616"
      }
    },
    "experimental_telemetry-7eb8762e7a64": {
      "name": "experimental_telemetry",
      "type": "TelemetryOptions<Context, NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `telemetry` instead. This alias will be removed in a future major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 622,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L622"
      }
    },
    "providerOptions-28cd7b34df51": {
      "name": "providerOptions",
      "type": "LanguageModelProviderOptionsInput<LanguageModel, LanguageModelProviderOptionsInput<LanguageModel, LanguageModelProviderOptionsInput<LanguageModel, LanguageModelProviderOptionsInput<LanguageModel, LanguageModelProviderOptionsInput<any, any>>>>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 628,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L628"
      }
    },
    "experimental_sandbox-57295f57835e": {
      "name": "experimental_sandbox",
      "type": "SandboxSession | undefined",
      "optional": true,
      "description": "The sandbox environment that is passed through to tool execution.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 632,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L632"
      }
    },
    "experimental_steering-99bceaf4bb46": {
      "name": "experimental_steering",
      "type": "Steering | undefined",
      "optional": true,
      "description": "A steering object created with `experimental_createSteering()`.\nMessages sent with it are added to the generation at the next step\nboundary.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 638,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L638"
      }
    },
    "runtimeContext-92d7f8d5e0e7": {
      "name": "runtimeContext",
      "type": "Context | undefined",
      "optional": true,
      "description": "Runtime context. Treat runtime context as immutable.\nIf you need to mutate runtime context, update it in `prepareStep`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 643,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L643"
      }
    },
    "activeTools-aad61ff7294b": {
      "name": "activeTools",
      "type": "ActiveTools<NoInfer<ToolSet>>",
      "optional": true,
      "description": "Limits the tools that are available for the model to call without\nchanging the tool call and result types in the result.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 648,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L648"
      }
    },
    "toolOrder-81d5110aaa77": {
      "name": "toolOrder",
      "type": "ToolOrder<NoInfer<ToolSet>>",
      "optional": true,
      "description": "Controls the order in which tools are sent to the provider.\n\nThe list can be partial. Tools not listed in `toolOrder` are sent after\nthe listed tools, sorted alphabetically. This can improve provider-side\ncaching by keeping tool definitions in a stable order.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 656,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L656"
      }
    },
    "toolCallConcurrency-646122a7cfd4": {
      "name": "toolCallConcurrency",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of tool calls that may execute concurrently within a step.\n\nSet to `1` to execute tool calls sequentially in the order they were\ngenerated. By default, all tool calls execute concurrently.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 663,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L663"
      }
    },
    "output-5389e3ace85a": {
      "name": "output",
      "type": "Output<any, any, any> | undefined",
      "optional": true,
      "description": "Optional specification for parsing structured outputs from the LLM response.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 667,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L667"
      }
    },
    "toolApproval-508ff65c24ad": {
      "name": "toolApproval",
      "type": "ToolApprovalConfiguration<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Optional tool approval configuration.\n\nThis configuration takes precedence over tool-defined approval settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 673,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L673"
      }
    },
    "experimental_toolCallers-8d63f8e28fbb": {
      "name": "experimental_toolCallers",
      "type": "Experimental_ToolCallers<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Configures which caller tools may invoke each tool.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 677,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L677"
      }
    },
    "experimental_toolApprovalSecret-7778947238ec": {
      "name": "experimental_toolApprovalSecret",
      "type": "string | Uint8Array<ArrayBufferLike> | undefined",
      "optional": true,
      "description": "Secret for HMAC-signing tool approval requests. When set, the server\nsigns approval requests at issuance and verifies the signature when\nthe approval is replayed, preventing client-forged approvals.\nApproval requests for automatically denied tool calls are not signed.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 684,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L684"
      }
    },
    "experimental_download-33b176b2a66e": {
      "name": "experimental_download",
      "type": "DownloadFunction | undefined",
      "optional": true,
      "description": "Custom download function to use for URLs in the prompt and for\ngenerated file URLs returned by the model.\n\nBy default, prompt files are downloaded if the model does not support\nthe URL for the given media type. Generated file URLs are always\ndownloaded; returning `null` for them is an error.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 693,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L693"
      }
    },
    "prepareStep-d2f383447493": {
      "name": "prepareStep",
      "type": "PrepareStepFunction<NoInfer<ToolSet>, Context> | undefined",
      "optional": true,
      "description": "Optional function that you can use to provide different settings for a step.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 697,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L697"
      }
    },
    "repairToolCall-c7da8f2adcdc": {
      "name": "repairToolCall",
      "type": "ToolCallRepairFunction<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "A function that attempts to repair a tool call that failed to parse.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 701,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L701"
      }
    },
    "experimental_repairToolCall-2785752e988a": {
      "name": "experimental_repairToolCall",
      "type": "ToolCallRepairFunction<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "A function that attempts to repair a tool call that failed to parse.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `repairToolCall` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 707,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L707"
      }
    },
    "experimental_refineToolInput-3a90affa3b48": {
      "name": "experimental_refineToolInput",
      "type": "ToolInputRefinement<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Optional mapping of tool names to functions that refine parsed tool inputs.\n\nThe refined input must have the same type shape as the tool input. Refined\ninputs are used for tool execution, outputs, callbacks, and telemetry.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 714,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L714"
      }
    },
    "onStart-d84f0e5834d4": {
      "name": "onStart",
      "type": "GenerateTextOnStartCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the generateText operation begins,\nbefore any LLM calls are made.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 719,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L719"
      }
    },
    "experimental_onStart-1360ad1c853f": {
      "name": "experimental_onStart",
      "type": "GenerateTextOnStartCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the generateText operation begins,\nbefore any LLM calls are made.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 726,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L726"
      }
    },
    "onStepStart-48178024c289": {
      "name": "onStepStart",
      "type": "GenerateTextOnStepStartCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when a step (LLM call) begins,\nbefore the provider is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 731,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L731"
      }
    },
    "experimental_onStepStart-e72c1719749d": {
      "name": "experimental_onStepStart",
      "type": "GenerateTextOnStepStartCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when a step (LLM call) begins,\nbefore the provider is called.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStepStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 738,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L738"
      }
    },
    "onLanguageModelCallStart-afa76988d7cf": {
      "name": "onLanguageModelCallStart",
      "type": "OnLanguageModelCallStartCallback | undefined",
      "optional": true,
      "description": "Callback that is called immediately before the provider model call begins.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 742,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L742"
      }
    },
    "experimental_onLanguageModelCallStart-f9fad2349e66": {
      "name": "experimental_onLanguageModelCallStart",
      "type": "OnLanguageModelCallStartCallback | undefined",
      "optional": true,
      "description": "Callback that is called immediately before the provider model call begins.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onLanguageModelCallStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 748,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L748"
      }
    },
    "onLanguageModelCallEnd-bb67d10eec05": {
      "name": "onLanguageModelCallEnd",
      "type": "OnLanguageModelCallEndCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called after the model response has been normalized and parsed,\nbut before any client-side tool execution begins.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 753,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L753"
      }
    },
    "experimental_onLanguageModelCallEnd-19f30ea44705": {
      "name": "experimental_onLanguageModelCallEnd",
      "type": "OnLanguageModelCallEndCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called after the model response has been normalized and parsed,\nbut before any client-side tool execution begins.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onLanguageModelCallEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 760,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L760"
      }
    },
    "onToolExecutionStart-47f7cf0fd92e": {
      "name": "onToolExecutionStart",
      "type": "OnToolExecutionStartCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called right before a tool's execute function runs.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 764,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L764"
      }
    },
    "experimental_onToolCallStart-e45c79ffd25f": {
      "name": "experimental_onToolCallStart",
      "type": "OnToolExecutionStartCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called right before a tool's execute function runs.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onToolExecutionStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 770,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L770"
      }
    },
    "onToolExecutionEnd-ac0fa98d4954": {
      "name": "onToolExecutionEnd",
      "type": "OnToolExecutionEndCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called right after a tool's execute function completes (or errors).",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 774,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L774"
      }
    },
    "experimental_onToolCallFinish-b078a2254683": {
      "name": "experimental_onToolCallFinish",
      "type": "OnToolExecutionEndCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called right after a tool's execute function completes (or errors).",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onToolExecutionEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 780,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L780"
      }
    },
    "onStepEnd-66916cb0ebbf": {
      "name": "onStepEnd",
      "type": "GenerateTextOnStepEndCallback<NoInfer<ToolSet>, NoInfer<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when each step (LLM call) ends, including intermediate steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 784,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L784"
      }
    },
    "onStepError-41b4eb5b63d9": {
      "name": "onStepError",
      "type": "GenerateTextOnStepErrorCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when a step that started fails before it\nproduces a step result. `onStepEnd` is not called for such a step.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 789,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L789"
      }
    },
    "onWarning-3d94b17604b9": {
      "name": "onWarning",
      "type": "LogWarningsFunction | undefined",
      "optional": true,
      "description": "Callback that receives the warnings of the call, e.g. unsupported\nsettings or deprecated prompt parts. When it is set, the warnings are\nnot sent to the global warning logger (`AI_SDK_LOG_WARNINGS`).",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 795,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L795"
      }
    },
    "onStepFinish-6f2808810daa": {
      "name": "onStepFinish",
      "type": "GenerateTextOnStepFinishCallback<NoInfer<ToolSet>, NoInfer<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when each step (LLM call) ends, including intermediate steps.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStepEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 801,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L801"
      }
    },
    "onEnd-a2296e02e6d1": {
      "name": "onEnd",
      "type": "GenerateTextOnEndCallback<NoInfer<ToolSet>, NoInfer<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when all steps are finished and the response is complete.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 805,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L805"
      }
    },
    "onFinish-f927f6b16b73": {
      "name": "onFinish",
      "type": "GenerateTextOnEndCallback<NoInfer<ToolSet>, NoInfer<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when all steps are finished and the response is complete.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 811,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L811"
      }
    },
    "include-ccaa391ad404": {
      "name": "include",
      "type": "GenerateTextInclude | undefined",
      "optional": true,
      "description": "Settings for controlling what data is included in step results.\nDisabling inclusion can help reduce memory usage when processing\nlarge payloads like images.\n\nBy default, request bodies, request messages, and response bodies are\nexcluded.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 820,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L820"
      }
    },
    "experimental_include-b2c36e346efa": {
      "name": "experimental_include",
      "type": "GenerateTextInclude | undefined",
      "optional": true,
      "description": "Settings for controlling what data is included in step results.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `include` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 826,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L826"
      }
    },
    "_internal-1ec9a655625e": {
      "name": "_internal",
      "type": "{ generateId?: IdGenerator; generateCallId?: IdGenerator; now?: () => number; } | undefined",
      "optional": true,
      "description": "Internal. For test use only. May change without notice.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 830,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L830"
      }
    },
    "stopWhen-6f5c80354455": {
      "name": "stopWhen",
      "type": "Arrayable<StopCondition<NoInfer<ToolSet>, Context>>",
      "optional": true,
      "description": "Condition for stopping the generation when there are tool results in the last step.\nWhen the condition is an array, any of the conditions can be met to stop the generation.",
      "tags": [
        {
          "name": "default",
          "text": "isStepCount(1)"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4212,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4212"
      }
    },
    "telemetry-9c2151423948": {
      "name": "telemetry",
      "type": "TelemetryOptions<Context, NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4216,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4216"
      }
    },
    "experimental_telemetry-703496e83852": {
      "name": "experimental_telemetry",
      "type": "TelemetryOptions<Context, NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `telemetry` instead. This alias will be removed in a future major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4222,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4222"
      }
    },
    "providerOptions-722cb6b58faa": {
      "name": "providerOptions",
      "type": "LanguageModelProviderOptionsInput<LanguageModel, LanguageModelProviderOptionsInput<LanguageModel, LanguageModelProviderOptionsInput<LanguageModel, LanguageModelProviderOptionsInput<LanguageModel, LanguageModelProviderOptionsInput<any, any>>>>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4228,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4228"
      }
    },
    "runtimeContext-8cffdc62f102": {
      "name": "runtimeContext",
      "type": "Context | undefined",
      "optional": true,
      "description": "Runtime context. Treat runtime context as immutable.\nIf you need to mutate runtime context, update it in `prepareStep`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4243,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4243"
      }
    },
    "output-4d3a5ce11548": {
      "name": "output",
      "type": "Output<any, any, any> | undefined",
      "optional": true,
      "description": "Optional specification for parsing structured outputs from the LLM response.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4267,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4267"
      }
    },
    "toolApproval-8d9b312f45cf": {
      "name": "toolApproval",
      "type": "ToolApprovalConfiguration<ToolSet, Context> | undefined",
      "optional": true,
      "description": "Optional tool approval configuration.\n\nThis configuration takes precedence over tool-defined approval settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4273,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4273"
      }
    },
    "prepareStep-56735df9106b": {
      "name": "prepareStep",
      "type": "PrepareStepFunction<NoInfer<ToolSet>, Context> | undefined",
      "optional": true,
      "description": "Optional function that you can use to provide different settings for a step.",
      "tags": [
        {
          "name": "param",
          "text": "options - The options for the step."
        },
        {
          "name": "param",
          "text": "options.steps - The steps that have been executed so far."
        },
        {
          "name": "param",
          "text": "options.stepNumber - The number of the step that is being executed."
        },
        {
          "name": "param",
          "text": "options.model - The model that is being used."
        },
        {
          "name": "returns",
          "text": "An object that contains the settings for the step.\nIf you return undefined (or for undefined settings), the settings from the outer level will be used."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4296,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4296"
      }
    },
    "experimental_repairToolCall-1b536fb26327": {
      "name": "experimental_repairToolCall",
      "type": "ToolCallRepairFunction<ToolSet> | undefined",
      "optional": true,
      "description": "A function that attempts to repair a tool call that failed to parse.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `repairToolCall` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4306,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4306"
      }
    },
    "includeRawChunks-4c4d69d7f1ad": {
      "name": "includeRawChunks",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether to include raw chunks from the provider in the stream.\nWhen enabled, you will receive raw chunks with type 'raw' that contain the unprocessed data from the provider.\nThis allows access to cutting-edge provider features not yet wrapped by the AI SDK.\nDefaults to false.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `include.rawChunks` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4337,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4337"
      }
    },
    "onEnd-2453f4c19392": {
      "name": "onEnd",
      "type": "StreamTextOnEndCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the LLM response and all request tool executions\n(for tools that have an `execute` function) are finished.\n\nThe usage is the combined usage of all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4377,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4377"
      }
    },
    "onFinish-f77ee2ff6140": {
      "name": "onFinish",
      "type": "StreamTextOnEndCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the LLM response and all request tool executions\n(for tools that have an `execute` function) are finished.\n\nThe usage is the combined usage of all steps.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4386,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4386"
      }
    },
    "onAbort-41bffad52b65": {
      "name": "onAbort",
      "type": "StreamTextOnAbortCallback<NoInfer<ToolSet>, NoInfer<Context>> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4387,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4387"
      }
    },
    "onStepEnd-51ecbf7ef365": {
      "name": "onStepEnd",
      "type": "GenerateTextOnStepEndCallback<NoInfer<ToolSet>, NoInfer<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when each step (LLM call) ends, including intermediate steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4391,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4391"
      }
    },
    "onStepError-5e59ac8df9fd": {
      "name": "onStepError",
      "type": "GenerateTextOnStepErrorCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when a step that started fails before it\nproduces a step result. `onStepEnd` is not called for such a step.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4396,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4396"
      }
    },
    "onStepFinish-2a361d7cc682": {
      "name": "onStepFinish",
      "type": "GenerateTextOnStepFinishCallback<NoInfer<ToolSet>, NoInfer<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when each step (LLM call) ends, including intermediate steps.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStepEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4408,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4408"
      }
    },
    "onStart-c612b31ef979": {
      "name": "onStart",
      "type": "GenerateTextOnStartCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the streamText operation begins,\nbefore any LLM calls are made.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4413,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4413"
      }
    },
    "experimental_onStart-4196a276a7ef": {
      "name": "experimental_onStart",
      "type": "GenerateTextOnStartCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when the streamText operation begins,\nbefore any LLM calls are made.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4420,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4420"
      }
    },
    "onStepStart-14968716ae45": {
      "name": "onStepStart",
      "type": "GenerateTextOnStepStartCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when a step (LLM call) begins,\nbefore the provider is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4425,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4425"
      }
    },
    "experimental_onStepStart-9157238719eb": {
      "name": "experimental_onStepStart",
      "type": "GenerateTextOnStepStartCallback<NoInfer<ToolSet>, NoInfer<Context>, NoInfer<Output<any, any, any>>> | undefined",
      "optional": true,
      "description": "Callback that is called when a step (LLM call) begins,\nbefore the provider is called.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStepStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4432,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4432"
      }
    },
    "experimental_onLanguageModelCallStart-62bfce589948": {
      "name": "experimental_onLanguageModelCallStart",
      "type": "OnLanguageModelCallStartCallback | undefined",
      "optional": true,
      "description": "Callback that is called immediately before the provider model call begins.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onLanguageModelCallStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4442,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4442"
      }
    },
    "experimental_onLanguageModelCallEnd-b9e90bac8a6f": {
      "name": "experimental_onLanguageModelCallEnd",
      "type": "OnLanguageModelCallEndCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called after the model response has been normalized and parsed,\nbut before any client-side tool execution begins.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onLanguageModelCallEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4454,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4454"
      }
    },
    "experimental_onToolCallStart-9232a64ddb3f": {
      "name": "experimental_onToolCallStart",
      "type": "OnToolExecutionStartCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called right before a tool's execute function runs.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onToolExecutionStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4464,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4464"
      }
    },
    "experimental_onToolCallFinish-f2de35ab96a9": {
      "name": "experimental_onToolCallFinish",
      "type": "OnToolExecutionEndCallback<NoInfer<ToolSet>> | undefined",
      "optional": true,
      "description": "Callback that is called right after a tool's execute function completes (or errors).",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onToolExecutionEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4474,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4474"
      }
    },
    "experimental_include-bd4d2df9d726": {
      "name": "experimental_include",
      "type": "StreamTextInclude | undefined",
      "optional": true,
      "description": "Settings for controlling what data is included in step results.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `include` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4488,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4488"
      }
    },
    "_internal-ca4a19e9e000": {
      "name": "_internal",
      "type": "{ now?: () => number; generateId?: IdGenerator; generateCallId?: IdGenerator; retention?: StreamTextRetention; } | undefined",
      "optional": true,
      "description": "Internal. For test use only. May change without notice.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4492,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4492"
      }
    },
    "replayAsyncIterables-1922b83c46d7": {
      "name": "replayAsyncIterables",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Set false to disable automatic async loop replay. Sequential loops close on early exit. Default: true.",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 111,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L111"
      }
    },
    "autoescape-0fd82da2d919": {
      "name": "autoescape",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 112,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L112"
      }
    },
    "throwOnUndefined-fa7eeddad50a": {
      "name": "throwOnUndefined",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 113,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L113"
      }
    },
    "trimBlocks-a103e1e5c1c7": {
      "name": "trimBlocks",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 114,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L114"
      }
    },
    "lstripBlocks-360a57b29864": {
      "name": "lstripBlocks",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 115,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L115"
      }
    },
    "watch-6c8d7c97cb8b": {
      "name": "watch",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 116,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L116"
      }
    },
    "noCache-c16665203f1a": {
      "name": "noCache",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 117,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L117"
      }
    },
    "dev-c66bed597c2b": {
      "name": "dev",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 118,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L118"
      }
    },
    "web-026db73498ee": {
      "name": "web",
      "type": "{ useCache?: boolean | undefined; async?: boolean | undefined; } | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 119,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L119"
      }
    },
    "express-6645ad524cc8": {
      "name": "express",
      "type": "object | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 125,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L125"
      }
    },
    "tags-b567e55e7b4a": {
      "name": "tags",
      "type": "{ blockStart?: string | undefined; blockEnd?: string | undefined; variableStart?: string | undefined; variableEnd?: string | undefined; commentStart?: string | undefined; commentEnd?: string | undefined; } | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 126,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L126"
      }
    },
    "abortSignal-663556ebd2dd": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "An optional abort signal that indicates that the overall operation should be aborted.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2175,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2175"
      }
    },
    "experimental_sandbox-645b9e18d145": {
      "name": "experimental_sandbox",
      "type": "SandboxSession | undefined",
      "optional": true,
      "description": "The sandbox environment that the tool is operating in.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2191,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2191"
      }
    },
    "toolCallId-7ddd1950f956": {
      "name": "toolCallId",
      "type": "string | undefined",
      "optional": true,
      "description": "The ID of the tool call. You can use it e.g. when sending tool-call related information with stream data.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2166,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2166"
      }
    },
    "messages-b0cbbea1300a": {
      "name": "messages",
      "type": "ModelMessage[] | undefined",
      "optional": true,
      "description": "Messages that were sent to the language model to initiate the response that contained the tool call.\nThe messages **do not** include the system prompt nor the assistant response that contained the tool call.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 2171,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L2171"
      }
    },
    "array-1fb9157c76ad": {
      "name": "array",
      "type": "{ <ELEMENT>(options: ArrayOptions<FlexibleSchema<ELEMENT>>): Output<Array<ELEMENT>, Array<ELEMENT>, ELEMENT>; <OUTPUT = never, SCHEMA = FlexibleSchema<OUTPUT>>(options: ArrayOptions<ValidatedSchema<SCHEMA>>): Output<Array<ResolveOutput<OUTPUT, SCHEMA>>, Array<ResolveOutput<OUTPUT, SCHEMA>>, ResolveOutput<OUTPUT, SCHEMA>>; }",
      "optional": false,
      "description": "Output specification for array generation.\nWhen the model generates a text response, it will return an array of elements.",
      "tags": [
        {
          "name": "param",
          "text": "element - The schema of the array elements to generate."
        },
        {
          "name": "param",
          "text": "minItems - Optional minimum number of elements to generate."
        },
        {
          "name": "param",
          "text": "maxItems - Optional maximum number of elements to generate."
        },
        {
          "name": "param",
          "text": "name - Optional name of the output that should be generated. Used by some providers for additional LLM guidance, e.g. via tool or schema name."
        },
        {
          "name": "param",
          "text": "description - Optional description of the output that should be generated. Used by some providers for additional LLM guidance, e.g. via tool or schema description."
        },
        {
          "name": "returns",
          "text": "An output specification for generating an array of elements."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4612,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4612"
      }
    },
    "choice-01ba6e652050": {
      "name": "choice",
      "type": "<CHOICE extends string>({ options: choiceOptions, name, description }: { options: Array<CHOICE>; name?: string; description?: string; }) => Output<CHOICE, CHOICE, never>",
      "optional": false,
      "description": "Output specification for choice generation.\nWhen the model generates a text response, it will return one of the choice options.",
      "tags": [
        {
          "name": "param",
          "text": "options - The available choices."
        },
        {
          "name": "param",
          "text": "name - Optional name of the output that should be generated. Used by some providers for additional LLM guidance, e.g. via tool or schema name."
        },
        {
          "name": "param",
          "text": "description - Optional description of the output that should be generated. Used by some providers for additional LLM guidance, e.g. via tool or schema description."
        },
        {
          "name": "returns",
          "text": "An output specification for generating a choice."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4624,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4624"
      }
    },
    "json-b4801c0b556f": {
      "name": "json",
      "type": "({ name, description }?: { name?: string; description?: string; }) => Output<JSONValue, JSONValue, never>",
      "optional": false,
      "description": "Output specification for unstructured JSON generation.\nWhen the model generates a text response, it will return a JSON object.",
      "tags": [
        {
          "name": "param",
          "text": "name - Optional name of the output that should be generated. Used by some providers for additional LLM guidance, e.g. via tool or schema name."
        },
        {
          "name": "param",
          "text": "description - Optional description of the output that should be generated. Used by some providers for additional LLM guidance, e.g. via tool or schema description."
        },
        {
          "name": "returns",
          "text": "An output specification for generating JSON."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4646,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4646"
      }
    },
    "object-11130156cf72": {
      "name": "object",
      "type": "{ <OBJECT>(options: ObjectOptions<FlexibleSchema<OBJECT>>): Output<OBJECT, DeepPartial<OBJECT>, never>; <OUTPUT = never, SCHEMA = FlexibleSchema<OUTPUT>>(options: ObjectOptions<ValidatedSchema<SCHEMA>>): Output<ResolveOutput<OUTPUT, SCHEMA>, DeepPartial<ResolveOutput<OUTPUT, SCHEMA>>, never>; }",
      "optional": false,
      "description": "Output specification for typed object generation using schemas.\nWhen the model generates a text response, it will return an object that matches the schema.",
      "tags": [
        {
          "name": "param",
          "text": "schema - The schema of the object to generate."
        },
        {
          "name": "param",
          "text": "name - Optional name of the output that should be generated. Used by some providers for additional LLM guidance, e.g. via tool or schema name."
        },
        {
          "name": "param",
          "text": "description - Optional description of the output that should be generated. Used by some providers for additional LLM guidance, e.g. via tool or schema description."
        },
        {
          "name": "returns",
          "text": "An output specification for generating objects with the specified schema."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4574,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4574"
      }
    },
    "text-326c7f565442": {
      "name": "text",
      "type": "() => Output<string, string, never>",
      "optional": false,
      "description": "Output specification for text generation.\nThis is the default output mode that generates plain text.",
      "tags": [
        {
          "name": "returns",
          "text": "An output specification for generating text."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4545,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4545"
      }
    },
    "tools-939dba1dfc13": {
      "name": "tools",
      "type": "RealtimeModelV4ToolDefinition[] | undefined",
      "optional": true,
      "description": "Tool definitions available to the model in this session.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7803,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7803"
      }
    },
    "sessionId-856ec667107b": {
      "name": "sessionId",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 8347,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L8347"
      }
    },
    "sdp-055221d91233": {
      "name": "sdp",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 8348,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L8348"
      }
    },
    "content-bee6026ca2bb": {
      "name": "content",
      "type": "ContentPart<ToolSet>[]",
      "optional": false,
      "description": "The content that was generated in all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 224,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L224"
      }
    },
    "text-e72c87e902fd": {
      "name": "text",
      "type": "string",
      "optional": false,
      "description": "The concatenation of all text parts generated in the final step.\nIt is an empty string if the final step contains no text parts.\nInspect `finalStep.content` to distinguish that case.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 230,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L230"
      }
    },
    "reasoning-62d2f766c1e3": {
      "name": "reasoning",
      "type": "(ReasoningOutput | ReasoningFileOutput)[]",
      "optional": false,
      "description": "The full reasoning that the model has generated in the last step.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.reasoning` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 236,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L236"
      }
    },
    "reasoningText-9ad06c519e47": {
      "name": "reasoningText",
      "type": "string | undefined",
      "optional": false,
      "description": "The reasoning text that the model has generated in the last step. Can be undefined if the model\nhas only generated text.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.reasoningText` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 243,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L243"
      }
    },
    "files-4ae93277af16": {
      "name": "files",
      "type": "GeneratedFile[]",
      "optional": false,
      "description": "The files that were generated in all steps.\nEmpty array if no files were generated.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 248,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L248"
      }
    },
    "sources-9ea8b72aeec2": {
      "name": "sources",
      "type": "LanguageModelV4Source[]",
      "optional": false,
      "description": "Sources that have been used as references in all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 252,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L252"
      }
    },
    "toolCalls-7cad9c27fe09": {
      "name": "toolCalls",
      "type": "TypedToolCall<ToolSet>[]",
      "optional": false,
      "description": "The tool calls that were made in all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 256,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L256"
      }
    },
    "staticToolCalls-c1576bf13ad6": {
      "name": "staticToolCalls",
      "type": "(BaseToolCall & { toolName: string; input: any; dynamic?: false | undefined; invalid?: false | undefined; error?: never; title?: string; })[]",
      "optional": false,
      "description": "The static tool calls that were made in all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 260,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L260"
      }
    },
    "dynamicToolCalls-a73a35bb7205": {
      "name": "dynamicToolCalls",
      "type": "DynamicToolCall[]",
      "optional": false,
      "description": "The dynamic tool calls that were made in all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 264,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L264"
      }
    },
    "toolResults-bced448cda0c": {
      "name": "toolResults",
      "type": "TypedToolResult<ToolSet>[]",
      "optional": false,
      "description": "The results of the tool calls from all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 268,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L268"
      }
    },
    "staticToolResults-9134380cf0e4": {
      "name": "staticToolResults",
      "type": "{ type: \"tool-result\"; toolCallId: string; toolName: string; input: any; output: any; providerExecuted?: boolean; providerMetadata?: ProviderMetadata; toolMetadata?: JSONObject; dynamic?: false | undefined; preliminary?: boolean; title?: string; }[]",
      "optional": false,
      "description": "The static tool results that were made in all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 272,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L272"
      }
    },
    "dynamicToolResults-1fd1b925da42": {
      "name": "dynamicToolResults",
      "type": "DynamicToolResult[]",
      "optional": false,
      "description": "The dynamic tool results that were made in all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 276,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L276"
      }
    },
    "finishReason-01a528005db8": {
      "name": "finishReason",
      "type": "FinishReason",
      "optional": false,
      "description": "The unified reason why the generation finished.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 280,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L280"
      }
    },
    "rawFinishReason-556371466a00": {
      "name": "rawFinishReason",
      "type": "string | undefined",
      "optional": false,
      "description": "The raw reason why the generation finished (from the provider).",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 284,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L284"
      }
    },
    "stoppedBy-5160610ab219": {
      "name": "stoppedBy",
      "type": "StoppedBy | undefined",
      "optional": true,
      "description": "Why the generation stopped its tool loop. Unlike `finishReason`, which\ndescribes the last model call, it tells whether the model, a stop\ncondition, a tool without an `execute` function, or a tool approval ended\nthe loop. `generateText` and `ToolLoopAgent` always set it.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 291,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L291"
      }
    },
    "usage-14356cb690d4": {
      "name": "usage",
      "type": "LanguageModelUsage",
      "optional": false,
      "description": "The total token usage of all steps.\nWhen there are multiple steps, the usage is the sum of all step usages.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 296,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L296"
      }
    },
    "totalUsage-17454f6021cd": {
      "name": "totalUsage",
      "type": "LanguageModelUsage",
      "optional": false,
      "description": "The total token usage of all steps.\nWhen there are multiple steps, the usage is the sum of all step usages.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `usage` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 303,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L303"
      }
    },
    "warnings-8c84ea03342c": {
      "name": "warnings",
      "type": "SharedV4Warning[] | undefined",
      "optional": false,
      "description": "Warnings from the model provider (e.g. unsupported settings) in all steps.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 307,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L307"
      }
    },
    "request-c4d78b84d7ca": {
      "name": "request",
      "type": "LanguageModelRequestMetadata",
      "optional": false,
      "description": "Additional request information from the last step.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.request` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 313,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L313"
      }
    },
    "response-c059cf3bb6fb": {
      "name": "response",
      "type": "LanguageModelResponseMetadata",
      "optional": false,
      "description": "Additional response information from the last step.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.response` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 319,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L319"
      }
    },
    "responseMessages-fbb4e32b458f": {
      "name": "responseMessages",
      "type": "ResponseMessage[]",
      "optional": false,
      "description": "The accumulated response messages of all steps that were generated during the call.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 323,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L323"
      }
    },
    "providerMetadata-a54fc7a635e5": {
      "name": "providerMetadata",
      "type": "SharedV4ProviderMetadata | undefined",
      "optional": false,
      "description": "Additional provider-specific metadata from the final step. They are passed\nthrough from the provider to the AI SDK and enable provider-specific\nresults that can be fully encapsulated in the provider.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.providerMetadata` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 331,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L331"
      }
    },
    "steps-0065c41b03a9": {
      "name": "steps",
      "type": "StepResult<ToolSet, Context>[]",
      "optional": false,
      "description": "Details for all steps.\nYou can use this to get information about intermediate steps,\nsuch as the tool calls or the response headers.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 337,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L337"
      }
    },
    "finalStep-50ef7c364a28": {
      "name": "finalStep",
      "type": "StepResult<ToolSet, Context>",
      "optional": false,
      "description": "The final step. This is a shortcut for `steps.at(-1)`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 341,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L341"
      }
    },
    "output-bbf113d44412": {
      "name": "output",
      "type": "any",
      "optional": false,
      "description": "The generated output according to the `output` specification.",
      "tags": [
        {
          "name": "throws",
          "text": "{NoOutputGeneratedError} When no output is available, for example\nwhen the final step finishes with a `tool-calls` reason, or when it\ncontains no text and does not finish with a `stop` reason."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 349,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L349"
      }
    },
    "content-a0e60aeb5d61": {
      "name": "content",
      "type": "PromiseLike<ContentPart<ToolSet>[]>",
      "optional": false,
      "description": "The content that was generated in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3160,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3160"
      }
    },
    "text-de58679eaff0": {
      "name": "text",
      "type": "PromiseLike<string>",
      "optional": false,
      "description": "The full text that has been generated by the final step.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3166,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3166"
      }
    },
    "reasoning-30093162de72": {
      "name": "reasoning",
      "type": "PromiseLike<(ReasoningOutput | ReasoningFileOutput)[]>",
      "optional": false,
      "description": "The full reasoning that the model has generated.\n\nAutomatically consumes the stream.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.reasoning` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3174,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3174"
      }
    },
    "reasoningText-42bcdeacf847": {
      "name": "reasoningText",
      "type": "PromiseLike<string | undefined>",
      "optional": false,
      "description": "The reasoning that has been generated by the last step.\n\nAutomatically consumes the stream.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.reasoningText` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3182,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3182"
      }
    },
    "files-2ec5691d23df": {
      "name": "files",
      "type": "PromiseLike<GeneratedFile[]>",
      "optional": false,
      "description": "Files that have been generated by the model in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3188,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3188"
      }
    },
    "sources-c943af4c6dcf": {
      "name": "sources",
      "type": "PromiseLike<LanguageModelV4Source[]>",
      "optional": false,
      "description": "Sources that have been used as references in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3194,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3194"
      }
    },
    "toolCalls-a90c78fcd968": {
      "name": "toolCalls",
      "type": "PromiseLike<TypedToolCall<ToolSet>[]>",
      "optional": false,
      "description": "The tool calls that have been executed in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3200,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3200"
      }
    },
    "staticToolCalls-db3e2257a8ba": {
      "name": "staticToolCalls",
      "type": "PromiseLike<(BaseToolCall & { toolName: string; input: any; dynamic?: false | undefined; invalid?: false | undefined; error?: never; title?: string; })[]>",
      "optional": false,
      "description": "The static tool calls that have been executed in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3206,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3206"
      }
    },
    "dynamicToolCalls-2cfc03215529": {
      "name": "dynamicToolCalls",
      "type": "PromiseLike<DynamicToolCall[]>",
      "optional": false,
      "description": "The dynamic tool calls that have been executed in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3212,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3212"
      }
    },
    "staticToolResults-98bc6c913f51": {
      "name": "staticToolResults",
      "type": "PromiseLike<{ type: \"tool-result\"; toolCallId: string; toolName: string; input: any; output: any; providerExecuted?: boolean; providerMetadata?: ProviderMetadata; toolMetadata?: JSONObject; dynamic?: false | undefined; preliminary?: boolean; title?: string; }[]>",
      "optional": false,
      "description": "The static tool results that have been generated in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3218,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3218"
      }
    },
    "dynamicToolResults-84f0dc2c785c": {
      "name": "dynamicToolResults",
      "type": "PromiseLike<DynamicToolResult[]>",
      "optional": false,
      "description": "The dynamic tool results that have been generated in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3224,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3224"
      }
    },
    "toolResults-96d05a0ce078": {
      "name": "toolResults",
      "type": "PromiseLike<TypedToolResult<ToolSet>[]>",
      "optional": false,
      "description": "The tool results that have been generated in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3230,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3230"
      }
    },
    "finishReason-f29b2a91811e": {
      "name": "finishReason",
      "type": "PromiseLike<FinishReason>",
      "optional": false,
      "description": "The unified finish reason why the generation finished. Taken from the last step.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3236,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3236"
      }
    },
    "rawFinishReason-00e90d3474a0": {
      "name": "rawFinishReason",
      "type": "PromiseLike<string | undefined>",
      "optional": false,
      "description": "The raw reason why the generation finished (from the provider). Taken from the last step.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3242,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3242"
      }
    },
    "stoppedBy-ab661b18f24a": {
      "name": "stoppedBy",
      "type": "PromiseLike<StoppedBy | undefined> | undefined",
      "optional": true,
      "description": "Why the generation stopped its tool loop. Unlike `finishReason`, which\ndescribes the last model call, it tells whether the model, a stop\ncondition, a tool without an `execute` function, or a tool approval ended\nthe loop. `streamText` and `ToolLoopAgent` always set it. Like\n`finishReason`, it rejects when the stream is aborted.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3252,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3252"
      }
    },
    "usage-6597b31d7f6b": {
      "name": "usage",
      "type": "PromiseLike<LanguageModelUsage>",
      "optional": false,
      "description": "The total token usage of the generated response.\nWhen there are multiple steps, the usage is the sum of all step usages.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3259,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3259"
      }
    },
    "totalUsage-8d1762ac921f": {
      "name": "totalUsage",
      "type": "PromiseLike<LanguageModelUsage>",
      "optional": false,
      "description": "The total token usage of the generated response.\nWhen there are multiple steps, the usage is the sum of all step usages.\n\nAutomatically consumes the stream.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `usage` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3268,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3268"
      }
    },
    "warnings-696a6d449284": {
      "name": "warnings",
      "type": "PromiseLike<SharedV4Warning[] | undefined>",
      "optional": false,
      "description": "Warnings from the model provider (e.g. unsupported settings) in all steps.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3274,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3274"
      }
    },
    "steps-43f414b95b4a": {
      "name": "steps",
      "type": "PromiseLike<StepResult<ToolSet, Context>[]>",
      "optional": false,
      "description": "Details for all steps.\nYou can use this to get information about intermediate steps,\nsuch as the tool calls or the response headers.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3282,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3282"
      }
    },
    "finalStep-8fb4104a437d": {
      "name": "finalStep",
      "type": "PromiseLike<StepResult<ToolSet, Context>>",
      "optional": false,
      "description": "The final step. This is a shortcut for `steps.at(-1)`.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3288,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3288"
      }
    },
    "request-003d3ab67e05": {
      "name": "request",
      "type": "PromiseLike<LanguageModelRequestMetadata>",
      "optional": false,
      "description": "Additional request information from the last step.\n\nAutomatically consumes the stream.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.request` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3296,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3296"
      }
    },
    "response-e64021fba9a6": {
      "name": "response",
      "type": "PromiseLike<LanguageModelResponseMetadata>",
      "optional": false,
      "description": "Additional response information from the last step.\n\nAutomatically consumes the stream.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.response` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3304,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3304"
      }
    },
    "responseMessages-41b5fb74af07": {
      "name": "responseMessages",
      "type": "PromiseLike<ResponseMessage[]>",
      "optional": false,
      "description": "The accumulated response messages of all steps that were generated during the call.\n\nAutomatically consumes the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3310,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3310"
      }
    },
    "providerMetadata-7b20320224b9": {
      "name": "providerMetadata",
      "type": "PromiseLike<SharedV4ProviderMetadata | undefined>",
      "optional": false,
      "description": "Additional provider-specific metadata from the last step.\nMetadata is passed through from the provider to the AI SDK and\nenables provider-specific results that can be fully encapsulated in the provider.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `finalStep.providerMetadata` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3318,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3318"
      }
    },
    "textStream-921d7095c766": {
      "name": "textStream",
      "type": "AsyncIterableStream<string>",
      "optional": false,
      "description": "A text stream that returns only the generated text deltas. You can use it\nas either an AsyncIterable or a ReadableStream. Error parts are not\nsurfaced in this stream. Use the `onError` callback or `stream` to observe\nthem.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3325,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3325"
      }
    },
    "stream-788b319c72bc": {
      "name": "stream",
      "type": "AsyncIterableStream<TextStreamPart<ToolSet>>",
      "optional": false,
      "description": "A stream with all events, including text deltas, tool calls, tool results, and\nerrors.\nYou can use it as either an AsyncIterable or a ReadableStream.\nOnly errors that stop the stream, such as network errors, are thrown.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3332,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3332"
      }
    },
    "fullStream-e2768af1e34d": {
      "name": "fullStream",
      "type": "AsyncIterableStream<TextStreamPart<ToolSet>>",
      "optional": false,
      "description": "A stream with all events, including text deltas, tool calls, tool results, and\nerrors.\nYou can use it as either an AsyncIterable or a ReadableStream.\nOnly errors that stop the stream, such as network errors, are thrown.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `stream` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3341,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3341"
      }
    },
    "experimental_partialOutputStream-4c020c31511e": {
      "name": "experimental_partialOutputStream",
      "type": "AsyncIterableStream<any>",
      "optional": false,
      "description": "A stream of partial outputs. It uses the `output` specification.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `partialOutputStream` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3347,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3347"
      }
    },
    "partialOutputStream-35deb0fb840b": {
      "name": "partialOutputStream",
      "type": "AsyncIterableStream<any>",
      "optional": false,
      "description": "A stream of partial parsed outputs. It uses the `output` specification.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3351,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3351"
      }
    },
    "elementStream-73886fdb612e": {
      "name": "elementStream",
      "type": "AsyncIterableStream<any>",
      "optional": false,
      "description": "A stream of individual array elements as they complete.\nOnly available when using `output: Output.array()`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3356,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3356"
      }
    },
    "output-4c5aa717ec6a": {
      "name": "output",
      "type": "PromiseLike<any>",
      "optional": false,
      "description": "The complete parsed output. It uses the `output` specification.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3360,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3360"
      }
    },
    "consumeStream-ab9a54556f8b": {
      "name": "consumeStream",
      "type": "(options?: ConsumeStreamOptions) => PromiseLike<void>",
      "optional": false,
      "description": "Consumes the stream without processing the parts.\nThis is useful to force the stream to finish.\nIt effectively removes the backpressure and allows the stream to finish,\ntriggering the `onEnd` callback and the promise resolution.\n\nIf an error occurs, it is passed to the optional `onError` callback.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3369,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3369"
      }
    },
    "toUIMessageStream-ce3452e94721": {
      "name": "toUIMessageStream",
      "type": "<UI_MESSAGE extends UIMessage>(options?: UIMessageStreamOptions<UI_MESSAGE>) => AsyncIterableStream<InferUIMessageChunk<UI_MESSAGE>>",
      "optional": false,
      "description": "Converts the result to a UI message stream.",
      "tags": [
        {
          "name": "returns",
          "text": "A UI message stream."
        },
        {
          "name": "deprecated",
          "text": "Use the standalone `toUIMessageStream` helper from\n`'ai'` with `result.stream` instead. This method will be removed\nin the next major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3379,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3379"
      }
    },
    "pipeUIMessageStreamToResponse-b84b9775348d": {
      "name": "pipeUIMessageStreamToResponse",
      "type": "<UI_MESSAGE extends UIMessage>(response: ServerResponse, options?: UIMessageStreamResponseInit & UIMessageStreamOptions<UI_MESSAGE>) => Promise<void>",
      "optional": false,
      "description": "Writes UI message stream output to a Node.js response-like object.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use the standalone `toUIMessageStream` and\n`pipeUIMessageStreamToResponse` helpers from `'ai'` with `result.stream`\ninstead. This method will be removed in the next major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3387,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3387"
      }
    },
    "pipeTextStreamToResponse-597ecc65a63d": {
      "name": "pipeTextStreamToResponse",
      "type": "(response: ServerResponse, init?: ResponseInit) => Promise<void>",
      "optional": false,
      "description": "Writes text delta output to a Node.js response-like object.\nIt sets a `Content-Type` header to `text/plain; charset=utf-8` and\nwrites each text delta as a separate chunk.",
      "tags": [
        {
          "name": "param",
          "text": "response A Node.js response-like object (ServerResponse)."
        },
        {
          "name": "param",
          "text": "init Optional headers, status code, and status text."
        },
        {
          "name": "deprecated",
          "text": "Use the standalone `toTextStream` and\n`pipeTextStreamToResponse` helpers from `'ai'` with `result.stream`\ninstead. This method will be removed in the next major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3400,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3400"
      }
    },
    "toUIMessageStreamResponse-ffb5355131fb": {
      "name": "toUIMessageStreamResponse",
      "type": "<UI_MESSAGE extends UIMessage>(options?: UIMessageStreamResponseInit & UIMessageStreamOptions<UI_MESSAGE>) => Response",
      "optional": false,
      "description": "Converts the result to a streamed response object with a stream data part stream.",
      "tags": [
        {
          "name": "returns",
          "text": "A response object."
        },
        {
          "name": "deprecated",
          "text": "Use the standalone `toUIMessageStream` and\n`createUIMessageStreamResponse` helpers from `'ai'` with `result.stream`\ninstead. This method will be removed in the next major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3410,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3410"
      }
    },
    "toTextStreamResponse-b91e8a2063f1": {
      "name": "toTextStreamResponse",
      "type": "(init?: ResponseInit) => Response",
      "optional": false,
      "description": "Creates a simple text stream response.\nEach text delta is encoded as UTF-8 and sent as a separate chunk.\nNon-text-delta events are ignored.",
      "tags": [
        {
          "name": "param",
          "text": "init Optional headers, status code, and status text."
        },
        {
          "name": "deprecated",
          "text": "Use the standalone `toTextStream` and `createTextStreamResponse`\nhelpers from `'ai'` with `result.stream` instead. This method will be\nremoved in the next major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 3421,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L3421"
      }
    },
    "answers-88a12a881c6d": {
      "name": "answers",
      "type": "{ [x: string]: { type: \"score\"; score: number; probabilities?: Record<string, number>; } | { type: \"box\"; box: { top: number; bottom: number; left: number; right: number; }; } | { type: \"boolean\"; probability: number; } | { type: \"choice\"; choice: string; probabilities?: Record<string, number> | undefined; }; }",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 597,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L597"
      }
    },
    "usage-3a61d616fab6": {
      "name": "usage",
      "type": "{ inputTokens: number | undefined; outputTokens: number | undefined; totalTokens: number | undefined; }",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 598,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L598"
      }
    },
    "warnings-4e52170abe9c": {
      "name": "warnings",
      "type": "SharedV4Warning[]",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 603,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L603"
      }
    },
    "rounding-4f54cb481389": {
      "name": "rounding",
      "type": "{ probabilityDecimals?: number; scoreDecimals?: number; } | undefined",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 604,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L604"
      }
    },
    "providerMetadata-72b03eafb75a": {
      "name": "providerMetadata",
      "type": "SharedV4ProviderMetadata | undefined",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 605,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L605"
      }
    },
    "response-129520c6a6d4": {
      "name": "response",
      "type": "{ id?: string; timestamp?: Date; modelId?: string; headers?: SharedV4Headers; body?: unknown; } & { timestamp: Date; modelId: string; }",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 606,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L606"
      }
    },
    "state-d92fc1fce1cf": {
      "name": "state",
      "type": "DecisionState",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2505,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2505"
      }
    },
    "providerOptions-7b3cd8d853e8": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<DecisionModel, ModelProviderOptionsInput<DecisionModel, ModelProviderOptionsInput<DecisionModel, ModelProviderOptionsInput<any, any>>>> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2520,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2520"
      }
    },
    "telemetry-4421bb61e27b": {
      "name": "telemetry",
      "type": "TelemetryOptions<Context> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2522,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2522"
      }
    },
    "runtimeContext-57431282e77e": {
      "name": "runtimeContext",
      "type": "Context | undefined",
      "optional": true,
      "description": "User-defined runtime context. Treat runtime context as immutable.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2524,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2524"
      }
    },
    "onStart-9efbfe032b61": {
      "name": "onStart",
      "type": "Callback<DecideStartEvent<Context>> | undefined",
      "optional": true,
      "description": "Called when the decide operation begins.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2526,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2526"
      }
    },
    "onEnd-08d7e3916cd3": {
      "name": "onEnd",
      "type": "Callback<DecideEndEvent<Context>> | undefined",
      "optional": true,
      "description": "Called when the decide operation completes.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2528,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2528"
      }
    },
    "_internal-a76461a09328": {
      "name": "_internal",
      "type": "{ generateCallId?: () => string; } | undefined",
      "optional": true,
      "description": "Internal. For test use only. May change without notice.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2530,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2530"
      }
    },
    "value-0952f7df62c1": {
      "name": "value",
      "type": "string",
      "optional": false,
      "description": "The value that was embedded.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1811,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1811"
      }
    },
    "embedding-c75330877b28": {
      "name": "embedding",
      "type": "EmbeddingModelV4Embedding",
      "optional": false,
      "description": "The embedding of the value.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1815,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1815"
      }
    },
    "usage-5be1aed82863": {
      "name": "usage",
      "type": "EmbeddingModelUsage",
      "optional": false,
      "description": "The embedding token usage.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1819,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1819"
      }
    },
    "warnings-a72a11403f55": {
      "name": "warnings",
      "type": "SharedV4Warning[]",
      "optional": false,
      "description": "Warnings for the call, e.g. unsupported settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1823,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1823"
      }
    },
    "providerMetadata-b91cedab2797": {
      "name": "providerMetadata",
      "type": "SharedV4ProviderMetadata | undefined",
      "optional": true,
      "description": "Optional provider-specific metadata.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1827,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1827"
      }
    },
    "response-489c8e845a70": {
      "name": "response",
      "type": "{ headers?: Record<string, string>; body?: unknown; } | undefined",
      "optional": true,
      "description": "Optional response data.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1831,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1831"
      }
    },
    "model-6f5bf7758116": {
      "name": "model",
      "type": "EmbeddingModel",
      "optional": false,
      "description": "The embedding model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1867,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1867"
      }
    },
    "value-59bad6d69c7d": {
      "name": "value",
      "type": "string",
      "optional": false,
      "description": "The value that should be embedded.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1871,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1871"
      }
    },
    "dimensions-9850ff05315e": {
      "name": "dimensions",
      "type": "number | undefined",
      "optional": true,
      "description": "The requested number of dimensions for the output embeddings.\nMust be a positive integer. Support and allowed values depend on the model\nand provider implementation.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1877,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1877"
      }
    },
    "maxRetries-1108b3657991": {
      "name": "maxRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of retries per embedding model call. Set to 0 to disable retries.",
      "tags": [
        {
          "name": "default",
          "text": "2"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1883,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1883"
      }
    },
    "abortSignal-4029748bdbfd": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1887,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1887"
      }
    },
    "headers-960394a8a709": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request.\nOnly applicable for HTTP-based providers.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1892,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1892"
      }
    },
    "providerOptions-cd22e84838de": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<EmbeddingModel, ModelProviderOptionsInput<EmbeddingModel, ModelProviderOptionsInput<any, any>>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1898,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1898"
      }
    },
    "telemetry-f56a78769c13": {
      "name": "telemetry",
      "type": "TelemetryOptions<Context> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1902,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1902"
      }
    },
    "experimental_telemetry-b9060b89dcf1": {
      "name": "experimental_telemetry",
      "type": "TelemetryOptions<Context> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `telemetry` instead. This alias will be removed in a future major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1908,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1908"
      }
    },
    "runtimeContext-c2b694231203": {
      "name": "runtimeContext",
      "type": "Context | undefined",
      "optional": true,
      "description": "User-defined runtime context. Treat runtime context as immutable.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1912,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1912"
      }
    },
    "onStart-0eee26cb837c": {
      "name": "onStart",
      "type": "Callback<EmbedStartEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embed operation begins,\nbefore the embedding model is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1917,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1917"
      }
    },
    "experimental_onStart-e2738680525a": {
      "name": "experimental_onStart",
      "type": "Callback<EmbedStartEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embed operation begins,\nbefore the embedding model is called.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1924,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1924"
      }
    },
    "onEnd-4f013ef3d5b1": {
      "name": "onEnd",
      "type": "Callback<EmbedEndEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embed operation completes,\nafter the embedding model returns.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1929,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1929"
      }
    },
    "experimental_onEnd-2212e0a3965d": {
      "name": "experimental_onEnd",
      "type": "Callback<EmbedEndEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embed operation completes,\nafter the embedding model returns.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1936,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1936"
      }
    },
    "_internal-2724b093c4b8": {
      "name": "_internal",
      "type": "{ generateCallId?: () => string; } | undefined",
      "optional": true,
      "description": "Internal. For test use only. May change without notice.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1940,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1940"
      }
    },
    "values-23a50cb60aea": {
      "name": "values",
      "type": "string[]",
      "optional": false,
      "description": "The values that were embedded.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1952,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1952"
      }
    },
    "embeddings-8772c81b4dd2": {
      "name": "embeddings",
      "type": "EmbeddingModelV4Embedding[]",
      "optional": false,
      "description": "The embeddings. They are in the same order as the values.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1956,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1956"
      }
    },
    "usage-9d831ab59c04": {
      "name": "usage",
      "type": "EmbeddingModelUsage",
      "optional": false,
      "description": "The embedding token usage.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1960,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1960"
      }
    },
    "warnings-dd2ab6decaf6": {
      "name": "warnings",
      "type": "SharedV4Warning[]",
      "optional": false,
      "description": "Warnings for the call, e.g. unsupported settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1964,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1964"
      }
    },
    "providerMetadata-661b52b16a3b": {
      "name": "providerMetadata",
      "type": "SharedV4ProviderMetadata | undefined",
      "optional": true,
      "description": "Optional provider-specific metadata.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1968,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1968"
      }
    },
    "responses-9e8eba381253": {
      "name": "responses",
      "type": "({ headers?: Record<string, string>; body?: unknown; } | undefined)[] | undefined",
      "optional": true,
      "description": "Optional raw response data.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1972,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1972"
      }
    },
    "values-9c7ce9e778c1": {
      "name": "values",
      "type": "string[]",
      "optional": false,
      "description": "The values that should be embedded.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2021,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2021"
      }
    },
    "telemetry-d3b85af6fb42": {
      "name": "telemetry",
      "type": "TelemetryOptions<Context> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2046,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2046"
      }
    },
    "experimental_telemetry-e18d14fa4930": {
      "name": "experimental_telemetry",
      "type": "TelemetryOptions<Context> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `telemetry` instead. This alias will be removed in a future major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2052,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2052"
      }
    },
    "runtimeContext-e7f3b369e75b": {
      "name": "runtimeContext",
      "type": "Context | undefined",
      "optional": true,
      "description": "User-defined runtime context. Treat runtime context as immutable.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2056,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2056"
      }
    },
    "providerOptions-fcb04bfd434c": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<EmbeddingModel, ModelProviderOptionsInput<EmbeddingModel, ModelProviderOptionsInput<any, any>>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2062,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2062"
      }
    },
    "onStart-304d68b0fff3": {
      "name": "onStart",
      "type": "Callback<EmbedStartEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embedMany operation begins,\nbefore the embedding model is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2074,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2074"
      }
    },
    "experimental_onStart-4cfa21dba246": {
      "name": "experimental_onStart",
      "type": "Callback<EmbedStartEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embedMany operation begins,\nbefore the embedding model is called.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2081,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2081"
      }
    },
    "onEnd-2d9934eeac0f": {
      "name": "onEnd",
      "type": "Callback<EmbedEndEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embedMany operation completes,\nafter all embedding model calls return.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2086,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2086"
      }
    },
    "experimental_onEnd-4f2bb5766895": {
      "name": "experimental_onEnd",
      "type": "Callback<EmbedEndEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the embedMany operation completes,\nafter all embedding model calls return.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2093,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2093"
      }
    },
    "_internal-a6eb6273d29b": {
      "name": "_internal",
      "type": "{ generateCallId?: () => string; } | undefined",
      "optional": true,
      "description": "Internal. For test use only. May change without notice.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 2097,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L2097"
      }
    },
    "originalDocuments-7305b24c315d": {
      "name": "originalDocuments",
      "type": "(string | JSONObject)[]",
      "optional": false,
      "description": "The original documents that were reranked.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4775,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4775"
      }
    },
    "rerankedDocuments-7cc948acc7b5": {
      "name": "rerankedDocuments",
      "type": "(string | JSONObject)[]",
      "optional": false,
      "description": "Reranked documents.\n\nSorted by relevance score in descending order.\n\nCan be less than the original documents if there was a topN limit.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4783,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4783"
      }
    },
    "ranking-f62f73f35d07": {
      "name": "ranking",
      "type": "{ originalIndex: number; score: number; document: string | JSONObject; }[]",
      "optional": false,
      "description": "The ranking is a list of objects with the original index,\nrelevance score, and the reranked document.\n\nSorted by relevance score in descending order.\n\nCan be less than the original documents if there was a topN limit.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4792,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4792"
      }
    },
    "providerMetadata-e1c6ca8cc81d": {
      "name": "providerMetadata",
      "type": "SharedV4ProviderMetadata | undefined",
      "optional": true,
      "description": "Optional provider-specific metadata.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4800,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4800"
      }
    },
    "response-97af3a64cb55": {
      "name": "response",
      "type": "{ id?: string; timestamp: Date; modelId: string; headers?: Record<string, string>; body?: unknown; }",
      "optional": false,
      "description": "Optional raw response data.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4804,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4804"
      }
    },
    "documents-b9bc95f7d274": {
      "name": "documents",
      "type": "(string | JSONObject)[]",
      "optional": false,
      "description": "The documents that should be reranked.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4852,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4852"
      }
    },
    "telemetry-6c01564aecff": {
      "name": "telemetry",
      "type": "TelemetryOptions<Context> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4879,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4879"
      }
    },
    "experimental_telemetry-7e6babf107e8": {
      "name": "experimental_telemetry",
      "type": "TelemetryOptions<Context> | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `telemetry` instead. This alias will be removed in a future major release."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4885,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4885"
      }
    },
    "runtimeContext-78f845276495": {
      "name": "runtimeContext",
      "type": "Context | undefined",
      "optional": true,
      "description": "User-defined runtime context. Treat runtime context as immutable.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4889,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4889"
      }
    },
    "providerOptions-12b6804c2c8c": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<RerankingModel, ModelProviderOptionsInput<RerankingModel, ModelProviderOptionsInput<RerankingModel, ModelProviderOptionsInput<any, any>>>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4895,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4895"
      }
    },
    "onStart-771b573d8e31": {
      "name": "onStart",
      "type": "Callback<RerankStartEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the rerank operation begins,\nbefore the reranking model is called.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4900,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4900"
      }
    },
    "experimental_onStart-b776716c6a01": {
      "name": "experimental_onStart",
      "type": "Callback<RerankStartEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the rerank operation begins,\nbefore the reranking model is called.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onStart` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4907,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4907"
      }
    },
    "onEnd-dabd484c2e23": {
      "name": "onEnd",
      "type": "Callback<RerankEndEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the rerank operation completes,\nafter the reranking model returns.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4912,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4912"
      }
    },
    "experimental_onEnd-1b95cee13d16": {
      "name": "experimental_onEnd",
      "type": "Callback<RerankEndEvent<Context>> | undefined",
      "optional": true,
      "description": "Callback that is called when the rerank operation completes,\nafter the reranking model returns.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `onEnd` instead."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4919,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4919"
      }
    },
    "_internal-37fc6cdabad5": {
      "name": "_internal",
      "type": "{ generateCallId?: () => string; } | undefined",
      "optional": true,
      "description": "Internal. For test use only. May change without notice.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4923,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4923"
      }
    },
    "image-c40be2fce0c1": {
      "name": "image",
      "type": "GeneratedFile",
      "optional": false,
      "description": "The first image that was generated.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1417,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1417"
      }
    },
    "images-9a120db53847": {
      "name": "images",
      "type": "GeneratedFile[]",
      "optional": false,
      "description": "The images that were generated.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1421,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1421"
      }
    },
    "calls-90ffb27e7434": {
      "name": "calls",
      "type": "GenerateImageCall[]",
      "optional": false,
      "description": "The results of the underlying image model calls.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1425,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1425"
      }
    },
    "warnings-05e8b63205a9": {
      "name": "warnings",
      "type": "SharedV4Warning[]",
      "optional": false,
      "description": "Warnings for the call, e.g. unsupported settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1429,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1429"
      }
    },
    "responses-b89d335fe018": {
      "name": "responses",
      "type": "ImageModelResponseMetadata[]",
      "optional": false,
      "description": "Response metadata from the provider. There may be multiple responses if we made multiple calls to the model.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use `calls` to preserve each response with its corresponding images, metadata, warnings, and usage."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1435,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1435"
      }
    },
    "providerMetadata-6d61b2330f77": {
      "name": "providerMetadata",
      "type": "ImageModelProviderMetadata",
      "optional": false,
      "description": "Provider-specific metadata. They are passed through from the provider to the AI SDK and enable provider-specific\nresults that can be fully encapsulated in the provider.",
      "tags": [
        {
          "name": "deprecated",
          "text": "Use the provider metadata in `calls` or on individual `images` to preserve its scope."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1442,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1442"
      }
    },
    "usage-8c103e127158": {
      "name": "usage",
      "type": "ImageModelV4Usage",
      "optional": false,
      "description": "Combined token usage across all underlying provider calls for this image generation.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1446,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1446"
      }
    },
    "prompt-1459b7ed35b7": {
      "name": "prompt",
      "type": "GenerateImagePrompt",
      "optional": false,
      "description": "The prompt that should be used to generate the image.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1479,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1479"
      }
    },
    "text-461a2f25082c": {
      "name": "text",
      "type": "string",
      "optional": false,
      "description": "The complete transcribed text from the audio.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5014,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5014"
      }
    },
    "segments-db866b57b953": {
      "name": "segments",
      "type": "{ readonly text: string; readonly startSecond: number; readonly endSecond: number; }[]",
      "optional": false,
      "description": "Array of transcript segments with timing information.\nEach segment represents a portion of the transcribed text with start and end times.\nSegments retain the provider's behavior and may represent individual words.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5020,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5020"
      }
    },
    "words-4d6ea1aa51cc": {
      "name": "words",
      "type": "{ readonly text: string; readonly startSecond: number; readonly endSecond: number; }[] | undefined",
      "optional": true,
      "description": "Word-level timings returned by the provider, whether explicitly requested\nor returned by default. Undefined when the provider does not return them.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5038,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5038"
      }
    },
    "language-910a3812629c": {
      "name": "language",
      "type": "string | undefined",
      "optional": false,
      "description": "The detected language of the audio content, as an ISO-639-1 code (e.g., 'en' for English).\nMay be undefined if the language couldn't be detected.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5056,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5056"
      }
    },
    "durationInSeconds-888e3d1df0c8": {
      "name": "durationInSeconds",
      "type": "number | undefined",
      "optional": false,
      "description": "The total duration of the audio file in seconds.\nMay be undefined if the duration couldn't be determined.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5061,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5061"
      }
    },
    "warnings-50352cb14c5b": {
      "name": "warnings",
      "type": "SharedV4Warning[]",
      "optional": false,
      "description": "Warnings for the call, e.g. unsupported settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5065,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5065"
      }
    },
    "responses-a0fe8831e7df": {
      "name": "responses",
      "type": "TranscriptionModelResponseMetadata[]",
      "optional": false,
      "description": "Response metadata from the provider. There may be multiple responses if we made multiple calls to the model.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5069,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5069"
      }
    },
    "providerMetadata-749e2c939fa7": {
      "name": "providerMetadata",
      "type": "Record<string, JSONObject>",
      "optional": false,
      "description": "Provider metadata from the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5073,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5073"
      }
    },
    "audio-f6a4b22aa46d": {
      "name": "audio",
      "type": "DataContent | URL",
      "optional": false,
      "description": "The audio data to transcribe.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5083,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5083"
      }
    },
    "_internal-7ee89febbd4a": {
      "name": "_internal",
      "type": "{ generateCallId?: () => string; } | undefined",
      "optional": true,
      "description": "Internal. For test use only. May change without notice.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5145,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5145"
      }
    },
    "text-f397735eff56": {
      "name": "text",
      "type": "PromiseLike<string>",
      "optional": false,
      "description": "The final transcribed text.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5181,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5181"
      }
    },
    "segments-974ba7efe516": {
      "name": "segments",
      "type": "PromiseLike<{ text: string; startSecond: number; endSecond: number; }[]>",
      "optional": false,
      "description": "Final transcript segments with timing information, if available.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5185,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5185"
      }
    },
    "language-827380286295": {
      "name": "language",
      "type": "PromiseLike<string | undefined>",
      "optional": false,
      "description": "The language of the transcript, if available.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5193,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5193"
      }
    },
    "durationInSeconds-6703fe474154": {
      "name": "durationInSeconds",
      "type": "PromiseLike<number | undefined>",
      "optional": false,
      "description": "The duration of the transcript in seconds, if available.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5197,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5197"
      }
    },
    "warnings-946b17d354ba": {
      "name": "warnings",
      "type": "PromiseLike<SharedV4Warning[]>",
      "optional": false,
      "description": "Warnings for the call, e.g. unsupported settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5201,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5201"
      }
    },
    "responses-4a7920bc0cc7": {
      "name": "responses",
      "type": "PromiseLike<TranscriptionModelResponseMetadata[]>",
      "optional": false,
      "description": "Response metadata.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5205,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5205"
      }
    },
    "providerMetadata-6cb125feaecb": {
      "name": "providerMetadata",
      "type": "PromiseLike<Record<string, JSONObject>>",
      "optional": false,
      "description": "Additional provider-specific metadata.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5209,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5209"
      }
    },
    "fullStream-cae0eae19f70": {
      "name": "fullStream",
      "type": "AsyncIterableStream<TranscriptionStreamPart>",
      "optional": false,
      "description": "Full stream of transcription parts.\n\nThis is a single-consumer live stream and can only be accessed once.\nAccess it before any result promise when both stream parts and final\nresults are needed; accessing a result promise first consumes the stream\ninternally and makes `fullStream` unavailable.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5218,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5218"
      }
    },
    "model-058545551a45": {
      "name": "model",
      "type": "TranscriptionModel",
      "optional": false,
      "description": "The transcription model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5237,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5237"
      }
    },
    "audio-ace60505c43a": {
      "name": "audio",
      "type": "ReadableStream<string | Uint8Array<ArrayBufferLike>>",
      "optional": false,
      "description": "Raw audio chunks to transcribe.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5241,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5241"
      }
    },
    "inputAudioFormat-cd72c74cbd2f": {
      "name": "inputAudioFormat",
      "type": "SharedV4AudioFormat",
      "optional": false,
      "description": "The input audio format for the raw audio chunks.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5245,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5245"
      }
    },
    "providerOptions-7a0459c68360": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<TranscriptionModel, ModelProviderOptionsInput<any, any>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5249,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5249"
      }
    },
    "abortSignal-a0ac9af8e6f1": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5253,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5253"
      }
    },
    "headers-119756a57c60": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request, if supported by the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5257,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5257"
      }
    },
    "includeRawChunks-5568d5b6035a": {
      "name": "includeRawChunks",
      "type": "boolean | undefined",
      "optional": true,
      "description": "When true, providers should include raw provider chunks in the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5261,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5261"
      }
    },
    "telemetry-1c769980ac88": {
      "name": "telemetry",
      "type": "TelemetryOptions | undefined",
      "optional": true,
      "description": "Optional telemetry configuration.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5265,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5265"
      }
    },
    "_internal-9abc5e93e778": {
      "name": "_internal",
      "type": "{ currentDate?: () => Date; generateCallId?: () => string; } | undefined",
      "optional": true,
      "description": "Internal test hooks.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5269,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5269"
      }
    },
    "audioFormat-0fe6713e23a4": {
      "name": "audioFormat",
      "type": "SharedV4AudioFormat | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/SpeechGenerator.ts"
      }
    },
    "usage-bf7204927792": {
      "name": "usage",
      "type": "SpeechModelV4StreamUsage | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/SpeechGenerator.ts"
      }
    },
    "audio-7dc6fd88c5cd": {
      "name": "audio",
      "type": "GeneratedAudioFile",
      "optional": false,
      "description": "The generated audio file with the audio data.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3248,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3248"
      }
    },
    "warnings-db4db90945d5": {
      "name": "warnings",
      "type": "SharedV4Warning[]",
      "optional": false,
      "description": "Warnings for the call, e.g. unsupported settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3252,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3252"
      }
    },
    "responses-eddeb29a2d8d": {
      "name": "responses",
      "type": "SpeechModelResponseMetadata[]",
      "optional": false,
      "description": "Response metadata from the provider. There may be multiple responses if we made multiple calls to the model.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3256,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3256"
      }
    },
    "providerMetadata-2d49ffcf4394": {
      "name": "providerMetadata",
      "type": "Record<string, JSONObject>",
      "optional": false,
      "description": "Provider metadata from the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3260,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3260"
      }
    },
    "_internal-e34d8606435d": {
      "name": "_internal",
      "type": "{ generateCallId?: () => string; } | undefined",
      "optional": true,
      "description": "Internal. For test use only. May change without notice.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3346,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3346"
      }
    },
    "usage-3e50b0ddcda9": {
      "name": "usage",
      "type": "PromiseLike<SpeechModelV4StreamUsage>",
      "optional": false,
      "description": "Usage information reported for the call, if available.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3391,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3391"
      }
    },
    "warnings-fefbacb6cb7c": {
      "name": "warnings",
      "type": "PromiseLike<SharedV4Warning[]>",
      "optional": false,
      "description": "Warnings for the call, e.g. unsupported settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3395,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3395"
      }
    },
    "responses-1a0aaa97b563": {
      "name": "responses",
      "type": "PromiseLike<SpeechModelResponseMetadata[]>",
      "optional": false,
      "description": "Response metadata.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3399,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3399"
      }
    },
    "providerMetadata-1f1b5fd62ef5": {
      "name": "providerMetadata",
      "type": "PromiseLike<Record<string, JSONObject>>",
      "optional": false,
      "description": "Additional provider-specific metadata.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3403,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3403"
      }
    },
    "audioStream-828d095f0c30": {
      "name": "audioStream",
      "type": "AsyncIterableStream<Uint8Array<ArrayBufferLike>>",
      "optional": false,
      "description": "Stream of audio bytes in generation order.\n\n`audioStream` and `fullStream` share one live stream: only one of them\ncan be accessed, and only once. Access it before any result promise;\naccessing a result promise first consumes the stream internally.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3411,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3411"
      }
    },
    "fullStream-298a54b98946": {
      "name": "fullStream",
      "type": "AsyncIterableStream<SpeechStreamPart>",
      "optional": false,
      "description": "Full stream of speech parts (audio, raw, and error parts).\n\n`audioStream` and `fullStream` share one live stream: only one of them\ncan be accessed, and only once. Access it before any result promise;\naccessing a result promise first consumes the stream internally.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3419,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3419"
      }
    },
    "model-001a77add8d8": {
      "name": "model",
      "type": "SpeechModel",
      "optional": false,
      "description": "The speech model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3445,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3445"
      }
    },
    "text-41d239644cb6": {
      "name": "text",
      "type": "string | Iterable<string | SpeechTextPart> | AsyncIterable<string | SpeechTextPart> | ReadableStream<string | SpeechTextPart>",
      "optional": false,
      "description": "The text to convert to speech: a complete string, or an array, iterable,\nor stream of text deltas and/or text parts.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3450,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3450"
      }
    },
    "voice-65679e310d1e": {
      "name": "voice",
      "type": "string | undefined",
      "optional": true,
      "description": "The voice to use for speech generation.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3454,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3454"
      }
    },
    "outputFormat-287509c1d597": {
      "name": "outputFormat",
      "type": "SharedV4AudioFormat | undefined",
      "optional": true,
      "description": "The desired format of the output audio chunks, e.g.\n`{ type: 'audio/pcm', rate: 24000 }` or `{ type: 'audio/mpeg' }`.\nSupported formats are provider-specific.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3460,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3460"
      }
    },
    "instructions-edf23b4c7cca": {
      "name": "instructions",
      "type": "string | undefined",
      "optional": true,
      "description": "Instructions for the speech generation e.g. \"Speak in a slow and steady tone\".",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3464,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3464"
      }
    },
    "speed-21b6954e1404": {
      "name": "speed",
      "type": "number | undefined",
      "optional": true,
      "description": "The speed of the speech generation.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3468,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3468"
      }
    },
    "language-49a885f16668": {
      "name": "language",
      "type": "string | undefined",
      "optional": true,
      "description": "The language for speech generation. This should be an ISO 639-1 language code (e.g. \"en\", \"es\", \"fr\")\nor \"auto\" for automatic language detection. Provider support varies.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3473,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3473"
      }
    },
    "providerOptions-33f43e196066": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<SpeechModel, ModelProviderOptionsInput<any, any>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3477,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3477"
      }
    },
    "abortSignal-694d53eac0be": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3481,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3481"
      }
    },
    "headers-ac8651fd17b6": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request, if supported by the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3485,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3485"
      }
    },
    "includeRawChunks-7f3f3e2ae6fe": {
      "name": "includeRawChunks",
      "type": "boolean | undefined",
      "optional": true,
      "description": "When true, providers should include raw provider chunks in the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3489,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3489"
      }
    },
    "onError-6d0c47a742c0": {
      "name": "onError",
      "type": "((event: { error: unknown; }) => void | PromiseLike<void>) | undefined",
      "optional": true,
      "description": "Called for each error part the provider reports. Error parts are not\nfatal: `fullStream` includes them and `audioStream` skips them. The\ncallback is not awaited, and errors it throws are ignored.\nDefaults to logging the error with `console.error`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3496,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3496"
      }
    },
    "_internal-b7e1805bb88f": {
      "name": "_internal",
      "type": "{ currentDate?: () => Date; } | undefined",
      "optional": true,
      "description": "Internal test hooks.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3502,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3502"
      }
    },
    "providerMetadata-a1890558f6d7": {
      "name": "providerMetadata",
      "type": "Record<string, JSONObject>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "warnings-2a1d84032a96": {
      "name": "warnings",
      "type": "SharedV4Warning[]",
      "optional": false,
      "description": "",
      "tags": []
    },
    "response-473e4f6faa96": {
      "name": "response",
      "type": "SpeechTranslationModelResponseMetadata",
      "optional": false,
      "description": "",
      "tags": []
    },
    "usage-66baaa2fd138": {
      "name": "usage",
      "type": "SpeechTranslationModelV4Usage | undefined",
      "optional": false,
      "description": "",
      "tags": []
    },
    "sourceText-61a4fc8c3ce4": {
      "name": "sourceText",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": []
    },
    "translationText-5685980a9448": {
      "name": "translationText",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": []
    },
    "durationInSeconds-3e9796df05cf": {
      "name": "durationInSeconds",
      "type": "number | undefined",
      "optional": false,
      "description": "",
      "tags": []
    },
    "audio-e6a2faccc8b9": {
      "name": "audio",
      "type": "Uint8Array<ArrayBuffer>",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Translator.ts"
      }
    },
    "audio-38e635c6d293": {
      "name": "audio",
      "type": "ReadableStream<string | Uint8Array<ArrayBufferLike>>",
      "optional": false,
      "description": "Raw audio chunks to translate.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5429,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5429"
      }
    },
    "includeRawChunks-0ffc187e2d91": {
      "name": "includeRawChunks",
      "type": "boolean | undefined",
      "optional": true,
      "description": "When true, providers should include raw provider chunks in the stream.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5465,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5465"
      }
    },
    "_internal-fa3e5ae28f54": {
      "name": "_internal",
      "type": "{ currentDate?: () => Date; } | undefined",
      "optional": true,
      "description": "Internal test hooks.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5469,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5469"
      }
    },
    "sourceText-fde7ccba1ec0": {
      "name": "sourceText",
      "type": "PromiseLike<string>",
      "optional": false,
      "description": "The final source-language transcript of the input audio.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5367,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5367"
      }
    },
    "translationText-c13ca6117486": {
      "name": "translationText",
      "type": "PromiseLike<string>",
      "optional": false,
      "description": "The final translated text in the target language.\n\nMay resolve to an empty string for providers that produce only audio\noutput.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5374,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5374"
      }
    },
    "durationInSeconds-c4c240b36f60": {
      "name": "durationInSeconds",
      "type": "PromiseLike<number | undefined>",
      "optional": false,
      "description": "The duration of the source audio in seconds, if available.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5378,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5378"
      }
    },
    "usage-92800b428761": {
      "name": "usage",
      "type": "PromiseLike<SpeechTranslationModelV4Usage | undefined>",
      "optional": false,
      "description": "Usage information for the translation call, if reported by the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5382,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5382"
      }
    },
    "warnings-4fd75e243419": {
      "name": "warnings",
      "type": "PromiseLike<SharedV4Warning[]>",
      "optional": false,
      "description": "Warnings for the call, e.g. unsupported settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5386,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5386"
      }
    },
    "response-ff7ca277035b": {
      "name": "response",
      "type": "PromiseLike<SpeechTranslationModelResponseMetadata>",
      "optional": false,
      "description": "Response metadata.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5390,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5390"
      }
    },
    "providerMetadata-f76638a6820f": {
      "name": "providerMetadata",
      "type": "PromiseLike<Record<string, JSONObject>>",
      "optional": false,
      "description": "Additional provider-specific metadata.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5394,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5394"
      }
    },
    "fullStream-761dbc9be147": {
      "name": "fullStream",
      "type": "AsyncIterableStream<SpeechTranslationStreamPart>",
      "optional": false,
      "description": "Full stream of translation parts.\n\nThis is a single-consumer live stream and can only be accessed once.\nAccess it before any result promise when both stream parts and final\nresults are needed; accessing a result promise first consumes the stream\ninternally and makes `fullStream` unavailable.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5403,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5403"
      }
    },
    "token-5e28ca05fc07": {
      "name": "token",
      "type": "string",
      "optional": false,
      "description": "The ephemeral token value. Used as a Bearer token or in the\nWebSocket subprotocol header for authentication.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7834,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7834"
      }
    },
    "url-799914ef169c": {
      "name": "url",
      "type": "string",
      "optional": false,
      "description": "The WebSocket URL to connect to. Includes any provider-specific\nquery parameters (e.g. model ID).",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7839,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7839"
      }
    },
    "expiresAt-3510227965a8": {
      "name": "expiresAt",
      "type": "number | undefined",
      "optional": true,
      "description": "Unix timestamp (seconds) when this client secret expires.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7843,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7843"
      }
    },
    "tools-77941a98285d": {
      "name": "tools",
      "type": "RealtimeModelV4ToolDefinition[]",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/VoiceAgentBackend.ts"
      }
    },
    "model-ac07f6b3c3fa": {
      "name": "model",
      "type": "string | TranscriptionModelV4 | TranscriptionModelV3 | TranscriptionModelV2 | (string & TranscriptionModelV4) | (string & TranscriptionModelV3) | (string & TranscriptionModelV2) | (TranscriptionModelV4 & string) | (TranscriptionModelV3 & string) | (TranscriptionModelV2 & string)",
      "optional": false,
      "description": "The transcription model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 5237,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5237"
      }
    },
    "inputAudioFormat-6a9bbf3af99e": {
      "name": "inputAudioFormat",
      "type": "SharedV4AudioFormat | undefined",
      "optional": true,
      "description": "The input audio format for the raw audio chunks.",
      "tags": [],
      "source": {
        "path": "src/factories/Transcriber.ts"
      }
    },
    "sourceFormat-ad4f648f02b7": {
      "name": "sourceFormat",
      "type": "PcmSourceFormat | undefined",
      "optional": true,
      "description": "Original layout of headerless PCM. Omit for WAV or Web Audio AudioBuffer. Numeric sample arrays supply their encoding.",
      "tags": [],
      "source": {
        "path": "src/factories/Transcriber.ts"
      }
    },
    "audio-98f82870cd7d": {
      "name": "audio",
      "type": "ArrayBuffer | Uint8Array<ArrayBufferLike> | Blob | Int16Array<ArrayBufferLike> | Int32Array<ArrayBufferLike> | Float32Array<ArrayBufferLike> | Float64Array<ArrayBufferLike> | AudioFilePayload | GeneratedFile | AudioBufferSource | TranscriptionFile | ReadableStream<string | Uint8Array<ArrayBufferLike>> | AsyncIterable<string | Uint8Array<ArrayBufferLike>> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "audio-8c1eb303e8ae": {
      "name": "audio",
      "type": "ArrayBuffer | Uint8Array<ArrayBufferLike> | Blob | Int16Array<ArrayBufferLike> | Int32Array<ArrayBufferLike> | Float32Array<ArrayBufferLike> | Float64Array<ArrayBufferLike> | AudioFilePayload | GeneratedFile | AudioBufferSource | TranscriptionFile | ReadableStream<string | Uint8Array<ArrayBufferLike>> | AsyncIterable<string | Uint8Array<ArrayBufferLike>>",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Transcriber.ts"
      }
    },
    "direct-542302141c1e": {
      "name": "direct",
      "type": "ArrayBuffer | Uint8Array<ArrayBufferLike> | Blob | Int16Array<ArrayBufferLike> | Int32Array<ArrayBufferLike> | Float32Array<ArrayBufferLike> | Float64Array<ArrayBufferLike> | AudioFilePayload | GeneratedFile | AudioBufferSource | TranscriptionFile | ReadableStream<string | Uint8Array<ArrayBufferLike>> | AsyncIterable<string | Uint8Array<ArrayBufferLike>>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-1f4fc3099ee2": {
      "name": "prepared",
      "type": "ArrayBuffer | Uint8Array<ArrayBufferLike> | Blob | Int16Array<ArrayBufferLike> | Int32Array<ArrayBufferLike> | Float32Array<ArrayBufferLike> | Float64Array<ArrayBufferLike> | AudioFilePayload | GeneratedFile | AudioBufferSource | TranscriptionFile | ReadableStream<string | Uint8Array<ArrayBufferLike>> | AsyncIterable<string | Uint8Array<ArrayBufferLike>>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "model-087714e682b3": {
      "name": "model",
      "type": "string | SpeechModelV4 | SpeechModelV3 | SpeechModelV2 | (string & SpeechModelV4) | (string & SpeechModelV3) | (string & SpeechModelV2) | (SpeechModelV4 & string) | (SpeechModelV3 & string) | (SpeechModelV2 & string)",
      "optional": false,
      "description": "The speech model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3445,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3445"
      }
    },
    "text-85a9dc177766": {
      "name": "text",
      "type": "string | Iterable<string | SpeechTextPart> | AsyncIterable<string | SpeechTextPart> | ReadableStream<string | SpeechTextPart> | undefined",
      "optional": true,
      "description": "",
      "tags": []
    },
    "audio-68daa1e68956": {
      "name": "audio",
      "type": "RawAudio",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Transcriber.ts"
      }
    },
    "outputFormat-27a92d87c4ab": {
      "name": "outputFormat",
      "type": "SharedV4AudioFormat",
      "optional": false,
      "description": "The desired format of the output audio chunks, e.g.\n`{ type: 'audio/pcm', rate: 24000 }` or `{ type: 'audio/mpeg' }`.\nSupported formats are provider-specific.",
      "tags": [],
      "source": {
        "path": "src/factories/SpeechGenerator.ts"
      }
    },
    "outputFormat-9943949af5af": {
      "name": "outputFormat",
      "type": "(string & {}) | SharedV4AudioFormat | \"mp3\" | \"wav\" | undefined",
      "optional": true,
      "description": "The desired output format for the audio e.g. \"mp3\", \"wav\", etc.\nThe desired format of the output audio chunks, e.g.\n`{ type: 'audio/pcm', rate: 24000 }` or `{ type: 'audio/mpeg' }`.\nSupported formats are provider-specific.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3297,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3297"
      }
    },
    "inputAudioFormat-9d5855cee1c6": {
      "name": "inputAudioFormat",
      "type": "(LoadedPcmFormat & { type: \"audio/pcm\"; rate: number; }) | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Transcriber.ts"
      }
    },
    "mediaSettings-9a4327368f34": {
      "name": "mediaSettings",
      "type": "MediaSettings | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Transcriber.ts"
      }
    },
    "fileAudioTarget-d18884450161": {
      "name": "fileAudioTarget",
      "type": "FileAudioTarget | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/factories/Transcriber.ts"
      }
    },
    "model-e983daa6612e": {
      "name": "model",
      "type": "RealtimeModelV4",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4471,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4471"
      }
    },
    "api-dc40adb3fdf0": {
      "name": "api",
      "type": "{ token: string; session?: never; websocket?: never; protocols?: never; provider?: never; } | { session: string; token?: never; websocket?: never; protocols?: never; provider?: never; } | { provider: string; token?: never; session?: never; websocket?: never; protocols?: never; } | { websocket: string; protocols?: string[]; token?: never; session?: never; provider?: never; }",
      "optional": false,
      "description": "Application endpoints for token, SDP, provider-managed, or relay connections.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4473,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4473"
      }
    },
    "sessionConfig-540979dcb18b": {
      "name": "sessionConfig",
      "type": "Partial<RealtimeModelV4SessionConfig> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4498,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4498"
      }
    },
    "sampleRate-159a362e1d61": {
      "name": "sampleRate",
      "type": "number | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4499,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4499"
      }
    },
    "maxEvents-86c60dae243e": {
      "name": "maxEvents",
      "type": "number | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4500,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4500"
      }
    },
    "startupTimeoutMs-776a9a5f0cad": {
      "name": "startupTimeoutMs",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum time to establish transport and receive readiness. Default: 30s.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4502,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4502"
      }
    },
    "closeTimeoutMs-cd7ae8c3e00b": {
      "name": "closeTimeoutMs",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum wait for final usage after close(). Default: 15s.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4504,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4504"
      }
    },
    "rtcDisconnectTimeoutMs-bff230676184": {
      "name": "rtcDisconnectTimeoutMs",
      "type": "number | undefined",
      "optional": true,
      "description": "WebRTC peer disconnect recovery grace period. Default: 5s.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4506,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4506"
      }
    },
    "maxPlaybackBufferSeconds-427da1b01c6d": {
      "name": "maxPlaybackBufferSeconds",
      "type": "number | undefined",
      "optional": true,
      "description": "Continuous PCM only: pause at this budget until resumePlayback(). Default: 2s.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4508,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4508"
      }
    },
    "onToolCall-7d57ef993c9d": {
      "name": "onToolCall",
      "type": "((args: { toolCall: { toolCallId: string; toolName: string; args: unknown; }; }) => Promise<unknown> | unknown | undefined) | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4509,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4509"
      }
    },
    "onEvent-a066b1d7f493": {
      "name": "onEvent",
      "type": "((event: RealtimeServerEvent) => void) | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4516,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4516"
      }
    },
    "onError-8f0f46439728": {
      "name": "onError",
      "type": "((error: Error) => void) | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4517,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4517"
      }
    },
    "onError-06564eae6100": {
      "name": "onError",
      "type": "((error: Error) => void) | undefined",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4525,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4525"
      }
    },
    "onToolCall-6e35acd3b040": {
      "name": "onToolCall",
      "type": "((args: { toolCall: { toolCallId: string; toolName: string; args: unknown; }; }) => Promise<unknown> | unknown | undefined) | undefined",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4523,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4523"
      }
    },
    "onEvent-33807b954744": {
      "name": "onEvent",
      "type": "((event: RealtimeServerEvent) => void) | undefined",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4524,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4524"
      }
    },
    "connect-3df845fa1677": {
      "name": "connect",
      "type": "{ (): Promise<void>; (options: { stream?: MediaStream; capture?: boolean; }): Promise<void>; }",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4546,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4546"
      }
    },
    "disconnect-2e0e09ffeddf": {
      "name": "disconnect",
      "type": "() => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4557,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4557"
      }
    },
    "close-cecccf7c62f7": {
      "name": "close",
      "type": "(options?: { eventId?: string; }) => Promise<void>",
      "optional": false,
      "description": "Wait for provider cleanup or supported session-close finalization.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4559,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4559"
      }
    },
    "sendEvent-90cd8869a329": {
      "name": "sendEvent",
      "type": "(event: RealtimeClientEvent) => Promise<void>",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4563,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4563"
      }
    },
    "sendTextMessage-b294f6a5cdf0": {
      "name": "sendTextMessage",
      "type": "(text: string) => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4564,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4564"
      }
    },
    "sendAudio-01ba00408ef4": {
      "name": "sendAudio",
      "type": "(audio: string) => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4565,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4565"
      }
    },
    "commitAudio-799d9f66d7c2": {
      "name": "commitAudio",
      "type": "() => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4566,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4566"
      }
    },
    "clearAudioBuffer-18183a8347b2": {
      "name": "clearAudioBuffer",
      "type": "() => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4567,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4567"
      }
    },
    "requestResponse-66edf4bd97ee": {
      "name": "requestResponse",
      "type": "(options?: { modalities?: string[]; }) => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4568,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4568"
      }
    },
    "cancelResponse-daa86a63365d": {
      "name": "cancelResponse",
      "type": "() => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4571,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4571"
      }
    },
    "addToolOutput-f19c935426d7": {
      "name": "addToolOutput",
      "type": "(callId: string, result: unknown) => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4573,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4573"
      }
    },
    "startAudioCapture-76639f577e81": {
      "name": "startAudioCapture",
      "type": "(stream: MediaStream) => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4575,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4575"
      }
    },
    "resumeAudioCapture-a844cd4160b4": {
      "name": "resumeAudioCapture",
      "type": "() => Promise<void>",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4576,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4576"
      }
    },
    "stopAudioCapture-397f727196e8": {
      "name": "stopAudioCapture",
      "type": "() => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4577,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4577"
      }
    },
    "stopPlayback-64a898402e80": {
      "name": "stopPlayback",
      "type": "() => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4578,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4578"
      }
    },
    "resumePlayback-699862e76030": {
      "name": "resumePlayback",
      "type": "() => Promise<void>",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4579,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4579"
      }
    },
    "dispose-b0f24e822847": {
      "name": "dispose",
      "type": "() => void",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4580,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4580"
      }
    },
    "getSnapshot-b4938edff73b": {
      "name": "getSnapshot",
      "type": "() => Readonly<import(\"ai\").Experimental_RealtimeState>",
      "optional": false,
      "description": "",
      "tags": []
    },
    "subscribe-d65210706930": {
      "name": "subscribe",
      "type": "(listener: () => void) => () => void",
      "optional": false,
      "description": "",
      "tags": []
    },
    "model-5a1814817315": {
      "name": "model",
      "type": "VideoModel",
      "optional": false,
      "description": "The video model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3598,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3598"
      }
    },
    "prompt-809cfafd836b": {
      "name": "prompt",
      "type": "GenerateVideoPrompt",
      "optional": false,
      "description": "The prompt that should be used to generate the video.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3602,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3602"
      }
    },
    "n-a9f28d459b30": {
      "name": "n",
      "type": "number | undefined",
      "optional": true,
      "description": "Number of videos to generate.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3606,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3606"
      }
    },
    "maxVideosPerCall-04fe41ce18fc": {
      "name": "maxVideosPerCall",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of videos per API call. If not provided, the model's default will be used.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3610,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3610"
      }
    },
    "aspectRatio-105f2e98a745": {
      "name": "aspectRatio",
      "type": "`${number}:${number}` | \"adaptive\" | undefined",
      "optional": true,
      "description": "Aspect ratio of the videos to generate. Must have the format\n`{width}:{height}`, or `'adaptive'` to inherit the ratio from the input media.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3615,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3615"
      }
    },
    "resolution-b21d5389f3bf": {
      "name": "resolution",
      "type": "`${number}x${number}` | undefined",
      "optional": true,
      "description": "Resolution of the videos to generate. Must have the format `{width}x${height}`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3619,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3619"
      }
    },
    "duration-bac1cd97e9f4": {
      "name": "duration",
      "type": "number | undefined",
      "optional": true,
      "description": "Duration of the video in seconds.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3623,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3623"
      }
    },
    "fps-47e011e52f76": {
      "name": "fps",
      "type": "number | undefined",
      "optional": true,
      "description": "Frames per second for the video.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3627,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3627"
      }
    },
    "seed-1ac4ff20e250": {
      "name": "seed",
      "type": "number | undefined",
      "optional": true,
      "description": "Seed for the video generation.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3631,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3631"
      }
    },
    "frameImages-f88dd870597f": {
      "name": "frameImages",
      "type": "{ image: DataContent; frameType: VideoModelV4FrameType; }[] | undefined",
      "optional": true,
      "description": "Role-tagged image inputs for image-to-video and first-last-frame generation.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3635,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3635"
      }
    },
    "inputReferences-0757cbcb873a": {
      "name": "inputReferences",
      "type": "(DataContent | { data: DataContent; mediaType?: string; })[] | undefined",
      "optional": true,
      "description": "Reference inputs for reference-to-video generation.\n\nEach entry may be a plain image/video ({@link DataContent}), or an object\nform that carries an explicit `mediaType`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3651,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3651"
      }
    },
    "generateAudio-d6853e39f184": {
      "name": "generateAudio",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether the model should generate audio alongside the video.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3665,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3665"
      }
    },
    "providerOptions-813a46c499da": {
      "name": "providerOptions",
      "type": "ModelProviderOptionsInput<VideoModel, ModelProviderOptionsInput<any, any>> | undefined",
      "optional": true,
      "description": "Additional provider-specific options that are passed through to the provider\nas body parameters.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3670,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3670"
      }
    },
    "maxRetries-75840f378cd7": {
      "name": "maxRetries",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum number of retries per video model call. Set to 0 to disable retries.",
      "tags": [
        {
          "name": "default",
          "text": "2"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3676,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3676"
      }
    },
    "abortSignal-0b884d7aa21c": {
      "name": "abortSignal",
      "type": "AbortSignal | undefined",
      "optional": true,
      "description": "Abort signal.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3680,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3680"
      }
    },
    "headers-fe8f6935bda0": {
      "name": "headers",
      "type": "Record<string, string> | undefined",
      "optional": true,
      "description": "Additional headers to include in the request.\nOnly applicable for HTTP-based providers.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3685,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3685"
      }
    },
    "download-fe4026b3f973": {
      "name": "download",
      "type": "((options: { url: URL; abortSignal?: AbortSignal; }) => Promise<{ data: Uint8Array; mediaType: string | undefined; }>) | undefined",
      "optional": true,
      "description": "Custom download function for fetching videos from URLs.\nUse `createDownload()` from `ai` to create a download function with custom size limits.",
      "tags": [
        {
          "name": "default",
          "text": "createDownload() (2 GiB limit)"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3692,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3692"
      }
    },
    "poll-ab91633dd168": {
      "name": "poll",
      "type": "GenerateVideoPollOptions | undefined",
      "optional": true,
      "description": "Polling configuration for models that support the asynchronous\nstart/status flow. When provided and the model implements `doStart`\nand `doStatus`, the SDK will orchestrate polling automatically.\n\nThis option can be combined with `webhook`: `timeoutMs` limits the webhook\nwait, and the polling settings apply if the model does not support\nwebhooks.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3708,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3708"
      }
    },
    "webhook-7e7178139cd8": {
      "name": "webhook",
      "type": "GenerateVideoWebhookFactory | undefined",
      "optional": true,
      "description": "Webhook factory for models that support the asynchronous\nstart/status flow. When provided and the model implements `doStart`\nand `doStatus`, the SDK will use webhooks instead of polling.\n\nThe factory should return a URL for the provider to send notifications to,\nand a `received` promise that resolves when the notification arrives.\n`poll` can also be provided to configure the webhook timeout and polling\nfallback.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3719,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3719"
      }
    },
    "prompt-7d8a1b6db807": {
      "name": "prompt",
      "type": "GenerateVideoPrompt | undefined",
      "optional": true,
      "description": "The prompt that should be used to generate the video.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3602,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3602"
      }
    },
    "model-6c2a94fd7e98": {
      "name": "model",
      "type": "string | VideoModelV4 | VideoModelV3 | (string & VideoModelV4) | (string & VideoModelV3) | (VideoModelV4 & string) | (VideoModelV3 & string)",
      "optional": false,
      "description": "The video model to use.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3598,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3598"
      }
    },
    "direct-4ea07477228e": {
      "name": "direct",
      "type": "GenerateVideoPrompt",
      "optional": false,
      "description": "",
      "tags": []
    },
    "prepared-220b47dc8244": {
      "name": "prepared",
      "type": "GenerateVideoPrompt",
      "optional": false,
      "description": "",
      "tags": []
    },
    "template-698edd69db01": {
      "name": "template",
      "type": "GenerateVideoPrompt",
      "optional": false,
      "description": "",
      "tags": []
    },
    "video-4f46029f81d7": {
      "name": "video",
      "type": "GeneratedFile",
      "optional": false,
      "description": "The first video available to the SDK.",
      "tags": [
        {
          "name": "throws",
          "text": "{NoVideoGeneratedError} When all videos were delivered directly\nto caller-managed storage. Use `uploadedVideos` to handle upload-only results."
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3525,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3525"
      }
    },
    "videos-338dfcb70cf6": {
      "name": "videos",
      "type": "GeneratedFile[]",
      "optional": false,
      "description": "All videos available to the SDK, excluding videos uploaded by the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3529,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3529"
      }
    },
    "uploadedVideos-fe7ce09603ee": {
      "name": "uploadedVideos",
      "type": "number",
      "optional": false,
      "description": "Number of videos delivered directly to caller-managed storage.\nThese videos are not downloaded and are not included in `videos`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3534,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3534"
      }
    },
    "warnings-bd9276ece305": {
      "name": "warnings",
      "type": "SharedV4Warning[]",
      "optional": false,
      "description": "Warnings for the call, e.g. unsupported settings.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3538,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3538"
      }
    },
    "responses-da971cadec7a": {
      "name": "responses",
      "type": "VideoModelResponseMetadata[]",
      "optional": false,
      "description": "Response metadata from the provider.\nMay contain multiple responses if multiple calls were made.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3543,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3543"
      }
    },
    "providerMetadata-d4abc849aa08": {
      "name": "providerMetadata",
      "type": "SharedV4ProviderMetadata",
      "optional": false,
      "description": "Provider-specific metadata passed through from the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3547,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3547"
      }
    },
    "isEnabled-405acbdf1a9a": {
      "name": "isEnabled",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Enable or disable telemetry. Enabled by default when a telemetry\nintegration is registered. Set to `false` to opt out.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1248,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1248"
      }
    },
    "recordInputs-8775d93bcf18": {
      "name": "recordInputs",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Enable or disable input recording. Enabled by default.\n\nYou might want to disable input recording to avoid recording sensitive\ninformation, to reduce data transfers, or to increase performance.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1255,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1255"
      }
    },
    "recordOutputs-8564c147771a": {
      "name": "recordOutputs",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Enable or disable output recording. Enabled by default.\n\nYou might want to disable output recording to avoid recording sensitive\ninformation, to reduce data transfers, or to increase performance.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1262,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1262"
      }
    },
    "functionId-bc8acb98d03e": {
      "name": "functionId",
      "type": "string | undefined",
      "optional": true,
      "description": "Identifier for this function. Used to group telemetry data by function.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1266,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1266"
      }
    },
    "includeRuntimeContext-6654add1ae29": {
      "name": "includeRuntimeContext",
      "type": "IncludedContext<Context>",
      "optional": true,
      "description": "Top-level runtime context properties that should be included in telemetry.\nRuntime context properties are excluded unless they are explicitly set to `true`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1271,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1271"
      }
    },
    "includeToolsContext-37ba709bffa1": {
      "name": "includeToolsContext",
      "type": "IncludedToolsContext<ToolSet>",
      "optional": true,
      "description": "Top-level tool context properties that should be included in telemetry,\nconfigured per tool.\n\nTool context properties are excluded unless they are explicitly set to `true`.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1278,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1278"
      }
    },
    "integrations-a1536c6ae63b": {
      "name": "integrations",
      "type": "Arrayable<Telemetry>",
      "optional": true,
      "description": "Per-call telemetry integrations that receive lifecycle events during generation.\n\nWhen provided, these integrations will take precedence over the globally registered\nintegrations for this call.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1285,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1285"
      }
    },
    "totalMs-57bd0c6a167f": {
      "name": "totalMs",
      "type": "number | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 906,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L906"
      }
    },
    "stepMs-a8aa61ee0eed": {
      "name": "stepMs",
      "type": "number | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 907,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L907"
      }
    },
    "firstChunkMs-4b84e4ffe8d4": {
      "name": "firstChunkMs",
      "type": "number | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 908,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L908"
      }
    },
    "chunkMs-5acccf83b4c8": {
      "name": "chunkMs",
      "type": "number | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 909,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L909"
      }
    },
    "toolMs-5a6ef7b07d8d": {
      "name": "toolMs",
      "type": "number | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 910,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L910"
      }
    },
    "tools-44ecf77b1548": {
      "name": "tools",
      "type": "Partial<Record<`${string}Ms`, number>> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 911,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L911"
      }
    },
    "requestBody-869fbe8e0264": {
      "name": "requestBody",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether to retain the request body in step results.\nThe request body can be large when sending images or files.",
      "tags": [
        {
          "name": "default",
          "text": "false"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4043,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4043"
      }
    },
    "requestMessages-5101387b8ef6": {
      "name": "requestMessages",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether to retain the request messages in step results.\nThe request messages can be large when sending images or files.",
      "tags": [
        {
          "name": "default",
          "text": "false"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4050,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4050"
      }
    },
    "rawChunks-d0d5a5100057": {
      "name": "rawChunks",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether to include raw chunks from the provider in the stream.\n\nWhen enabled, you will receive raw chunks with type 'raw' that contain\nthe unprocessed data from the provider.\n\nThis allows access to cutting-edge provider features not yet wrapped by\nthe AI SDK.",
      "tags": [
        {
          "name": "default",
          "text": "false"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4062,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4062"
      }
    },
    "type-b0c398741b79": {
      "name": "type",
      "type": "string",
      "optional": false,
      "description": "Audio format type, e.g. `audio/pcm`, `audio/pcmu`, or `audio/pcma`.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 10,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L10"
      }
    },
    "rate-a6e6b11b9f0a": {
      "name": "rate",
      "type": "number | undefined",
      "optional": true,
      "description": "Sample rate in Hz. Only applicable for formats that require a rate.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 14,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L14"
      }
    },
    "model-5518afe77c39": {
      "name": "model",
      "type": "string | undefined",
      "optional": true,
      "description": "Provider-specific transcription model.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7737,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7737"
      }
    },
    "language-218928214c32": {
      "name": "language",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional language hint for the input audio.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7741,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7741"
      }
    },
    "prompt-da52d8ba3750": {
      "name": "prompt",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional prompt to guide transcription.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7745,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7745"
      }
    },
    "type-c6048f4bce82": {
      "name": "type",
      "type": "\"server-vad\" | \"semantic-vad\" | \"disabled\"",
      "optional": false,
      "description": "VAD mode. 'server-vad' for automatic detection,\n'semantic-vad' for OpenAI's semantic detection,\n'disabled' to turn off VAD.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7783,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7783"
      }
    },
    "threshold-00821b6c14b4": {
      "name": "threshold",
      "type": "number | undefined",
      "optional": true,
      "description": "VAD activation threshold (0.0-1.0).\nHigher values require louder audio to trigger.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7788,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7788"
      }
    },
    "silenceDurationMs-fe0c443d9b65": {
      "name": "silenceDurationMs",
      "type": "number | undefined",
      "optional": true,
      "description": "How long the user must be silent (in ms) before\nthe server ends the turn.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7793,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7793"
      }
    },
    "prefixPaddingMs-24e48b6a6009": {
      "name": "prefixPaddingMs",
      "type": "number | undefined",
      "optional": true,
      "description": "Amount of audio (in ms) to include before the\ndetected start of speech.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7798,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7798"
      }
    },
    "type-c59a0f8bb722": {
      "name": "type",
      "type": "\"choice\"",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2527,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2527"
      }
    },
    "instructions-39d83af675b4": {
      "name": "instructions",
      "type": "DecisionModelV4Input | null | undefined",
      "optional": true,
      "description": "May be omitted or null when supported by the provider and criteria define the judgment.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2529,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2529"
      }
    },
    "criteria-6a8fa1f52a12": {
      "name": "criteria",
      "type": "Readonly<Record<string, DecisionModelV4Input | null>>",
      "optional": false,
      "description": "Nonempty map of option names to descriptions. Null means no description.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2531,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2531"
      }
    },
    "type-a09f18127cbc": {
      "name": "type",
      "type": "\"score\"",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2533,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2533"
      }
    },
    "instructions-c659f4a95c3a": {
      "name": "instructions",
      "type": "DecisionModelV4Input | null | undefined",
      "optional": true,
      "description": "May be omitted or null when supported by the provider and criteria define the judgment.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2535,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2535"
      }
    },
    "criteria-cde20a9073d8": {
      "name": "criteria",
      "type": "readonly (DecisionModelV4Input | null)[]",
      "optional": false,
      "description": "At least one ordered level, indexed from zero. Providers may require more.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2537,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2537"
      }
    },
    "type-f4a99f4acf8b": {
      "name": "type",
      "type": "\"box\"",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2539,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2539"
      }
    },
    "instructions-faefcf739ed2": {
      "name": "instructions",
      "type": "DecisionModelV4Input | null | undefined",
      "optional": true,
      "description": "May be omitted or null when supported by the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2541,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2541"
      }
    },
    "type-c656a99ead30": {
      "name": "type",
      "type": "\"boolean\"",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2543,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2543"
      }
    },
    "instructions-f7c7b0bcd4c6": {
      "name": "instructions",
      "type": "DecisionModelV4Input | null | undefined",
      "optional": true,
      "description": "May be omitted or null when supported by the provider and criteria define the judgment.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2545,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2545"
      }
    },
    "criteria-f6864df5e94b": {
      "name": "criteria",
      "type": "{ readonly true?: DecisionModelV4Input | null; readonly false?: DecisionModelV4Input | null; } | null | undefined",
      "optional": true,
      "description": "At least one non-null description is required when instructions are absent.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 2547,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L2547"
      }
    },
    "role-bae6ee56871b": {
      "name": "role",
      "type": "\"system\"",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1781,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1781"
      }
    },
    "content-f9355512e4be": {
      "name": "content",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1782,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1782"
      }
    },
    "providerOptions-6162de6b5e8b": {
      "name": "providerOptions",
      "type": "SharedV4ProviderOptions | undefined",
      "optional": true,
      "description": "Additional provider-specific metadata. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1788,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1788"
      }
    },
    "summary-233ba1b92f0f": {
      "name": "summary",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether this message represents a compaction summary of earlier conversation\nhistory. Not forwarded to providers.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1793,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1793"
      }
    },
    "role-27b87489064a": {
      "name": "role",
      "type": "\"user\"",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1851,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1851"
      }
    },
    "content-9347dae189b1": {
      "name": "content",
      "type": "UserContent",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1852,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1852"
      }
    },
    "providerOptions-e62e5f0625b4": {
      "name": "providerOptions",
      "type": "SharedV4ProviderOptions | undefined",
      "optional": true,
      "description": "Additional provider-specific metadata. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1858,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1858"
      }
    },
    "summary-13d74b95edc8": {
      "name": "summary",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether this message represents a compaction summary of earlier conversation\nhistory. Not forwarded to providers.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1863,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1863"
      }
    },
    "role-9beb81851848": {
      "name": "role",
      "type": "\"assistant\"",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1754,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1754"
      }
    },
    "content-5d2041996069": {
      "name": "content",
      "type": "AssistantContent",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1755,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1755"
      }
    },
    "providerOptions-7dceee8fbc05": {
      "name": "providerOptions",
      "type": "SharedV4ProviderOptions | undefined",
      "optional": true,
      "description": "Additional provider-specific metadata. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1761,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1761"
      }
    },
    "summary-cc1595508532": {
      "name": "summary",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether this message represents a compaction summary of earlier conversation\nhistory. Not forwarded to providers.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1766,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1766"
      }
    },
    "role-282f1c59ee05": {
      "name": "role",
      "type": "\"tool\"",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1829,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1829"
      }
    },
    "content-faed31548596": {
      "name": "content",
      "type": "ToolContent",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1830,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1830"
      }
    },
    "providerOptions-d39d92494d0d": {
      "name": "providerOptions",
      "type": "SharedV4ProviderOptions | undefined",
      "optional": true,
      "description": "Additional provider-specific metadata. They are passed through\nto the provider from the AI SDK and enable provider-specific\nfunctionality that can be fully encapsulated in the provider.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1836,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1836"
      }
    },
    "summary-3bebe1d0c1fe": {
      "name": "summary",
      "type": "boolean | undefined",
      "optional": true,
      "description": "Whether this message represents a compaction summary of earlier conversation\nhistory. Not forwarded to providers.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider-utils/dist/index.d.ts",
        "line": 1841,
        "package": "@ai-sdk/provider-utils",
        "version": "5.0.99",
        "url": "https://unpkg.com/@ai-sdk/provider-utils@5.0.99/dist/index.d.ts#L1841"
      }
    },
    "images-83349664fcf9": {
      "name": "images",
      "type": "DataContent[]",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1449,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1449"
      }
    },
    "text-b8d8f995a497": {
      "name": "text",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1450,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1450"
      }
    },
    "mask-98bc1f03d276": {
      "name": "mask",
      "type": "DataContent | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 1451,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L1451"
      }
    },
    "base64-e03ad07770df": {
      "name": "base64",
      "type": "string",
      "optional": false,
      "description": "File as a base64 encoded string.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1297,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1297"
      }
    },
    "uint8Array-7b126d5c294f": {
      "name": "uint8Array",
      "type": "Uint8Array<ArrayBufferLike>",
      "optional": false,
      "description": "File as a Uint8Array.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1301,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1301"
      }
    },
    "text-c96f35b71e9a": {
      "name": "text",
      "type": "string | undefined",
      "optional": true,
      "description": "File decoded as a UTF-8 string. Useful for text-based files such as SVGs.\n\nOptional on the interface in AI SDK v7 for backwards compatibility with\ncustom `GeneratedFile` implementations; always populated on\n`DefaultGeneratedFile` instances returned by the SDK.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1309,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1309"
      }
    },
    "mediaType-9151a86ceb74": {
      "name": "mediaType",
      "type": "string",
      "optional": false,
      "description": "The IANA media type of the file.",
      "tags": [
        {
          "name": "see",
          "text": "https://www.iana.org/assignments/media-types/media-types.xhtml"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1315,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1315"
      }
    },
    "providerMetadata-22e1bc406fbf": {
      "name": "providerMetadata",
      "type": "Record<string, JSONObject> | undefined",
      "optional": true,
      "description": "Provider-specific metadata for this file.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 1319,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L1319"
      }
    },
    "format-4e861efbb5d0": {
      "name": "format",
      "type": "string",
      "optional": false,
      "description": "Audio format of the file (e.g., 'mp3', 'wav', etc.)",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3238,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3238"
      }
    },
    "type-b0c6ce23f7a7": {
      "name": "type",
      "type": "\"function\"",
      "optional": false,
      "description": "The type of the tool (always 'function').",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7688,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7688"
      }
    },
    "name-1ef670d2aedd": {
      "name": "name",
      "type": "string",
      "optional": false,
      "description": "The name of the tool. Unique within the session.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7692,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7692"
      }
    },
    "description-792d988c1eda": {
      "name": "description",
      "type": "string | undefined",
      "optional": true,
      "description": "A description of what the tool does. The model uses this to decide\nwhether to call the tool.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7697,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7697"
      }
    },
    "parameters-9fb8e949ab39": {
      "name": "parameters",
      "type": "JSONSchema7",
      "optional": false,
      "description": "JSON Schema describing the parameters the tool expects.",
      "tags": [],
      "source": {
        "path": "node_modules/@ai-sdk/provider/dist/index.d.ts",
        "line": 7701,
        "package": "@ai-sdk/provider",
        "version": "4.0.43",
        "url": "https://unpkg.com/@ai-sdk/provider@4.0.43/dist/index.d.ts#L7701"
      }
    },
    "name-cc7f0c9853b3": {
      "name": "name",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional name of the output that should be generated.\nUsed by some providers for additional LLM guidance, e.g. via tool or schema name.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4557,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4557"
      }
    },
    "description-36e340f28d0d": {
      "name": "description",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional description of the output that should be generated.\nUsed by some providers for additional LLM guidance, e.g. via tool or schema description.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4562,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4562"
      }
    },
    "minItems-064b82dd0df7": {
      "name": "minItems",
      "type": "number | undefined",
      "optional": true,
      "description": "Optional minimum number of elements to generate.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4584,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4584"
      }
    },
    "maxItems-ab0b7ec1a986": {
      "name": "maxItems",
      "type": "number | undefined",
      "optional": true,
      "description": "Optional maximum number of elements to generate.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4588,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4588"
      }
    },
    "name-73a75cc6995a": {
      "name": "name",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional name of the output that should be generated.\nUsed by some providers for additional LLM guidance, e.g. via tool or schema name.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4593,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4593"
      }
    },
    "description-bdab9139b177": {
      "name": "description",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional description of the output that should be generated.\nUsed by some providers for additional LLM guidance, e.g. via tool or schema description.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4598,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4598"
      }
    },
    "options-97659bf6f8a7": {
      "name": "options",
      "type": "string[]",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4625,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4625"
      }
    },
    "name-a29bf0f743e8": {
      "name": "name",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional name of the output that should be generated.\nUsed by some providers for additional LLM guidance, e.g. via tool or schema name.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4630,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4630"
      }
    },
    "description-652d67b902a9": {
      "name": "description",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional description of the output that should be generated.\nUsed by some providers for additional LLM guidance, e.g. via tool or schema description.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4635,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4635"
      }
    },
    "name-9de9f035f088": {
      "name": "name",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional name of the output that should be generated.\nUsed by some providers for additional LLM guidance, e.g. via tool or schema name.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4651,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4651"
      }
    },
    "description-92d643953ff5": {
      "name": "description",
      "type": "string | undefined",
      "optional": true,
      "description": "Optional description of the output that should be generated.\nUsed by some providers for additional LLM guidance, e.g. via tool or schema description.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
        "line": 4656,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4656"
      }
    },
    "blockStart-2d9e8e293c8e": {
      "name": "blockStart",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 128,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L128"
      }
    },
    "blockEnd-92457faa33e6": {
      "name": "blockEnd",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 129,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L129"
      }
    },
    "variableStart-2604c83110e3": {
      "name": "variableStart",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 130,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L130"
      }
    },
    "variableEnd-c69d53ced37c": {
      "name": "variableEnd",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 131,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L131"
      }
    },
    "commentStart-d075610c694f": {
      "name": "commentStart",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 132,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L132"
      }
    },
    "commentEnd-15c1f3fdf84e": {
      "name": "commentEnd",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 133,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L133"
      }
    },
    "useCache-dfe9d6549f5e": {
      "name": "useCache",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 121,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L121"
      }
    },
    "async-4c6c34746bff": {
      "name": "async",
      "type": "boolean | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/cascada-engine/dist/types/index.d.ts",
        "line": 122,
        "package": "cascada-engine",
        "version": "0.7.0",
        "url": "https://unpkg.com/cascada-engine@0.7.0/dist/types/index.d.ts#L122"
      }
    },
    "sampleRate-e218b27f2dde": {
      "name": "sampleRate",
      "type": "number",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/audio/pcm.ts"
      }
    },
    "channels-be4c78da1440": {
      "name": "channels",
      "type": "number",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/audio/pcm.ts"
      }
    },
    "encoding-eb246eac9517": {
      "name": "encoding",
      "type": "\"pcm_u8\" | \"pcm_s16le\" | \"pcm_s24le\" | \"pcm_s32le\" | \"pcm_f32le\" | \"pcm_f64le\" | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/audio/pcm.ts"
      }
    },
    "track-98df75e50d51": {
      "name": "track",
      "type": "number | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "format-73ad4ac5e40e": {
      "name": "format",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "options-0d1056e36318": {
      "name": "options",
      "type": "Record<string, string | number | bigint | boolean | null | undefined> | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "alternatives-59b9f94fb784": {
      "name": "alternatives",
      "type": "readonly FileAudioFormat[] | undefined",
      "optional": true,
      "description": "Additional accepted formats that may be copied; otherwise convert to the primary format.",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "maxBytes-fca8f7c77776": {
      "name": "maxBytes",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum completed encoded file size in bytes, including its container headers.",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "maxDurationSeconds-f26f5bb9cf39": {
      "name": "maxDurationSeconds",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum selected/encoded audio duration in seconds, including codec padding.",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "format-3830762ed05e": {
      "name": "format",
      "type": "string",
      "optional": false,
      "description": "Use wav, flac, ogg, opus, mp3, mp4, ipod, adts or webm for file transcription.",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "codec-1ed700c3b786": {
      "name": "codec",
      "type": "string",
      "optional": false,
      "description": "Native audio encoder name; also identifies compatible source audio for copying.",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "rate-1a21e41da923": {
      "name": "rate",
      "type": "number | undefined",
      "optional": true,
      "description": "Required sample rate in Hz; omit to preserve the source rate where the encoder supports it.",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "channels-bc7a34f98268": {
      "name": "channels",
      "type": "number | undefined",
      "optional": true,
      "description": "Required channel count; omit to preserve the source channel layout where supported.",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "sampleFormat-44a58aaa5de6": {
      "name": "sampleFormat",
      "type": "string | undefined",
      "optional": true,
      "description": "Native sample format name, such as s16 or s32; omit for the encoder's native choice.",
      "tags": [],
      "source": {
        "path": "src/audio/preparation.ts"
      }
    },
    "type-b01065b85b3f": {
      "name": "type",
      "type": "\"text\"",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3355,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3355"
      }
    },
    "text-5bdaefdff998": {
      "name": "text",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3356,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3356"
      }
    },
    "voice-9fa09d57c333": {
      "name": "voice",
      "type": "string | undefined",
      "optional": true,
      "description": "The voice that speaks this part (provider-specific, like the call's\n`voice`). Single-voice providers reject a voice that differs from the\ncall's voice.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3362,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3362"
      }
    },
    "providerOptions-b2b0c85be5f9": {
      "name": "providerOptions",
      "type": "SharedV4ProviderOptions | undefined",
      "optional": true,
      "description": "Additional provider-specific options for this part.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3366,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3366"
      }
    },
    "token-6801bb93d67f": {
      "name": "token",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4474,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4474"
      }
    },
    "session-aedb2b5c101b": {
      "name": "session",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4480,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4480"
      }
    },
    "provider-b7a4a3ac0c3d": {
      "name": "provider",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4486,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4486"
      }
    },
    "websocket-8e7e2325b581": {
      "name": "websocket",
      "type": "string",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4492,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4492"
      }
    },
    "protocols-ee42b0596fed": {
      "name": "protocols",
      "type": "string[] | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4493,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4493"
      }
    },
    "status-6503e7aea652": {
      "name": "status",
      "type": "RealtimeStatus",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4463,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4463"
      }
    },
    "messages-3306fd98bb97": {
      "name": "messages",
      "type": "UIMessage<unknown, UIDataTypes, UITools>[]",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4464,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4464"
      }
    },
    "events-fbbb50152047": {
      "name": "events",
      "type": "RealtimeModelV4ServerEvent[]",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4465,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4465"
      }
    },
    "isCapturing-404bf13ee869": {
      "name": "isCapturing",
      "type": "boolean",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4466,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4466"
      }
    },
    "isPlaying-d49e12934984": {
      "name": "isPlaying",
      "type": "boolean",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4467,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4467"
      }
    },
    "session-b81bf0bafd26": {
      "name": "session",
      "type": "RealtimeSessionState | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 4468,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L4468"
      }
    },
    "image-40caf39c7b6d": {
      "name": "image",
      "type": "DataContent",
      "optional": false,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3550,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3550"
      }
    },
    "text-6f9ede334a11": {
      "name": "text",
      "type": "string | undefined",
      "optional": true,
      "description": "",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3551,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3551"
      }
    },
    "intervalMs-022e326625e7": {
      "name": "intervalMs",
      "type": "number | undefined",
      "optional": true,
      "description": "Interval between status checks in milliseconds.",
      "tags": [
        {
          "name": "default",
          "text": "5000"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3567,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3567"
      }
    },
    "timeoutMs-61cafed1d316": {
      "name": "timeoutMs",
      "type": "number | undefined",
      "optional": true,
      "description": "Maximum time to wait for completion in milliseconds.",
      "tags": [
        {
          "name": "default",
          "text": "600000 (10 minutes)"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3573,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3573"
      }
    },
    "delay-ce52ba4f1de8": {
      "name": "delay",
      "type": "((delayInMs: number, options?: { abortSignal?: AbortSignal; }) => PromiseLike<void>) | undefined",
      "optional": true,
      "description": "Custom delay implementation for polling intervals and webhook timeouts.\nThis can be used with durable workflow sleep functions.",
      "tags": [
        {
          "name": "default",
          "text": "the built-in timer-based delay"
        }
      ],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3580,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3580"
      }
    },
    "image-29a0d5b75a04": {
      "name": "image",
      "type": "DataContent",
      "optional": false,
      "description": "The image for this frame.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3639,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3639"
      }
    },
    "frameType-366b7aee79b2": {
      "name": "frameType",
      "type": "VideoModelV4FrameType",
      "optional": false,
      "description": "Which frame this image represents.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3643,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3643"
      }
    },
    "data-d62b4c2b3461": {
      "name": "data",
      "type": "DataContent",
      "optional": false,
      "description": "The reference image or video.",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3655,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3655"
      }
    },
    "mediaType-60c06d69aa09": {
      "name": "mediaType",
      "type": "string | undefined",
      "optional": true,
      "description": "The media type of the reference (e.g. 'image/png',\n'video/mp4').",
      "tags": [],
      "source": {
        "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
        "line": 3660,
        "package": "ai",
        "version": "7.1.21",
        "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3660"
      }
    }
  },
  "details": {
    "Telemetry": {
      "type": "Telemetry",
      "variants": [
        {
          "type": "Telemetry",
          "shape": "Telemetry:0"
        }
      ]
    },
    "Timeout": {
      "type": "Timeout",
      "variants": [
        {
          "type": "number",
          "shape": "Timeout:0"
        },
        {
          "type": "{ totalMs?: number; stepMs?: number; firstChunkMs?: number; chunkMs?: number; toolMs?: number; tools?: Partial<Record<`${string}Ms`, number>> | undefined; }",
          "shape": "Timeout:1"
        }
      ]
    },
    "StreamInclude": {
      "type": "import(\"ai\").StreamTextInclude",
      "variants": [
        {
          "type": "import(\"ai\").StreamTextInclude",
          "shape": "StreamInclude:0"
        }
      ]
    },
    "AudioFormat": {
      "type": "import(\"@ai-sdk/provider\").SharedV4AudioFormat",
      "variants": [
        {
          "type": "import(\"@ai-sdk/provider\").SharedV4AudioFormat",
          "shape": "AudioFormat:0"
        }
      ]
    },
    "SessionTranscription": {
      "type": "{ model?: string; language?: string; prompt?: string; }",
      "variants": [
        {
          "type": "{ model?: string; language?: string; prompt?: string; }",
          "shape": "SessionTranscription:0"
        }
      ]
    },
    "TurnDetection": {
      "type": "TurnDetection",
      "variants": [
        {
          "type": "null",
          "shape": "TurnDetection:0"
        },
        {
          "type": "{ type: \"server-vad\" | \"semantic-vad\" | \"disabled\"; threshold?: number; silenceDurationMs?: number; prefixPaddingMs?: number; }",
          "shape": "TurnDetection:1"
        }
      ]
    },
    "DecisionQuestion": {
      "type": "import(\"ai\").Experimental_DecisionQuestion",
      "variants": [
        {
          "type": "{ readonly type: \"choice\"; readonly instructions?: import(\"@ai-sdk/provider\").Experimental_DecisionModelV4Input | null; readonly criteria: Readonly<Record<string, import(\"@ai-sdk/provider\").Experimental_DecisionModelV4Input | null>>; }",
          "shape": "DecisionQuestion:0"
        },
        {
          "type": "{ readonly type: \"score\"; readonly instructions?: import(\"@ai-sdk/provider\").Experimental_DecisionModelV4Input | null; readonly criteria: readonly (import(\"@ai-sdk/provider\").Experimental_DecisionModelV4Input | null)[]; }",
          "shape": "DecisionQuestion:1"
        },
        {
          "type": "{ readonly type: \"box\"; readonly instructions?: import(\"@ai-sdk/provider\").Experimental_DecisionModelV4Input | null; }",
          "shape": "DecisionQuestion:2"
        },
        {
          "type": "{ readonly type: \"boolean\"; readonly instructions?: import(\"@ai-sdk/provider\").Experimental_DecisionModelV4Input | null; readonly criteria?: { readonly true?: import(\"@ai-sdk/provider\").Experimental_DecisionModelV4Input | null; readonly false?: import(\"@ai-sdk/provider\").Experimental_DecisionModelV4Input | null; } | null; }",
          "shape": "DecisionQuestion:3"
        }
      ]
    },
    "ModelMessage": {
      "type": "import(\"ai\").ModelMessage",
      "variants": [
        {
          "type": "import(\"ai\").SystemModelMessage",
          "shape": "ModelMessage:0"
        },
        {
          "type": "import(\"ai\").UserModelMessage",
          "shape": "ModelMessage:1"
        },
        {
          "type": "import(\"ai\").AssistantModelMessage",
          "shape": "ModelMessage:2"
        },
        {
          "type": "import(\"ai\").ToolModelMessage",
          "shape": "ModelMessage:3"
        }
      ]
    },
    "ImagePrompt": {
      "type": "{ images: Array<import(\"ai\").DataContent>; text?: string; mask?: import(\"ai\").DataContent; }",
      "variants": [
        {
          "type": "{ images: Array<import(\"ai\").DataContent>; text?: string; mask?: import(\"ai\").DataContent; }",
          "shape": "ImagePrompt:0"
        }
      ]
    },
    "GeneratedFile": {
      "type": "import(\"ai\").GeneratedFile",
      "variants": [
        {
          "type": "import(\"ai\").GeneratedFile",
          "shape": "GeneratedFile:0"
        }
      ]
    },
    "GeneratedAudioFile": {
      "type": "import(\"ai\").GeneratedAudioFile",
      "variants": [
        {
          "type": "import(\"ai\").GeneratedAudioFile",
          "shape": "GeneratedAudioFile:0"
        }
      ]
    },
    "RealtimeToolDefinition": {
      "type": "import(\"@ai-sdk/provider\").Experimental_RealtimeModelV4ToolDefinition",
      "variants": [
        {
          "type": "import(\"@ai-sdk/provider\").Experimental_RealtimeModelV4ToolDefinition",
          "shape": "RealtimeToolDefinition:0"
        }
      ]
    },
    "OutputObject": {
      "type": "{ schema: never; name?: string; description?: string; }",
      "variants": [
        {
          "type": "{ schema: never; name?: string; description?: string; }",
          "shape": "OutputObject:0"
        }
      ]
    },
    "OutputArray": {
      "type": "{ element: never; minItems?: number; maxItems?: number; name?: string; description?: string; }",
      "variants": [
        {
          "type": "{ element: never; minItems?: number; maxItems?: number; name?: string; description?: string; }",
          "shape": "OutputArray:0"
        }
      ]
    },
    "OutputChoice": {
      "type": "{ options: string[]; name?: string; description?: string; }",
      "variants": [
        {
          "type": "{ options: string[]; name?: string; description?: string; }",
          "shape": "OutputChoice:0"
        }
      ]
    },
    "OutputJSON": {
      "type": "{ name?: string; description?: string; }",
      "variants": [
        {
          "type": "{ name?: string; description?: string; }",
          "shape": "OutputJSON:0"
        }
      ]
    },
    "RenderTags": {
      "type": "{ blockStart?: string | undefined; blockEnd?: string | undefined; variableStart?: string | undefined; variableEnd?: string | undefined; commentStart?: string | undefined; commentEnd?: string | undefined; }",
      "variants": [
        {
          "type": "{ blockStart?: string | undefined; blockEnd?: string | undefined; variableStart?: string | undefined; variableEnd?: string | undefined; commentStart?: string | undefined; commentEnd?: string | undefined; }",
          "shape": "RenderTags:0"
        }
      ]
    },
    "RenderWeb": {
      "type": "{ useCache?: boolean | undefined; async?: boolean | undefined; }",
      "variants": [
        {
          "type": "{ useCache?: boolean | undefined; async?: boolean | undefined; }",
          "shape": "RenderWeb:0"
        }
      ]
    },
    "PcmSourceFormat": {
      "type": "import(\"../src/audio/pcm.js\").PcmSourceFormat",
      "variants": [
        {
          "type": "import(\"../src/audio/pcm.js\").PcmSourceFormat",
          "shape": "PcmSourceFormat:0"
        }
      ]
    },
    "MediaSettings": {
      "type": "import(\"../src/audio/preparation.js\").MediaSettings",
      "variants": [
        {
          "type": "import(\"../src/audio/preparation.js\").MediaSettings",
          "shape": "MediaSettings:0"
        }
      ]
    },
    "FileAudioTarget": {
      "type": "import(\"../src/audio/preparation.js\").FileAudioTarget",
      "variants": [
        {
          "type": "import(\"../src/audio/preparation.js\").FileAudioTarget",
          "shape": "FileAudioTarget:0"
        }
      ]
    },
    "FileAudioFormat": {
      "type": "import(\"../src/audio/preparation.js\").FileAudioFormat",
      "variants": [
        {
          "type": "import(\"../src/audio/preparation.js\").FileAudioFormat",
          "shape": "FileAudioFormat:0"
        }
      ]
    },
    "SpeechAudioFormat": {
      "type": "import(\"@ai-sdk/provider\").SharedV4AudioFormat",
      "variants": [
        {
          "type": "import(\"@ai-sdk/provider\").SharedV4AudioFormat",
          "shape": "SpeechAudioFormat:0"
        }
      ]
    },
    "SpeechTextPart": {
      "type": "import(\"ai\").Experimental_SpeechTextPart",
      "variants": [
        {
          "type": "import(\"ai\").Experimental_SpeechTextPart",
          "shape": "SpeechTextPart:0"
        }
      ]
    },
    "VoiceClientApi": {
      "type": "{ token: string; session?: never; websocket?: never; protocols?: never; provider?: never; } | { session: string; token?: never; websocket?: never; protocols?: never; provider?: never; } | { provider: string; token?: never; session?: never; websocket?: never; protocols?: never; } | { websocket: string; protocols?: string[]; token?: never; session?: never; provider?: never; }",
      "variants": [
        {
          "type": "{ token: string; session?: never; websocket?: never; protocols?: never; provider?: never; }",
          "shape": "VoiceClientApi:0"
        },
        {
          "type": "{ session: string; token?: never; websocket?: never; protocols?: never; provider?: never; }",
          "shape": "VoiceClientApi:1"
        },
        {
          "type": "{ provider: string; token?: never; session?: never; websocket?: never; protocols?: never; }",
          "shape": "VoiceClientApi:2"
        },
        {
          "type": "{ websocket: string; protocols?: string[]; token?: never; session?: never; provider?: never; }",
          "shape": "VoiceClientApi:3"
        }
      ]
    },
    "VoiceClientSnapshot": {
      "type": "Readonly<import(\"ai\").Experimental_RealtimeState>",
      "variants": [
        {
          "type": "Readonly<import(\"ai\").Experimental_RealtimeState>",
          "shape": "VoiceClientSnapshot:0"
        }
      ]
    },
    "VoiceClientSessionConfig": {
      "type": "import(\"@ai-sdk/provider\").Experimental_RealtimeModelV4SessionConfig",
      "variants": [
        {
          "type": "import(\"@ai-sdk/provider\").Experimental_RealtimeModelV4SessionConfig",
          "shape": "VoiceClientSessionConfig:0"
        }
      ]
    },
    "VideoPrompt": {
      "type": "{ image: import(\"ai\").DataContent; text?: string; }",
      "variants": [
        {
          "type": "{ image: import(\"ai\").DataContent; text?: string; }",
          "shape": "VideoPrompt:0"
        }
      ]
    },
    "VideoPoll": {
      "type": "{ intervalMs?: number; timeoutMs?: number; delay?: (delayInMs: number, options?: { abortSignal?: AbortSignal; }) => PromiseLike<void>; }",
      "variants": [
        {
          "type": "{ intervalMs?: number; timeoutMs?: number; delay?: (delayInMs: number, options?: { abortSignal?: AbortSignal; }) => PromiseLike<void>; }",
          "shape": "VideoPoll:0"
        }
      ]
    },
    "VideoFrame": {
      "type": "{ image: import(\"ai\").DataContent; frameType: import(\"@ai-sdk/provider\").Experimental_VideoModelV4FrameType; }",
      "variants": [
        {
          "type": "{ image: import(\"ai\").DataContent; frameType: import(\"@ai-sdk/provider\").Experimental_VideoModelV4FrameType; }",
          "shape": "VideoFrame:0"
        }
      ]
    },
    "VideoReference": {
      "type": "{ data: import(\"ai\").DataContent; mediaType?: string; }",
      "variants": [
        {
          "type": "{ data: import(\"ai\").DataContent; mediaType?: string; }",
          "shape": "VideoReference:0"
        }
      ]
    }
  },
  "documentation": {
    "Decision_result": {
      "answers": {
        "description": "One typed answer per question ID, with literal Choice option inference.",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/01-ai-sdk-core/14-decide.mdx",
          "line": 71,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/01-ai-sdk-core/14-decide.mdx#L12",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-core/decide"
        }
      },
      "usage": {
        "description": "`inputTokens`, `outputTokens`, and `totalTokens`, each possibly undefined.",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/01-ai-sdk-core/14-decide.mdx",
          "line": 72,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/01-ai-sdk-core/14-decide.mdx#L12",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-core/decide"
        }
      },
      "warnings": {
        "description": "Provider warnings, also passed to the SDK warning logger.",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/01-ai-sdk-core/14-decide.mdx",
          "line": 73,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/01-ai-sdk-core/14-decide.mdx#L12",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-core/decide"
        }
      },
      "rounding": {
        "description": "Optional provider-declared decimal precision for probabilities and scores.",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/01-ai-sdk-core/14-decide.mdx",
          "line": 74,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/01-ai-sdk-core/14-decide.mdx#L12",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-core/decide"
        }
      },
      "providerMetadata": {
        "description": "Optional provider-specific metadata.",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/01-ai-sdk-core/14-decide.mdx",
          "line": 75,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/01-ai-sdk-core/14-decide.mdx#L12",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-core/decide"
        }
      },
      "response": {
        "description": "Timestamp, model ID, and optional response ID, headers, and body.",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/01-ai-sdk-core/14-decide.mdx",
          "line": 76,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/01-ai-sdk-core/14-decide.mdx#L12",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-core/decide"
        }
      }
    },
    "OutputObject:0": {},
    "OutputArray:0": {},
    "OutputChoice:0": {
      "options": {
        "description": "The available choices.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/parse-partial-json-40146110.d.ts",
          "line": 4624,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/parse-partial-json-40146110.d.ts#L4624"
        }
      }
    },
    "OutputJSON:0": {},
    "SpeechGenerator_result": {
      "usage": {
        "description": "Usage information reported for the call, if available.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 3391,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3391"
        },
        "descriptionOrigin": "ai"
      },
      "warnings": {
        "description": "Warnings for the call, e.g. unsupported settings.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 3395,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3395"
        },
        "descriptionOrigin": "ai"
      },
      "responses": {
        "description": "Response metadata.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 3399,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3399"
        },
        "descriptionOrigin": "ai"
      },
      "providerMetadata": {
        "description": "Additional provider-specific metadata.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 3403,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3403"
        },
        "descriptionOrigin": "ai"
      },
      "audioStream": {
        "description": "Stream of audio bytes in generation order.\n\n`audioStream` and `fullStream` share one live stream: only one of them\ncan be accessed, and only once. Access it before any result promise;\naccessing a result promise first consumes the stream internally.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 3411,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3411"
        },
        "descriptionOrigin": "ai"
      },
      "fullStream": {
        "description": "Full stream of speech parts (audio, raw, and error parts).\n\n`audioStream` and `fullStream` share one live stream: only one of them\ncan be accessed, and only once. Access it before any result promise;\naccessing a result promise first consumes the stream internally.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 3419,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L3419"
        },
        "descriptionOrigin": "ai"
      }
    },
    "Translator_result": {
      "sourceText": {
        "description": "The final source-language transcript of the input audio.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 5367,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5367"
        },
        "descriptionOrigin": "ai"
      },
      "translationText": {
        "description": "The final translated text in the target language.\n\nMay resolve to an empty string for providers that produce only audio\noutput.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 5374,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5374"
        },
        "descriptionOrigin": "ai"
      },
      "durationInSeconds": {
        "description": "The duration of the source audio in seconds, if available.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 5378,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5378"
        },
        "descriptionOrigin": "ai"
      },
      "usage": {
        "description": "Usage information for the translation call, if reported by the provider.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 5382,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5382"
        },
        "descriptionOrigin": "ai"
      },
      "warnings": {
        "description": "Warnings for the call, e.g. unsupported settings.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 5386,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5386"
        },
        "descriptionOrigin": "ai"
      },
      "response": {
        "description": "Response metadata.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 5390,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5390"
        },
        "descriptionOrigin": "ai"
      },
      "providerMetadata": {
        "description": "Additional provider-specific metadata.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 5394,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5394"
        },
        "descriptionOrigin": "ai"
      },
      "fullStream": {
        "description": "Full stream of translation parts.\n\nThis is a single-consumer live stream and can only be accessed once.\nAccess it before any result promise when both stream parts and final\nresults are needed; accessing a result promise first consumes the stream\ninternally and makes `fullStream` unavailable.",
        "descriptionSource": {
          "path": "node_modules/ai/dist/index-4ec6fb9b.d.ts",
          "line": 5403,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/dist/index-4ec6fb9b.d.ts#L5403"
        },
        "descriptionOrigin": "ai"
      }
    },
    "VoiceAgentClient_config": {
      "model": {
        "description": "The realtime model to connect to.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 269,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L269",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "api": {
        "description": "Choose one supported connection mechanism: token setup, a WebSocket relay, a WebRTC SDP endpoint, or a provider-managed session endpoint. Conversation semantics and connection capabilities are independent.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 275,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L275",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "sessionConfig": {
        "description": "Provider-neutral session configuration, such as instructions, voice, audio formats, input audio transcription, turn detection, tools, and providerOptions.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 324,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L324",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "sampleRate": {
        "description": "Default audio sample rate used when inputAudioFormat.rate or outputAudioFormat.rate is not specified. Defaults to 24000.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 331,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L331",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "maxEvents": {
        "description": "Maximum number of provider events to keep in the events array. Defaults to 500.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 338,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L338",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "startupTimeoutMs": {
        "description": "Readiness deadline, including transport setup. Defaults to 30000.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 345,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L345",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "closeTimeoutMs": {
        "description": "Deadline for confirmed provider finalization after graceful close. Defaults to 15000.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 352,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L352",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "rtcDisconnectTimeoutMs": {
        "description": "WebRTC peer disconnect recovery grace period. Defaults to 5000. Failed ICE terminates immediately.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 359,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L359",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "maxPlaybackBufferSeconds": {
        "description": "Continuous WebSocket PCM playback budget before reporting a recoverable gap and pausing playback. Defaults to 2. Unsupported with WebRTC.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 366,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L366",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onToolCall": {
        "description": "Turn-based tools only. Return a value to automatically submit it as tool output, or return undefined and call addToolOutput manually later. Live client delegations are application-handled through session metadata and events.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 373,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L373",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onEvent": {
        "description": "Called for every normalized realtime server event.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 379,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L379",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onError": {
        "description": "Called when the realtime session encounters an error.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 385,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L385",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      }
    },
    "VoiceAgentClient_settings": {
      "model": {
        "description": "The realtime model to connect to.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 269,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L269",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "api": {
        "description": "Choose one supported connection mechanism: token setup, a WebSocket relay, a WebRTC SDP endpoint, or a provider-managed session endpoint. Conversation semantics and connection capabilities are independent.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 275,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L275",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "sessionConfig": {
        "description": "Provider-neutral session configuration, such as instructions, voice, audio formats, input audio transcription, turn detection, tools, and providerOptions.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 324,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L324",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "sampleRate": {
        "description": "Default audio sample rate used when inputAudioFormat.rate or outputAudioFormat.rate is not specified. Defaults to 24000.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 331,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L331",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "maxEvents": {
        "description": "Maximum number of provider events to keep in the events array. Defaults to 500.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 338,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L338",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "startupTimeoutMs": {
        "description": "Readiness deadline, including transport setup. Defaults to 30000.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 345,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L345",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "closeTimeoutMs": {
        "description": "Deadline for confirmed provider finalization after graceful close. Defaults to 15000.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 352,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L352",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "rtcDisconnectTimeoutMs": {
        "description": "WebRTC peer disconnect recovery grace period. Defaults to 5000. Failed ICE terminates immediately.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 359,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L359",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "maxPlaybackBufferSeconds": {
        "description": "Continuous WebSocket PCM playback budget before reporting a recoverable gap and pausing playback. Defaults to 2. Unsupported with WebRTC.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 366,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L366",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onToolCall": {
        "description": "Turn-based tools only. Return a value to automatically submit it as tool output, or return undefined and call addToolOutput manually later. Live client delegations are application-handled through session metadata and events.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 373,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L373",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onEvent": {
        "description": "Called for every normalized realtime server event.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 379,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L379",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onError": {
        "description": "Called when the realtime session encounters an error.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 385,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L385",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      }
    },
    "VoiceAgentClient_native": {
      "model": {
        "description": "The realtime model to connect to.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 269,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L269",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "api": {
        "description": "Choose one supported connection mechanism: token setup, a WebSocket relay, a WebRTC SDP endpoint, or a provider-managed session endpoint. Conversation semantics and connection capabilities are independent.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 275,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L275",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "sessionConfig": {
        "description": "Provider-neutral session configuration, such as instructions, voice, audio formats, input audio transcription, turn detection, tools, and providerOptions.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 324,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L324",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "sampleRate": {
        "description": "Default audio sample rate used when inputAudioFormat.rate or outputAudioFormat.rate is not specified. Defaults to 24000.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 331,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L331",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "maxEvents": {
        "description": "Maximum number of provider events to keep in the events array. Defaults to 500.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 338,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L338",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "startupTimeoutMs": {
        "description": "Readiness deadline, including transport setup. Defaults to 30000.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 345,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L345",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "closeTimeoutMs": {
        "description": "Deadline for confirmed provider finalization after graceful close. Defaults to 15000.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 352,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L352",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "rtcDisconnectTimeoutMs": {
        "description": "WebRTC peer disconnect recovery grace period. Defaults to 5000. Failed ICE terminates immediately.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 359,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L359",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "maxPlaybackBufferSeconds": {
        "description": "Continuous WebSocket PCM playback budget before reporting a recoverable gap and pausing playback. Defaults to 2. Unsupported with WebRTC.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 366,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L366",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onToolCall": {
        "description": "Turn-based tools only. Return a value to automatically submit it as tool output, or return undefined and call addToolOutput manually later. Live client delegations are application-handled through session metadata and events.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 373,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L373",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onEvent": {
        "description": "Called for every normalized realtime server event.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 379,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L379",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onError": {
        "description": "Called when the realtime session encounters an error.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 385,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L385",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      }
    },
    "VoiceAgentClient_result": {
      "onError": {
        "description": "Called when the realtime session encounters an error.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 385,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L385",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onToolCall": {
        "description": "Turn-based tools only. Return a value to automatically submit it as tool output, or return undefined and call addToolOutput manually later. Live client delegations are application-handled through session metadata and events.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 373,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L373",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "onEvent": {
        "description": "Called for every normalized realtime server event.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 379,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L379",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "connect": {
        "description": "Starts the selected connection. Continuous Live and Mistral sessions acquire microphone audio by default; capture: false opts out. Supplied tracks remain caller-owned on these paths. The zero-argument overload remains usable as an event handler.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 432,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L432",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "disconnect": {
        "description": "Immediately releases transports and owned media. Provider-owned transports initiate server cleanup without awaiting it. Preserves latest usage as unconfirmed unless a terminal provider event was received.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 444,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L444",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "close": {
        "description": "Stops capture/submissions and waits for bounded graceful finalization where supported. Provider-owned transports await session cleanup. For Live, inspect session.finalization for usage confirmation; models without acknowledged close disconnect immediately.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 438,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L438",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "sendEvent": {
        "description": "Sends a normalized command in order. Resolves on local serialization/submission, not provider acceptance. Validation can throw synchronously; asynchronous send failures reject and are reported through onError. Live context/results use context-append with a known client delegation ID or null.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 456,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L456",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "sendTextMessage": {
        "description": "Turn-based only: sends user text and requests a response. Continuous Live sessions reject this control. The application owns its text conversation and supplies Live context through sendEvent.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 462,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L462",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "sendAudio": {
        "description": "Sends a base64-encoded audio chunk to the provider input audio buffer over WebSocket. WebRTC uses media tracks and rejects JSON audio commands.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 468,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L468",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "commitAudio": {
        "description": "Turn-based only: commits the provider input audio buffer.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 473,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L473",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "clearAudioBuffer": {
        "description": "Turn-based only: clears the provider input audio buffer.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 478,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L478",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "requestResponse": {
        "description": "Turn-based only: requests a new model response.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 483,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L483",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "cancelResponse": {
        "description": "Turn-based only: cancels the active model response.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 488,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L488",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "addToolOutput": {
        "description": "Turn-based only: submits a tool result back to the realtime provider. Continuous Live sessions reject this control; append application-handled client delegation results with sendEvent instead.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 450,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L450",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "startAudioCapture": {
        "description": "Starts or replaces capture with the supplied MediaStream. Live paths borrow tracks; the existing legacy capture API retains ownership of its supplied stream. Async attachment failures are reported through onError.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 494,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L494",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "resumeAudioCapture": {
        "description": "Restarts capture, reusing a supplied Live stream or acquiring a fresh SDK-owned microphone. Does not reconnect the provider.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 506,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L506",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "stopAudioCapture": {
        "description": "Stops local capture and releases SDK-owned microphone tracks. Caller-owned Live tracks are only detached. Does not change the provider input-mute state.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 500,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L500",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "stopPlayback": {
        "description": "Stops queued model audio playback.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 511,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L511",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "resumePlayback": {
        "description": "Retries browser playback after interruption, suspension, or buffer overflow. Discarded stale audio is not replayed.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 517,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L517",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      }
    },
    "VoiceClientApi:0": {
      "token": {
        "description": "The setup endpoint that returns an Experimental_RealtimeSetupResponse.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 285,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L285",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      }
    },
    "VoiceClientApi:1": {
      "session": {
        "description": "Application WebRTC setup endpoint. Accepts JSON { sdp, sessionConfig } and returns JSON { sdp, sessionId }.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 292,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L292",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      }
    },
    "VoiceClientApi:2": {
      "provider": {
        "description": "Application endpoint for a provider-owned transport. Mistral uses POST to create a session and DELETE with a sessionId query parameter to close it.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 299,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L299",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      }
    },
    "VoiceClientApi:3": {
      "websocket": {
        "description": "Application-owned raw-protocol relay URL. Use wss in production; never put provider credentials in the URL.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 306,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L306",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "protocols": {
        "description": "Optional relay subprotocols, supported only with websocket.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 313,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L313",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      }
    },
    "VoiceClientSnapshot:0": {
      "status": {
        "description": "The current connection status.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 397,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L397",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "messages": {
        "description": "Messages assembled from turn-based response text, transcript, and tool events. Continuous Live transcript fragments are exposed separately through session.transcripts.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 403,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L403",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "events": {
        "description": "Recent normalized provider events for inspection or debug UI.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 409,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L409",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "isCapturing": {
        "description": "Capture state observed through SDK controls and events on the selected audio track. External changes to borrowed tracks may require an explicit refresh; see Capture ownership.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 415,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L415",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "isPlaying": {
        "description": "Whether model audio playback is active.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 420,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L420",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      },
      "session": {
        "description": "Session lifecycle metadata where supported: sessionId, transcript fragments, client delegation metadata, cumulative voice usage, input mute, terminationReason, and pending/confirmed/unconfirmed finalization. Transcript fragments may overlap or arrive late; they are not complete turns.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx",
          "line": 426,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/02-ai-sdk-ui/05-use-realtime.mdx#L426",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime"
        }
      }
    },
    "VideoPrompt:0": {
      "image": {
        "description": "Input image for image-to-video generation. Can be a URL string, base64-encoded string, a `Uint8Array`, an `ArrayBuffer`, or a `Buffer`.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/01-ai-sdk-core/13-generate-video.mdx",
          "line": 64,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/01-ai-sdk-core/13-generate-video.mdx#L64",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-video"
        }
      },
      "text": {
        "description": "The text prompt.",
        "descriptionOrigin": "ai",
        "descriptionSource": {
          "path": "node_modules/ai/docs/07-reference/01-ai-sdk-core/13-generate-video.mdx",
          "line": 69,
          "package": "ai",
          "version": "7.1.21",
          "url": "https://unpkg.com/ai@7.1.21/docs/07-reference/01-ai-sdk-core/13-generate-video.mdx#L69",
          "documentation": "https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-video"
        }
      }
    }
  }
};
