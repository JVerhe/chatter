// @author Kobus Michielsen
// 2024-03-05

import { expect, describe, it } from 'vitest';
import {
  doCompression,
  doDeCompression,
  doAlt1Compression,
  doAlt1DeCompression,
  doAltTotalCompression,
  doAltTotalDecompression,
  doAlt2Compression,
} from './L-Z-Wcompression-use.mjs';
import {
  prepareBigDictionary,
  prepareBigInverseDictionary,
  prepareSmallSafeDictionary,
  prepareSmallSafeInverseDictionary,
} from './L-Z-Wcompression-functions.mjs';
import { doCompressionFromLink } from './L-Z-Wcompression-use.mjs';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { existsSync, unlinkSync, readFileSync } from 'fs';
import { fileToString } from '../file-tools/read-file.mjs';

describe('doCompression', () => {
  it("creates the right Array for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const firstdictionary = prepareSmallSafeDictionary();
    const firstinverseDictionary = prepareSmallSafeInverseDictionary();
    const commpressedMessage = doCompression('TOBEORNOTTOBEORTOBEORNOT#', firstdictionary);
    expect(doDeCompression(commpressedMessage, firstinverseDictionary)).toEqual('TOBEORNOTTOBEORTOBEORNOT#');
  });
  it("creates the right Array for input 'ABCABCABCABCABCABC'", () => {
    const seconddictionary = prepareSmallSafeDictionary();
    const secondinverseDictionary = prepareSmallSafeInverseDictionary();
    const commpressedMessage = doCompression('ABCABCABCABCABCABC', seconddictionary);
    expect(doDeCompression(commpressedMessage, secondinverseDictionary)).toEqual('ABCABCABCABCABCABC');
  });

  it('creates the right Array for input long input string', () => {
    const thirddictionary = prepareSmallSafeDictionary();
    const thirdinverseDictionary = prepareSmallSafeInverseDictionary();
    const longString =
      'EFJAHJFDHFJHEAFKEJAKHVBHJDHKFANSJBFEHJFANBDVBHGVAHDJFBDSFHDSFNJDSFHADKBHFHASDKJBAGDHFJHADFMNGBHAJGDFHADFHHFDJHSJHHJHHHHHH';
    const commpressedMessage = doCompression(longString, thirddictionary);
    expect(doDeCompression(commpressedMessage, thirdinverseDictionary)).toEqual(longString);
  });

  it('creates the right Array for input with enter', () => {
    const fourthdictionary = prepareBigDictionary();
    const fourthinverseDictionary = prepareBigInverseDictionary();
    const longString = 'here#comes#the#enter\nthe#enter#was#right#behind#this';
    const commpressedMessage = doCompression(longString, fourthdictionary);
    expect(doDeCompression(commpressedMessage, fourthinverseDictionary)).toEqual(longString);
  });
  it('practical use', () => {
    const text =
      'This is another example of a possible message.\nThe message can contains all kinds of different characters and will be compressed by Huffman coding.';
    const compressed = doCompression(text, prepareBigDictionary());
    if (existsSync('assets/txtfiles/COMPRESSIONpractical.txt')) {
      unlinkSync('assets/txtfiles/COMPRESSIONpractical.txt');
    }
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt')).toBeFalsy();
    writeToNewFile(
      'assets/txtfiles/',
      'COMPRESSIONpractical.txt',
      doDeCompression(compressed, prepareBigInverseDictionary()),
    );
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt'));

    const result = readFileSync('assets/txtfiles/COMPRESSIONpractical.txt', 'utf8').toString();
    expect(result).toEqual(text);
  });
});

