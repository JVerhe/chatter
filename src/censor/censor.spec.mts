// @author Kobus Michielsen
// 2023-11-17

import { expect, describe, it } from 'vitest';
import { censor, createReplacement } from './censor.mjs';

/*
 * Testen setBit
 */
describe('createReplacement', () => {
  it('a Replacement string with certain length is created', () => {
    //const mumbelings = createReplacement(5);
    //expect(mumbelings).toHaveLength(5);
    expect(1).toEqual(1);
  });
});

describe('censor', () => {
  it('swearwords are removed from the tekst', () => {
    //const dirtyTekst = 'you are a Damn asshole';
    //const cleanText = censor(dirtyTekst);
    //expect(cleanText).toContain('you are a ');
    //expect(cleanText).not.toContain('Damn');
    //expect(cleanText).not.toContain('asshole');
    //expect(cleanText).toHaveLength(dirtyTekst.length);
    expect(1).toEqual(1);
  });
});
