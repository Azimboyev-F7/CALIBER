import { describe, expect, it } from 'vitest';
import { shortUniversityName } from '../src/utils/universityShortName';

describe('shortUniversityName', () => {
  it.each([
    ['University of Central Florida', 'UCF'],
    ['Carnegie Mellon University', 'CMU'],
    ['Washington and Lee University', 'W&L'],
    ['Boston College', 'BC'],
    ['Boston University', 'BU'],
    ['University of Pennsylvania', 'Penn'],
    ['Stony Brook University (SUNY)', 'Stony Brook'],
    ['Arizona State University (ASU)', 'ASU'],
    ['University of California, Berkeley (UC Berkeley)', 'UC Berkeley'],
    ['University of California, Davis (UC Davis)', 'UC Davis'],
    ['University of Michigan (CoE)', 'UMich'],
    ['Massachusetts Institute of Technology (MIT)', 'MIT'],
  ])('shortens %s to %s', (name, short) => {
    expect(shortUniversityName(name)).toBe(short);
  });

  it.each([
    ['Harvard University', 'Harvard'],
    ['University of Rochester', 'Rochester'],
    ['Dartmouth College', 'Dartmouth'],
    ['Rutgers University-New Brunswick', 'Rutgers'],
  ])('drops the generic words from %s', (name, short) => {
    expect(shortUniversityName(name)).toBe(short);
  });

  it('keeps the full name rather than guessing a long one down', () => {
    expect(shortUniversityName('Some Very Long Institute of Applied Studies')).toBe('Some Very Long Institute of Applied Studies');
  });

  it('handles empty input', () => {
    expect(shortUniversityName('')).toBe('');
    expect(shortUniversityName('   ')).toBe('');
  });

  it('never returns an empty string for a real name', () => {
    expect(shortUniversityName('University of')).not.toBe('');
  });
});
