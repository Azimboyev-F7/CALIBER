import { describe, expect, it } from 'vitest';
import { listProByUser } from '../services/proClaims';

const client = (result: { data: any; error: any }) => ({ from: () => ({ select: async () => result }) }) as any;
const now = new Date('2026-12-10T00:00:00Z');

describe('listProByUser (admin Users page)', () => {
  it('marks a claim as active or expired by its end date', async () => {
    const pro = await listProByUser(client({ error: null, data: [
      { user_id: 'a', campaign: 'webinar', pro_until: '2027-03-01T00:00:00Z' },
      { user_id: 'b', campaign: 'webinar', pro_until: '2026-12-01T00:00:00Z' },
    ] }), now);
    expect(pro?.get('a')).toEqual({ active: true, until: '2027-03-01T00:00:00Z', campaign: 'webinar' });
    expect(pro?.get('b')?.active).toBe(false);
    expect(pro?.get('c')).toBeUndefined();
  });

  it('returns null, not "nobody is Pro", when the table cannot be read', async () => {
    expect(await listProByUser(client({ data: null, error: { code: '42P01' } }), now)).toBeNull();
  });
});
