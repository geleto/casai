import { chromium, firefox } from 'playwright';

// The CSP and ownership smoke fixture also exercises Chromium-specific instrumentation.
export function launchRecorderBrowser({ chromiumOnly = false, autoplay = false } = {}) {
  const channel = process.env.CASAI_RECORDER_BROWSER || undefined;
  const executablePath = process.env.CASAI_REVIEW_CHROMIUM || undefined;
  if (channel && executablePath) throw new Error('Select CASAI_RECORDER_BROWSER or CASAI_REVIEW_CHROMIUM, not both.');
  if (channel === 'firefox' && !chromiumOnly) return firefox.launch();
  return chromium.launch({
    channel: channel === 'firefox' ? undefined : channel,
    executablePath,
    args: autoplay ? ['--autoplay-policy=no-user-gesture-required'] : [],
  });
}
