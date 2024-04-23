// @author Kobus Michielsen
// @date 2023-09-25

import { describe, bench } from 'vitest';
import { fileToString } from '../file-tools/read-file.mjs';
import { MakeFrequencyTable, MakeNodeTable, sortTable } from './Huffcompression-functions.mjs';
import { oldMakeFrequencyTable, oldMakeNodeTable, oldsortTable } from './Huffcompression-functions.mjs';

export function prepareSmallDummyDictionary(): Map<string, number> {
  const dict = new Map<string, number>();

  dict.set('', 0);
  dict.set('A', 1);
  dict.set('B', 2);
  dict.set('C', 3);
  dict.set('D', 4);
  dict.set('E', 5);
  dict.set('F', 6);
  dict.set('G', 7);
  dict.set('H', 8);
  dict.set('I', 9);
  dict.set('J', 10);
  dict.set('K', 11);
  dict.set('L', 12);
  dict.set('M', 13);
  dict.set('N', 14);
  dict.set('O', 15);
  dict.set('P', 16);
  dict.set('Q', 17);
  dict.set('R', 18);
  dict.set('S', 19);
  dict.set('T', 20);
  dict.set('U', 21);
  dict.set('V', 22);
  dict.set('W', 23);
  dict.set('X', 24);
  dict.set('Y', 25);
  dict.set('Z', 26);
  dict.set('#', 27);

  return dict;
}

export function prepareBigDummyDictionary(): Map<string, number> {
  const dict = new Map<string, number>();

  dict.set('0', 0);
  dict.set('1', 1);
  dict.set('2', 2);
  dict.set('3', 3);
  dict.set('4', 4);
  dict.set('5', 5);
  dict.set('6', 6);
  dict.set('7', 7);
  dict.set('8', 8);
  dict.set('9', 9);
  dict.set('a', 10);
  dict.set('b', 11);
  dict.set('c', 12);
  dict.set('d', 13);
  dict.set('e', 14);
  dict.set('f', 15);
  dict.set('g', 16);
  dict.set('h', 17);
  dict.set('i', 18);
  dict.set('j', 19);
  dict.set('k', 20);
  dict.set('l', 21);
  dict.set('m', 22);
  dict.set('n', 23);
  dict.set('o', 24);
  dict.set('p', 25);
  dict.set('q', 26);
  dict.set('r', 27);
  dict.set('s', 28);
  dict.set('t', 29);
  dict.set('u', 30);
  dict.set('v', 31);
  dict.set('w', 32);
  dict.set('x', 33);
  dict.set('y', 34);
  dict.set('z', 35);
  dict.set('A', 36);
  dict.set('B', 37);
  dict.set('C', 38);
  dict.set('D', 39);
  dict.set('E', 40);
  dict.set('F', 41);
  dict.set('G', 42);
  dict.set('H', 43);
  dict.set('I', 44);
  dict.set('J', 45);
  dict.set('K', 46);
  dict.set('L', 47);
  dict.set('M', 48);
  dict.set('N', 49);
  dict.set('O', 50);
  dict.set('P', 51);
  dict.set('Q', 52);
  dict.set('R', 53);
  dict.set('S', 54);
  dict.set('T', 55);
  dict.set('U', 56);
  dict.set('V', 57);
  dict.set('W', 58);
  dict.set('X', 59);
  dict.set('Y', 60);
  dict.set('Z', 61);
  dict.set(',', 62);
  dict.set('.', 63);
  dict.set('!', 64);
  dict.set('?', 65);
  dict.set(':', 66);
  dict.set(';', 67);
  dict.set('@', 68);
  dict.set('#', 69);
  dict.set('$', 70);
  dict.set('%', 71);
  dict.set('^', 72);
  dict.set('&', 73);
  dict.set('*', 74);
  dict.set('(', 75);
  dict.set(')', 76);
  dict.set('{', 77);
  dict.set('}', 78);
  dict.set('[', 79);
  dict.set(']', 80);
  dict.set('-', 81);
  dict.set('_', 82);
  dict.set('=', 83);
  dict.set('+', 84);
  dict.set('"', 85);
  dict.set("'", 86);
  dict.set('`', 87);
  dict.set('~', 88);
  dict.set('<', 89);
  dict.set('>', 90);
  dict.set('/', 91);
  dict.set('|', 92);
  dict.set('\\', 93);
  dict.set(' ', 94);
  dict.set('\n', 95);
  return dict;
}

describe.each([
  { text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
  { text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
  { text: await fileToString('assets/txtfiles/BENCHMARKsample.txt') },
])('frequency table', ({ text }) => {
  bench('new', () => {
    MakeFrequencyTable(text);
  });
  bench('old', () => {
    oldMakeFrequencyTable(text);
  });
});

describe.each([{ dictionary: prepareSmallDummyDictionary() }, { dictionary: prepareBigDummyDictionary() }])(
  'sorttable',
  ({ dictionary }) => {
    bench('new', () => {
      sortTable(dictionary);
    });
    bench('old', () => {
      oldsortTable(dictionary);
    });
  },
);

describe.each([
  { table: MakeFrequencyTable(await fileToString('assets/txtfiles/BENCHMARKaaa.txt')) },
  { table: MakeFrequencyTable(await fileToString('assets/txtfiles/BENCHMARKlogo.txt')) },
  { table: MakeFrequencyTable(await fileToString('assets/txtfiles/BENCHMARKsample.txt')) },
])('node table', ({ table }) => {
  bench('new', () => {
    MakeNodeTable(table);
  });
  bench('old', () => {
    oldMakeNodeTable(table);
  });
});
