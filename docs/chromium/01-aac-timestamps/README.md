# WebCodecs AudioDecoder ignores a gap between AAC timestamps

Filed as [Chromium #598288626](https://issues.chromium.org/issues/598288626) on December 18, 2026. [Original attachment](aac-timestamps.zip)

## Steps to reproduce the problem

1. Extract `aac-timestamps.zip` and open `aac-timestamps.html` in Chrome.
2. Choose `paused.mp4` and check packet 32, the first after `MediaRecorder` resumed.

## Problem description

**Expected** · `AudioData.timestamp` should match the input at **669.31 ms**, as it does in Firefox 151.

**Actual** · Chrome returns **661.33 ms**, almost 8 ms early.

The page sends 13 original AAC packets directly to `AudioDecoder`. Each yields all 1,024 frames, so there are no [discarded frames](https://w3c.github.io/webcodecs/#output-audiodata) to account for the shift.

## Additional comments

All timestamps are positive. [Chromium #40771496](https://issues.chromium.org/issues/40771496#comment8) was closed after a fix for negative start times.

_Windows 11 x64 · Chrome for Testing 159.0.8154.112 (Stable) and 162.0.8224.0 (Canary) · Written and tested with help from an AI assistant._
