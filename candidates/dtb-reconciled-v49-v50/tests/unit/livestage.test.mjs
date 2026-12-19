// Live-stage mode (L part 2): pure helpers and the injected-stylesheet invariant.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROJECTION_CLASS, PROJECTION_CSS, STRINGS, CONTROLS_ATTR,
  projectionClassFor, nextProjectionMode, fullscreenSupported, fullscreenLabel, projectionLabel,
} from '../../js/ui/livestage.js';

test('projectionClassFor: only an explicit "on" yields the projection class', () => {
  assert.equal(projectionClassFor('on'), PROJECTION_CLASS);
  assert.equal(PROJECTION_CLASS, 'dtb-projection');
  for (const mode of ['off', '', null, undefined, 'ON', 'On', true, 1, {}]) {
    assert.equal(projectionClassFor(mode), '', String(mode));
  }
});

test('nextProjectionMode toggles and defaults to on from anything that is not "on"', () => {
  assert.equal(nextProjectionMode('on'), 'off');
  assert.equal(nextProjectionMode('off'), 'on');
  assert.equal(nextProjectionMode(undefined), 'on');
  assert.equal(nextProjectionMode(null), 'on');
  // round trip: off -> on -> class
  assert.equal(projectionClassFor(nextProjectionMode('off')), PROJECTION_CLASS);
  assert.equal(projectionClassFor(nextProjectionMode('on')), '');
});

test('fullscreenSupported: needs both requestFullscreen and exitFullscreen', () => {
  assert.equal(fullscreenSupported(undefined), false);
  assert.equal(fullscreenSupported(null), false);
  assert.equal(fullscreenSupported({}), false);
  assert.equal(fullscreenSupported({ documentElement: {} }), false);
  assert.equal(fullscreenSupported({ documentElement: { requestFullscreen() {} } }), false, 'no exitFullscreen');
  assert.equal(fullscreenSupported({ exitFullscreen() {} }), false, 'no documentElement');
  assert.equal(fullscreenSupported({
    documentElement: { requestFullscreen() {} },
    exitFullscreen() {},
  }), true);
  assert.equal(fullscreenSupported({
    documentElement: { requestFullscreen: 'yes' },
    exitFullscreen() {},
  }), false, 'non-function requestFullscreen');
});

test('fullscreenLabel: state label, and a distinct label when unsupported', () => {
  assert.equal(fullscreenLabel(false, true), STRINGS.fullscreen);
  assert.equal(fullscreenLabel(true, true), STRINGS.exitFullscreen);
  assert.equal(fullscreenLabel(false, false), STRINGS.fullscreenUnavailable);
  assert.equal(fullscreenLabel(true, false), STRINGS.fullscreenUnavailable, 'unsupported wins over state');
  assert.notEqual(STRINGS.fullscreen, STRINGS.exitFullscreen);
  assert.notEqual(STRINGS.fullscreenUnavailable, STRINGS.fullscreen);
});

test('projectionLabel reflects the toggle state', () => {
  assert.equal(projectionLabel(true), STRINGS.projectionOn);
  assert.equal(projectionLabel(false), STRINGS.projectionOff);
  assert.notEqual(STRINGS.projectionOn, STRINGS.projectionOff);
});

test('every player-facing string is present and non-empty', () => {
  for (const [k, v] of Object.entries(STRINGS)) {
    assert.equal(typeof v, 'string', k);
    assert.ok(v.length > 0, k);
  }
  assert.equal(typeof CONTROLS_ATTR, 'string');
});

test('injected CSS never targets anything outside the performance view', () => {
  const rules = PROJECTION_CSS.split('}').map((r) => r.trim()).filter(Boolean);
  assert.ok(rules.length >= 5, 'expected the full projection rule set');
  for (const rule of rules) {
    const selector = rule.slice(0, rule.indexOf('{')).trim();
    assert.ok(selector.includes('.block.perform'), `unscoped selector: ${selector}`);
    assert.ok(!/(^|,|\s)(html|body|\*|:root)\b/.test(selector), `global selector: ${selector}`);
    if (selector.includes(PROJECTION_CLASS)) {
      assert.ok(selector.includes(`.block.perform.${PROJECTION_CLASS}`), `projection rule not scoped to the view root: ${selector}`);
    }
  }
  // the projection rules actually do the promised work
  assert.ok(PROJECTION_CSS.includes(`.block.perform.${PROJECTION_CLASS} .now-playing`), 'larger now-playing');
  assert.ok(PROJECTION_CSS.includes('display: none'), 'non-essential chrome hidden');
});
