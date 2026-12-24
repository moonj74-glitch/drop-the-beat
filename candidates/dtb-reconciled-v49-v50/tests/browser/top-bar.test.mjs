// Runs top-bar.cjs with the other browser tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
test('what the keyboard reaches is never left under the header', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./top-bar.cjs', import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
