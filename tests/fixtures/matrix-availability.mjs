// Test coverage tracks the checked-out implementation, separately from the
// published API reference. Never emulate new factories just to pass examples.
// Remove exclusions as each planned API lands and run those examples.
// Named access lands independently. Keep its exclusion after removing the Phase 7 one.
export const compilesCurrentSource = ({ component, activeOptions }) =>
  !['VoiceAgentClient', 'VideoGenerator'].includes(component) && !activeOptions.includes('viaBackend');
// Native resource examples compile here and execute in the optional native stage.
export const executesCurrentSource = example => compilesCurrentSource(example) && !example.activeOptions.includes('loadAudio');
