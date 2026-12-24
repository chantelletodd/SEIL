import { crystalIds, crystals, isCrystalId } from '@/content/crystals';

it('has all seven stones, in order', () => {
  expect(crystals.map((c) => c.id)).toEqual([...crystalIds]);
  expect(new Set(crystals.map((c) => c.area)).size).toBe(7);
  expect(new Set(crystals.map((c) => c.color)).size).toBe(7);
});

it.each(crystals.map((c) => [c.stone, c] as const))('%s is complete', (_name, c) => {
  expect(c.color).toMatch(/^#[0-9A-F]{6}$/);
  expect(c.prompt).toMatch(/\?$/);
  expect(new Set(c.words).size).toBe(4);
  expect(new Set(c.habits).size).toBe(3);
  for (const text of [c.stone, c.area, c.goal, ...c.words, ...c.habits]) {
    expect(text.trim()).toBe(text);
    expect(text).not.toBe('');
  }
});

it('recognises only real ids', () => {
  expect(isCrystalId('citrine')).toBe(true);
  expect(isCrystalId('ruby')).toBe(false);
});