describe('doAlt1Compression', () => {
  it("creates the right Array for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const firstdictionary = prepareSmallSafeDictionary();
    const firstinverseDictionary = prepareSmallSafeInverseDictionary();
    const commpressedMessage = doAlt1Compression('TOBEORNOTTOBEORTOBEORNOT#', firstdictionary);
    expect(doAlt1DeCompression(commpressedMessage, firstinverseDictionary)).toEqual('TOBEORNOTTOBEORTOBEORNOT#');
  });
  it("creates the right Array for input 'ABCABCABCABCABCABC'", () => {
    const seconddictionary = prepareSmallSafeDictionary();
    const secondinverseDictionary = prepareSmallSafeInverseDictionary();
    const commpressedMessage = doAlt1Compression('ABCABCABCABCABCABC', seconddictionary);
    expect(doAlt1DeCompression(commpressedMessage, secondinverseDictionary)).toEqual('ABCABCABCABCABCABC');
  });

  it('creates the right Array for input long input string', () => {
    const thirddictionary = prepareSmallSafeDictionary();
    const thirdinverseDictionary = prepareSmallSafeInverseDictionary();
    const longString =
      'EFJAHJFDHFJHEAFKEJAKHVBHJDHKFANSJBFEHJFANBDVBHGVAHDJFBDSFHDSFNJDSFHADKBHFHASDKJBAGDHFJHADFMNGBHAJGDFHADFHHFDJHSJHHJHHHHHH';
    const commpressedMessage = doAlt1Compression(longString, thirddictionary);
    expect(doAlt1DeCompression(commpressedMessage, thirdinverseDictionary)).toEqual(longString);
  });

  it('creates the right Array for input with enter', () => {
    const fourthdictionary = prepareBigDictionary();
    const fourthinverseDictionary = prepareBigInverseDictionary();
    const longString = 'here#comes#the#enter\nthe#enter#was#right#behind#this';
    const commpressedMessage = doAlt1Compression(longString, fourthdictionary);
    expect(doAlt1DeCompression(commpressedMessage, fourthinverseDictionary)).toEqual(longString);
  });

  it('practical use', () => {
    const text =
      'This is another example of a possible message.\nThe message can contains all kinds of different characters and will be compressed by Huffman coding.';
    const compressed = doAlt1Compression(text, prepareBigDictionary());
    if (existsSync('assets/txtfiles/COMPRESSIONpractical.txt')) {
      unlinkSync('assets/txtfiles/COMPRESSIONpractical.txt');
    }
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt')).toBeFalsy();
    writeToNewFile(
      'assets/txtfiles/',
      'COMPRESSIONpractical.txt',
      doAlt1DeCompression(compressed, prepareBigInverseDictionary()),
    );
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt'));

    const result = readFileSync('assets/txtfiles/COMPRESSIONpractical.txt', 'utf8').toString();
    expect(result).toEqual(text);
  });
});

describe('doAlt2Compression', () => {
  it("creates the right Array for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const firstdictionary = prepareSmallSafeDictionary();
    const firstinverseDictionary = prepareSmallSafeInverseDictionary();
    const commpressedMessage = doAlt2Compression('TOBEORNOTTOBEORTOBEORNOT#', firstdictionary);
    expect(doDeCompression(commpressedMessage, firstinverseDictionary)).toEqual('TOBEORNOTTOBEORTOBEORNOT#');
  });
  it("creates the right Array for input 'ABCABCABCABCABCABC'", () => {
    const seconddictionary = prepareSmallSafeDictionary();
    const secondinverseDictionary = prepareSmallSafeInverseDictionary();
    const commpressedMessage = doAlt2Compression('ABCABCABCABCABCABC', seconddictionary);
    expect(doDeCompression(commpressedMessage, secondinverseDictionary)).toEqual('ABCABCABCABCABCABC');
  });

  it('creates the right Array for input long input string', () => {
    const thirddictionary = prepareSmallSafeDictionary();
    const thirdinverseDictionary = prepareSmallSafeInverseDictionary();
    const longString =
      'EFJAHJFDHFJHEAFKEJAKHVBHJDHKFANSJBFEHJFANBDVBHGVAHDJFBDSFHDSFNJDSFHADKBHFHASDKJBAGDHFJHADFMNGBHAJGDFHADFHHFDJHSJHHJHHHHHH';
    const commpressedMessage = doAlt2Compression(longString, thirddictionary);
    expect(doDeCompression(commpressedMessage, thirdinverseDictionary)).toEqual(longString);
  });

  it('creates the right Array for input with enter', () => {
    const fourthdictionary = prepareBigDictionary();
    const fourthinverseDictionary = prepareBigInverseDictionary();
    const longString = 'here#comes#the#enter\nthe#enter#was#right#behind#this';
    const commpressedMessage = doAlt2Compression(longString, fourthdictionary);
    expect(doDeCompression(commpressedMessage, fourthinverseDictionary)).toEqual(longString);
  });
  it('practical use', () => {
    const text =
      'This is another example of a possible message.\nThe message can contains all kinds of different characters and will be compressed by Huffman coding.';
    const compressed = doAlt2Compression(text, prepareBigDictionary());
    if (existsSync('assets/txtfiles/COMPRESSIONpractical.txt')) {
      unlinkSync('assets/txtfiles/COMPRESSIONpractical.txt');
    }
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt')).toBeFalsy();
    writeToNewFile(
      'assets/txtfiles/',
      'COMPRESSIONpractical.txt',
      doDeCompression(compressed, prepareBigInverseDictionary()),
    );
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt'));

    const result = readFileSync('assets/txtfiles/COMPRESSIONpractical.txt', 'utf8').toString();
    expect(result).toEqual(text);
  });
});

