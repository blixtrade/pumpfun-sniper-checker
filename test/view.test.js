import test from 'node:test';
import assert from 'node:assert/strict';
import { view } from '../index.js';

test('partial buyers use placeholders and do not turn unknown supply into zero', () => {
  const text = view({
    mint: 'coin', creator: 'owner',
    first_buyers: [
      { rank: 1, wallet: 'one', slots_after_launch: 1 },
      { rank: 2, wallet: 'two', sol: null, pct_supply: null, slots_after_launch: null },
      { rank: 3, wallet: 'three', sol: 0, pct_supply: 0 },
      { rank: 4, wallet: 'four', sol: 1.25, pct_supply: 3.5, slots_after_launch: 0 },
    ],
  });

  assert.doesNotMatch(text, /undefined|NaN|-%|null/);
  assert.match(text, /2 of the first 4 buyers bought within 2 slots of launch \(supply unknown\)/);
  assert.match(text, /^1\s+one\s+-\s+-\s+1$/m);
  assert.match(text, /^2\s+two\s+-\s+-\s+-$/m);
  assert.match(text, /^3\s+three\s+0\s+0%\s+-$/m);
  assert.match(text, /^4\s+four\s+1.25\s+3.5%\s+0$/m);
});

test('only qualifying buyers contribute to the supply total', () => {
  const text = view({
    mint: 'coin', creator: 'owner',
    first_buyers: [
      { rank: 1, wallet: 'owner', is_creator: true, slots_after_launch: 0 },
      { rank: 2, wallet: 'early', pct_supply: 0, slots_after_launch: 2 },
      { rank: 3, wallet: 'late', slots_after_launch: 3 },
    ],
  });
  assert.match(text, /1 of the first 3 buyers bought within 2 slots of launch \(0% of supply\)/);
});

test('view shows an empty-state message instead of an empty table (#4)', () => {
  for (const first_buyers of [[], undefined]) {
    const output = view({ mint: 'coin', creator: 'owner', first_buyers });
    assert.match(output, /No early buyers recorded yet\./);
    assert.doesNotMatch(output, /WALLET|SLOTS IN/);
    assert.match(output, /0 of the first 0 buyers/);
  }
});
