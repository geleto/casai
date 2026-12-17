import assert from 'node:assert/strict';

export function checkNativeLicense(file, text) {
  // The LGPL distribution may reproduce the full GPL after its own terms.
  const headings = {
    'GPL-3.0.txt': /^\s*GNU GENERAL PUBLIC LICENSE\s+Version 3\b/,
    'LGPL-3.0.txt': /^\s*GNU LESSER GENERAL PUBLIC LICENSE\s+Version 3\b/,
    'FDK-AAC.txt': /Fraunhofer FDK AAC Codec Library/,
  };
  assert.match(text, headings[file], 'Wrong license text in ' + file);
}
