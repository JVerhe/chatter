// @author Kobus Michielsen
// 2024-03-05

import { expect, describe, it } from 'vitest';
import { doCompression, doDeCompression, doAlt1Compression, doAlt1DeCompression } from './L-Z-Wcompression-use.mjs';
import { prepareDictionary, prepareInverseDictionary } from './L-Z-Wcompression-functions.mjs';

describe('doCompression', () => {
  it("creates the right Array for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const firstdictionary = prepareDictionary();
    const firstinverseDictionary = prepareInverseDictionary();
    const commpressedMessage = doCompression('TOBEORNOTTOBEORTOBEORNOT#', firstdictionary);
    expect(doDeCompression(commpressedMessage, firstinverseDictionary)).toEqual('TOBEORNOTTOBEORTOBEORNOT#');
  });
  it("creates the right Array for input 'ABCABCABCABCABCABC'", () => {
    const seconddictionary = prepareDictionary();
    const secondinverseDictionary = prepareInverseDictionary();
    const commpressedMessage = doCompression('ABCABCABCABCABCABC', seconddictionary);
    expect(doDeCompression(commpressedMessage, secondinverseDictionary)).toEqual('ABCABCABCABCABCABC');
  });

  it('creates the right Array for input long input string', () => {
    const thirddictionary = prepareDictionary();
    const thirdinverseDictionary = prepareInverseDictionary();
    const longString =
      'EFJAHJFDHFJHEAFKEJAKHVBHJDHKFANSJBFEHJFANBDVBHGVAHDJFBDSFHDSFNJDSFHADKBHFHASDKJBAGDHFJHADFMNGBHAJGDFHADFHHFDJHSJHHJHHHHHH';
    const commpressedMessage = doCompression(longString, thirddictionary);
    expect(doDeCompression(commpressedMessage, thirdinverseDictionary)).toEqual(longString);
  });
});

describe('doAlt1Compression', () => {
  it("creates the right Array for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const firstdictionary = prepareDictionary();
    const firstinverseDictionary = prepareInverseDictionary();
    const commpressedMessage = doAlt1Compression('TOBEORNOTTOBEORTOBEORNOT#', firstdictionary);
    expect(doAlt1DeCompression(commpressedMessage, firstinverseDictionary)).toEqual('TOBEORNOTTOBEORTOBEORNOT#');
  });
  it("creates the right Array for input 'ABCABCABCABCABCABC'", () => {
    const seconddictionary = prepareDictionary();
    const secondinverseDictionary = prepareInverseDictionary();
    const commpressedMessage = doAlt1Compression('ABCABCABCABCABCABC', seconddictionary);
    expect(doAlt1DeCompression(commpressedMessage, secondinverseDictionary)).toEqual('ABCABCABCABCABCABC');
  });

  it('creates the right Array for input long input string', () => {
    const thirddictionary = prepareDictionary();
    const thirdinverseDictionary = prepareInverseDictionary();
    const longString =
      'EFJAHJFDHFJHEAFKEJAKHVBHJDHKFANSJBFEHJFANBDVBHGVAHDJFBDSFHDSFNJDSFHADKBHFHASDKJBAGDHFJHADFMNGBHAJGDFHADFHHFDJHSJHHJHHHHHH';
    const commpressedMessage = doAlt1Compression(longString, thirddictionary);
    expect(doAlt1DeCompression(commpressedMessage, thirdinverseDictionary)).toEqual(longString);
  });
});
