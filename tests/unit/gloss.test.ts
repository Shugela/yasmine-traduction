import { describe, expect, it } from 'vitest';
import { glossify } from '../../src/lib/gloss';

const e = [
  { word: 'research skills', eq: 'compétences de recherche', gram: 'n.f. pl.' },
  { word: 'precision', eq: 'précision', gram: 'n.f.' },
];

const g = (id: string, word: string, eq: string, gram: string) =>
  `<span class="gloss"><button class="gloss__word" type="button" aria-describedby="${id}">${word}</button>` +
  `<span class="gloss__pop" id="${id}" role="tooltip" aria-hidden="true" lang="fr">` +
  `<span class="gloss__lang">FR</span> <span class="gloss__tr">${eq}</span> <span class="gloss__gram">${gram}</span></span></span>`;

describe('glossify', () => {
  it('escapes HTML and wraps each entry word in the mockup popup markup', () => {
    expect(glossify('great research skills & precision <b>', e, 'fr', 'a')).toBe(
      'great ' + g('a-1', 'research skills', 'compétences de recherche', 'n.f. pl.') +
        ' &amp; ' + g('a-2', 'precision', 'précision', 'n.f.') + ' &lt;b&gt;',
    );
  });
  it('wraps only the first occurrence', () => {
    expect(glossify('precision, precision', e, 'fr', 'a').match(/class="gloss"/g)).toHaveLength(1);
  });
  it('matches the longest entry first, skips overlaps and preserves case', () => {
    const r = glossify('Research skills and research', [
      { word: 'research', eq: 'recherche', gram: 'n.f.' },
      { word: 'research skills', eq: 'compétences de recherche', gram: 'n.f. pl.' },
    ], 'fr', 'b');
    expect(r).toContain('aria-describedby="b-1">Research skills</button>');
    expect(r).toContain('aria-describedby="b-2">research</button>');
    expect(r.match(/class="gloss"/g)).toHaveLength(2);
  });
  it('escapes quotes in equivalents', () => {
    expect(glossify('precision', [{ word: 'precision', eq: 'a "b" <c>', gram: 'n.' }], 'fr', 'c'))
      .toContain('<span class="gloss__tr">a &quot;b&quot; &lt;c&gt;</span>');
  });
});
