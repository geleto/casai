import { has } from './shared.js';

export default function render(options) {
  const named = has(options, 'viaBackend');
  const properties = named ? ['model', 'sessionConfig'] : ['model', 'api', 'sessionConfig'];
  const start = named ? `import { viaBackend, VoiceAgentClient } from 'casai/client';
import { openAIRealtime } from 'casai/client/openai';

const models = viaBackend({ adapters: [openAIRealtime] });

export async function prepareVoiceSupportClient() {
  const voiceSupport = VoiceAgentClient({
    model: models.realtime('support'),` : `import { VoiceAgentClient } from 'casai/client';
import type { Experimental_RealtimeModel } from 'ai';

export async function prepareVoiceSupportClient(
  model: Experimental_RealtimeModel,
) {
  const voiceSupport = VoiceAgentClient({
    model,
    // Your route authenticates the user and calls VoiceAgentBackend.
    api: { token: '/api/voice/setup' },`;
  return {
    configuration: { component: 'VoiceAgentClient', factory: 'VoiceAgentClient', variable: 'voiceSupport', properties },
    files: [{ name: 'VoiceAgentClient.ts', language: 'typescript', code: `${start}
    sessionConfig: { voice: 'alloy' },
  });
  const session = await ${has(options, 'run') ? 'voiceSupport.run()' : 'voiceSupport()'};
  // Pass this handle to browser Cascada scripts or application callbacks.
  // Connect explicitly, then observe status === 'connected' before sending.
  // Optional UI adapters use session.subscribe and session.getSnapshot.
  // The owner gracefully closes and disposes the handle when finished.
  return session;
}
` }],
  };
}
