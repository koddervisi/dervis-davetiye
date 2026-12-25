import assert from 'node:assert/strict';
import { buildMapUrl, INVITE_THEMES } from './inviteTemplates.ts';

assert.equal(Object.keys(INVITE_THEMES).length, 5);
assert.equal(buildMapUrl('https://maps.app.goo.gl/abc'), 'https://maps.app.goo.gl/abc');
assert.ok(buildMapUrl('Beykoz Sahil Yolu, İstanbul').startsWith('https://www.google.com/maps/search/?api=1&query='));
assert.ok(INVITE_THEMES.wedding_gold.defaultData.headline.includes('Elif'));

console.log('ALL dervis-davetiye UNIT TESTS PASSED (4/4)');
