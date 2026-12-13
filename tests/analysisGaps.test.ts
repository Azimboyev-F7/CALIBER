import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import { analysisRouter } from '../routes/analysis';
import { formatRedFlags } from '../src/utils/redFlags';

const reply = vi.hoisted(() => ({ text: '' }));
vi.mock('../services/gemini', () => ({
  getGeminiClient: () => ({}),
  generateContentWithRetry: async () => ({ text: reply.text }),
}));

const app = express();
app.use(express.json());
app.use('/api', analysisRouter);

async function gapsReturnedFor(gapsToAddress: unknown) {
  reply.text = JSON.stringify({ overallRating: 'Strong', gapsToAddress });
  const res = await request(app).post('/api/analyze-profile').send({ profile: {} });
  return res.body.analysis.gapsToAddress;
}

describe('analyze-profile gaps', () => {
  it('uses the description when the model sends it in place of the suggestion', async () => {
    const gaps = await gapsReturnedFor([{ title: 'Course Rigor', description: 'Only 6 advanced courses.' }]);

    expect(gaps).toEqual([{ title: 'Course Rigor', suggestion: 'Only 6 advanced courses.' }]);
  });

  it('keeps the suggestion when the model sends both', async () => {
    const gaps = await gapsReturnedFor([{ title: 'GPA', description: 'Little margin.', suggestion: 'Keep grades rising.' }]);

    expect(gaps).toEqual([{ title: 'GPA', suggestion: 'Keep grades rising.' }]);
  });

  it('returns an empty suggestion when the model sends neither', async () => {
    const gaps = await gapsReturnedFor([{ title: 'Budget' }]);

    expect(gaps).toEqual([{ title: 'Budget', suggestion: '' }]);
  });

  it('returns an empty list when the model leaves the gaps out', async () => {
    const gaps = await gapsReturnedFor(undefined);

    expect(gaps).toEqual([]);
  });
});

describe('coach red flags', () => {
  it('numbers each gap with its suggestion', () => {
    expect(formatRedFlags([{ title: 'GPA', suggestion: 'Keep grades rising.' }])).toBe('1. **GPA** — *Keep grades rising.*');
  });

  it('shows the title alone when there is no suggestion', () => {
    expect(formatRedFlags([{ title: 'Budget', suggestion: '' }])).toBe('1. **Budget**');
  });
});
