import { describe, expect, it } from 'vitest';
import { getCoachSystemInstruction } from '../prompts/coach';
import { ESSAY_CATEGORIES } from '../src/utils/essayCategories';

describe('coach recommends the Essays section', () => {
  const instruction = getCoachSystemInstruction({}, {});

  it('knows every step by name and that the videos are Pro', () => {
    for (const step of ESSAY_CATEGORIES) expect(instruction).toContain(step.label);
    expect(instruction).toContain('Caliber Pro');
  });

  it('is told not to push it on unrelated questions or invent what is in the videos', () => {
    expect(instruction).toMatch(/only when/i);
    expect(instruction).toMatch(/never describe or invent/i);
  });
});
