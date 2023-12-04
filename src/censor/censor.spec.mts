// @author Kobus Michielsen
// 2023-11-17

import { expect, describe, it } from 'vitest';
import { censor, createReplacement } from './censor.mjs';

/*
 * Testen setBit
 */
describe('createReplacement', () => {
  it('a Replacement string with certain length is created', () => {
    const mumbelings = createReplacement(5);
    expect(mumbelings).toHaveLength(5);
  });
});

describe('censor', () => {
  it('swearwords are removed from the tekst', () => {
    const dirtyTekst = 'you are a Damn asshole';
    expect(censor(dirtyTekst)).toContain('you are a ');
    expect(censor(dirtyTekst)).not.toContain('Damn');
    expect(censor(dirtyTekst)).not.toContain('asshole');
    expect(censor(dirtyTekst)).toHaveLength(dirtyTekst.length);
  });
});
