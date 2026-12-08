import { describe, expect, it } from 'vitest';
import { nameFromEmail } from '../src/utils/nameFromEmail';

describe('nameFromEmail', () => {
  it.each([
    ['alex.chen@example.com', 'Alex Chen'],
    ['alex_chen-lee@example.com', 'Alex Chen Lee'],
    ['  Madina2009@example.com ', 'Madina'],
    ['jo+caliber@example.com', 'Jo'],
  ])('reads %s as %s', (email, name) => {
    expect(nameFromEmail(email)).toBe(name);
  });

  it.each(['12345@example.com', '', '@example.com'])('falls back for %j', (email) => {
    expect(nameFromEmail(email)).toBe('Student');
  });
});
