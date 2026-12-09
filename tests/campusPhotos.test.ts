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
    // Lookalike names must get their own photo, not their neighbour's.
    ['Michigan State University', 'msu'],
    ['Northeastern University', 'northeastern'],
    ['University of Pennsylvania', 'upenn'],
    ['Pennsylvania State University', 'pennstate'],
    ['University of Illinois Urbana-Champaign (UIUC)', 'uiuc'],
    ['University of Virginia (UVA)', 'uva'],
  ])('matches %s', (name, id) => {
    expect(campusPhotoFor(name)?.id).toBe(id);
  });

  // A wrong campus is worse than no photo.
  it.each([
    'University of British Columbia (UBC)',
    'University of Illinois Chicago',
    'American University of Beirut',
    'Washington and Lee University',
    'Summit College',
    '',
  ])('gives no photo for %s', (name) => {
    expect(campusPhotoFor(name)).toBeUndefined();
  });

  it('gives every photo a unique id', () => {
    const ids = CAMPUS_PHOTOS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('names a licence for every credited photo', () => {
    for (const photo of CAMPUS_PHOTOS.filter((p) => p.credit)) {
      expect(photo.credit?.license).toMatch(/^(CC0|CC BY|Public domain)/);
    }
  });

  it('credits every photo that needs it', () => {
    for (const photo of CAMPUS_PHOTOS.filter((p) => p.credit)) {
      expect(photo.credit?.author).toBeTruthy();
      expect(photo.credit?.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });
});