describe('doAltTotalCompression', () => {
  it("creates the right Array for input 'TOBEORNOTTOBEORTOBEORNOT#'", () => {
    const firstdictionary = prepareSmallSafeDictionary();
    const firstinverseDictionary = prepareSmallSafeInverseDictionary();
    const commpressedMessage = doAltTotalCompression('TOBEORNOTTOBEORTOBEORNOT#', firstdictionary);
    expect(doAltTotalDecompression(commpressedMessage, firstinverseDictionary)).toEqual('TOBEORNOTTOBEORTOBEORNOT#');
  });
  it("creates the right Array for input 'ABCABCABCABCABCABC'", () => {
    const seconddictionary = prepareSmallSafeDictionary();
    const secondinverseDictionary = prepareSmallSafeInverseDictionary();
    const commpressedMessage = doAltTotalCompression('ABCABCABCABCABCABC', seconddictionary);
    expect(doAltTotalDecompression(commpressedMessage, secondinverseDictionary)).toEqual('ABCABCABCABCABCABC');
  });

  it('creates the right Array for input long input string', () => {
    const thirddictionary = prepareSmallSafeDictionary();
    const thirdinverseDictionary = prepareSmallSafeInverseDictionary();
    const longString =
      'EFJAHJFDHFJHEAFKEJAKHVBHJDHKFANSJBFEHJFANBDVBHGVAHDJFBDSFHDSFNJDSFHADKBHFHASDKJBAGDHFJHADFMNGBHAJGDFHADFHHFDJHSJHHJHHHHHH';
    const commpressedMessage = doAltTotalCompression(longString, thirddictionary);
    expect(doAltTotalDecompression(commpressedMessage, thirdinverseDictionary)).toEqual(longString);
  });

  it('creates the right Array for input with enter', () => {
    const fourthdictionary = prepareBigDictionary();
    const fourthinverseDictionary = prepareBigInverseDictionary();
    const longString = 'here#comes#the#enter\nthe#enter#was#right#behind#this';
    const commpressedMessage = doAltTotalCompression(longString, fourthdictionary);
    expect(doAltTotalDecompression(commpressedMessage, fourthinverseDictionary)).toEqual(longString);
  });

  it('practical use', () => {
    const text =
      'This is another example of a possible message.\nThe message can contains all kinds of different characters and will be compressed by Huffman coding.';
    const compressed = doAltTotalCompression(text, prepareBigDictionary());
    if (existsSync('assets/txtfiles/COMPRESSIONpractical.txt')) {
      unlinkSync('assets/txtfiles/COMPRESSIONpractical.txt');
    }
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt')).toBeFalsy();
    writeToNewFile(
      'assets/txtfiles/',
      'COMPRESSIONpractical.txt',
      doAltTotalDecompression(compressed, prepareBigInverseDictionary()),
    );
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt'));

    const result = readFileSync('assets/txtfiles/COMPRESSIONpractical.txt', 'utf8').toString();
    expect(result).toEqual(text);
  });
});

describe('doLinkCompression', () => {
  it("creates the right Array for input 'TOBEORNOTTOBEORTOBEORNOT#'", async () => {
    const firstdictionary = prepareBigDictionary();
    const firstinverseDictionary = prepareBigInverseDictionary();
    const commpressedMessage = await doCompressionFromLink('assets/txtfiles/COMPRESSIONReadTest.txt');
    expect(doAlt1DeCompression(commpressedMessage, firstinverseDictionary)).toEqual(
      'abcabcabcabcabcabcabcabcabcabcabcabc\nabcabcabcabcabc',
    );
  });
  it('practical use', async () => {
    const text =
      'This is another example of a possible message.\nThe message can contains all kinds of different characters and will be compressed by Huffman coding.';
    const compressed = await doCompressionFromLink('assets/txtfiles/COMPRESSIONpractical.txt');
    if (existsSync('assets/txtfiles/COMPRESSIONpractical.txt')) {
      unlinkSync('assets/txtfiles/COMPRESSIONpractical.txt');
    }
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt')).toBeFalsy();

    writeToNewFile(
      'assets/txtfiles/',
      'COMPRESSIONpractical.txt',
      doAlt1DeCompression(compressed, prepareBigInverseDictionary()),
    );
    expect(existsSync('assets/txtfiles/COMPRESSIONpractical.txt'));

    const result = readFileSync('assets/txtfiles/COMPRESSIONpractical.txt', 'utf8').toString();
    expect(result).toEqual(text);
  });
});
