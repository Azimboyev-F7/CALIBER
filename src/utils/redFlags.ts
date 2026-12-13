import { AnalysisResult } from '../types';

/** Markdown list of profile gaps for the coach's opening message. */
export function formatRedFlags(gaps: AnalysisResult['gapsToAddress']): string {
  return gaps
    .map(({ title, suggestion }, i) => `${i + 1}. **${title}**${suggestion ? ` — *${suggestion}*` : ''}`)
    .join('\n');
}
