import { describe, expect, it } from 'vitest';
import { buildSubject, pickType } from '../../src/scripts/contact';

const allowed = ['translation', 'subtitling', 'postediting', 'other'];

describe('pickType', () => {
  it('returns an allowed ?type value', () => {
    expect(pickType('?type=subtitling', allowed)).toBe('subtitling');
  });
  it('ignores unknown values', () => {
    expect(pickType('?type=hack', allowed)).toBeNull();
  });
  it('returns null without a query string', () => {
    expect(pickType('', allowed)).toBeNull();
  });
});

describe('buildSubject', () => {
  it('puts the request type and the name in the email subject', () => {
    expect(buildSubject('Devis sous-titrage', 'Ana')).toBe('[Site] Devis sous-titrage — Ana');
  });
});
