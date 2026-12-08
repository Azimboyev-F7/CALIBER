import { describe, expect, it } from 'vitest';
import { CAMPUS_PHOTOS, campusPhotoFor } from '../src/data/campusPhotos';

describe('campusPhotoFor', () => {
  it.each([
    ['Harvard University', 'harvard'],
    ['Massachusetts Institute of Technology (MIT)', 'mit'],
    ['MIT', 'mit'],
    ['Stanford University', 'stanford'],
    ['University of Michigan (CoE)', 'michigan'],
    ['Georgia Institute of Technology', 'gatech'],
    ['California Institute of Technology (Caltech)', 'caltech'],
    ['University of California, Berkeley (UC Berkeley)', 'berkeley'],
    ['University of California, Los Angeles (UCLA)', 'ucla'],
    ['Columbia University', 'columbia'],
    ['University of Cambridge', 'cambridge'],
  ])('matches %s', (name, id) => {
    expect(campusPhotoFor(name)?.id).toBe(id);
  });

  // A wrong campus is worse than no photo.
  it.each([
    'Michigan State University',
    'University of British Columbia (UBC)',
    'Northeastern University',
    'University of Pennsylvania',
    'Summit College',
    '',
  ])('gives no photo for %s', (name) => {
    expect(campusPhotoFor(name)).toBeUndefined();
  });

  it('credits every photo that needs it', () => {
    for (const photo of CAMPUS_PHOTOS.filter((p) => p.credit)) {
      expect(photo.credit?.author).toBeTruthy();
      expect(photo.credit?.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });
});
