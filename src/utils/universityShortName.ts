/** Well-known short forms that no generic rule would guess. */
const KNOWN: Record<string, string> = {
  'boston college': 'BC',
  'boston university': 'BU',
  'american university': 'AU',
  'stony brook university': 'Stony Brook',
  'indiana university bloomington': 'Indiana',
  'washington university in st. louis': 'WashU',
  'seoul national university': 'SNU',
  'korea university': 'Korea Univ.',
  'university of central florida': 'UCF',
  'carnegie mellon university': 'CMU',
  'case western reserve university': 'CWRU',
  'washington and lee university': 'W&L',
  'university of illinois urbana-champaign': 'UIUC',
  'university of pittsburgh': 'Pitt',
  'rutgers university-new brunswick': 'Rutgers',
  'university of minnesota, twin cities': 'UMN',
  'university of wisconsin-madison': 'UW–Madison',
  'university of texas at austin': 'UT Austin',
  'georgia institute of technology': 'Georgia Tech',
  'university of north carolina at chapel hill': 'UNC',
  'university of southern california': 'USC',
  'university of pennsylvania': 'Penn',
  'pennsylvania state university': 'Penn State',
  'penn state university': 'Penn State',
  'virginia polytechnic institute and state university': 'Virginia Tech',
  'university of virginia': 'UVA',
  'university of maryland, college park': 'UMD',
  'university of florida': 'UF',
  'university of michigan': 'UMich',
  'massachusetts institute of technology': 'MIT',
  'california institute of technology': 'Caltech',
  'johns hopkins university': 'JHU',
  'george washington university': 'GWU',
  'university of colorado boulder': 'CU Boulder',
  'university of washington': 'UW',
  'university of notre dame': 'Notre Dame',
  'university of british columbia': 'UBC',
  'university of toronto': 'UofT',
  'university of waterloo': 'Waterloo',
  'university college london': 'UCL',
  'imperial college london': 'Imperial',
  'london school of economics and political science': 'LSE',
};

const MAX_LEN = 16;

/**
 * A short form for tight spaces: "University of Central Florida" -> "UCF".
 * Order: known short forms, an acronym the name already carries in
 * parentheses, then dropping "University of" / "University". Falls back to
 * the full name rather than guessing, since a wrong abbreviation is worse than a long one.
 */
export function shortUniversityName(name: string): string {
  const full = name.trim();
  if (!full) return full;

  const bare = full.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const known = KNOWN[bare.toLowerCase()];
  if (known) return known;

  if (/^Freie Univers/i.test(bare)) return 'FU Berlin';

  const acronym = full.match(/\(([A-Z][A-Z&]{1,6}|UC [A-Z][a-z]+)\)/)?.[1];
  if (acronym) return acronym;

  const stripped = bare
    .replace(/^(the )?university of /i, '')
    .replace(/ university$/i, '')
    .replace(/ college$/i, '')
    .trim();
  const candidate = stripped || bare;
  return candidate.length <= MAX_LEN ? candidate : bare;
}
