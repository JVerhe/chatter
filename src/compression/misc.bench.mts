// @author Kobus Michielsen
// @date 2023-09-25

import { describe, bench } from 'vitest';
import {
  MakeFrequencyTable,
  MakeNodeTable,
  MakeNodeTableAlt1,
  MakeTree,
  MakeTreeAlt1,
  assignBits,
  assignBitsAlt1,
  createByteStream,
  createByteStreamAlt1,
  createByteStreamAlt2,
  createMessage,
} from './Huffcompression-functions.mjs';
import { fileToString } from '../file-tools/read-file.mjs';
import { makeIssue } from 'zod';
import { bytesFromStringAlt2, modifyBytesFromString } from './byte-operations.mjs';
import { doCompression } from './Huffcompression-use.mjs';
const huffpartspeed = false;
const compareAlt1Alt2 = false;
const compareconcat = false;
const huffpartspeeddecomp = true;
const comparecomparison = false;

if (huffpartspeed) {
  //Part speed comparison Huffman Compression
  describe.each([
    //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
    //{ text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
    { text: await fileToString('assets/txtfiles/BENCHMARKsample.txt') },
  ])('Freqtable', ({ text }) => {
    bench('original', () => {
      MakeFrequencyTable(text);
    });
  });
  //Part speed comparison Huffman Compression
  describe.each([
    //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
    //{ text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
    { text: await fileToString('assets/txtfiles/BENCHMARKsample.txt') },
  ])('Nodetable', ({ text }) => {
    bench('original', () => {
      const freqTable = MakeFrequencyTable(text);
      MakeNodeTable(freqTable);
    });
    bench('Alt1', () => {
      const freqTable = MakeFrequencyTable(text);
      MakeNodeTableAlt1(freqTable);
    });
  });
  //Part speed comparison Huffman Compression
  describe.each([
    //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
    //{ text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
    { text: await fileToString('assets/txtfiles/BENCHMARKsample.txt') },
  ])('Tree', ({ text }) => {
    bench('original', () => {
      const originalN = MakeNodeTable(MakeFrequencyTable(text));
      MakeTree(originalN);
    });
    bench('Alt1', () => {
      const altN = MakeNodeTableAlt1(MakeFrequencyTable(text));
      MakeTreeAlt1(altN);
    });
  });
  //Part speed comparison Huffman Compression
  describe.each([
    //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
    //{ text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
    { text: await fileToString('assets/txtfiles/BENCHMARKsample.txt') },
  ])('Assignbits', ({ text }) => {
    bench('original', () => {
      const originalT = MakeTree(MakeNodeTable(MakeFrequencyTable(text)));
      assignBits(originalT, new Map<'', number[]>(), new Map<number[], ''>());
    });
    bench('Alt1', () => {
      const altT = MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable(text)));
      assignBitsAlt1(altT, new Map<'', ''>(), new Map<'', ''>());
    });
  });
  //Part speed comparison Huffman Compression
  describe.each([
    //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
    { text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
    //{ text: await fileToString('assets/txtfiles/BENCHMARKsample.txt') },
  ])('Createbytestream', ({ text }) => {
    bench('original', () => {
      const originalB = assignBits(
        MakeTree(MakeNodeTable(MakeFrequencyTable(text))),
        new Map<'', number[]>(),
        new Map<number[], ''>(),
      );
      createByteStream(text, originalB[0]);
    });
    bench('Alt1', () => {
      const altB = assignBitsAlt1(
        MakeTreeAlt1(MakeNodeTableAlt1(MakeFrequencyTable(text))),
        new Map<'', ''>(),
        new Map<'', ''>(),
      );
      createByteStreamAlt1(text, altB[0]);
    });
  });
}

if (compareAlt1Alt2) {
  // Comparison Alt1-Alt2
  describe.each([{ bits: await fileToString('assets/txtfiles/BENCHMARKbits.txt') }])('BytesFromString', ({ bits }) => {
    bench('Alt1', () => {
      modifyBytesFromString(bits, new Uint8Array(4357));
    });
    bench('Alt2', () => {
      bytesFromStringAlt2(bits, 4357);
    });
  });
}

if (compareconcat) {
  // Comparison concatination
  describe.each([{ text: [0, 1, 2, 3, 4] }, { text: [0, 1, 2, 3] }, { text: [0, 1, 2] }, { text: [0] }])(
    'concatTest',
    ({ text }) => {
      const Arraytest = new Array<number>(50000);
      let arrayLength = 0;
      bench('array change', () => {
        for (let i = 0; i < 10000; i++) {
          for (const element of text) {
            Arraytest[arrayLength] = element;
            arrayLength++;
          }
        }
      });
    },
  );
  // Comparison concatination
  describe.each([{ text: [0, 1, 2, 3, 4] }, { text: [0, 1, 2, 3] }, { text: [0, 1, 2] }, { text: [0] }])(
    'concatTest',
    ({ text }) => {
      let Arraytest = new Array<number>();
      bench('array concat', () => {
        for (let i = 0; i < 1000; i++) {
          Arraytest = Arraytest.concat(text);
        }
      });
    },
  );
  // Comparison concatination
  describe.each([{ text: '01234' }, { text: '0123' }, { text: '012' }, { text: '0' }])('concatTest', ({ text }) => {
    let Stringtest = '';
    bench('string', () => {
      for (let i = 0; i < 10000; i++) {
        Stringtest = Stringtest.concat(text);
      }
    });
  });
  // Comparison concatination
  describe.each([{ text: '01234' }, { text: '0123' }, { text: '012' }, { text: '0' }])('concatTest', ({ text }) => {
    let Stringtest = '';
    bench('string plus', () => {
      for (let i = 0; i < 10000; i++) {
        Stringtest += text;
      }
    });
  });
}

if (huffpartspeeddecomp) {
  //Part speed comparison Huffman Decompression
  describe.each([
    //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
    //{ text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
    { compressed: doCompression(await fileToString('assets/txtfiles/BENCHMARKsample.txt')) },
  ])('Makenodetable', ({ compressed }) => {
    bench('original', () => {
      MakeNodeTable(compressed[2]);
    });
  });
  //Part speed comparison Huffman Decompression
  describe.each([
    //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
    //{ text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
    { compressed: doCompression(await fileToString('assets/txtfiles/BENCHMARKsample.txt')) },
  ])('Tree', ({ compressed }) => {
    bench('original', () => {
      const originalN = MakeNodeTable(compressed[2]);
      MakeTree(originalN);
    });
  });
  //Part speed comparison Huffman Decompression
  describe.each([
    //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
    //{ text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
    { compressed: doCompression(await fileToString('assets/txtfiles/BENCHMARKsample.txt')) },
  ])('assignbits', ({ compressed }) => {
    bench('original', () => {
      const originalT = MakeTree(MakeNodeTable(compressed[2]));
      assignBits(originalT, new Map<'', number[]>(), new Map<number[], ''>());
    });
  });
  //Part speed comparison Huffman Decompression
  describe.each([
    //{ text: await fileToString('assets/txtfiles/BENCHMARKaaa.txt') },
    //{ text: await fileToString('assets/txtfiles/BENCHMARKlogo.txt') },
    { compressed: doCompression(await fileToString('assets/txtfiles/BENCHMARKsample.txt')) },
  ])('createmessage', ({ compressed }) => {
    bench('original', () => {
      const originalB = assignBits(
        MakeTree(MakeNodeTable(compressed[2])),
        new Map<'', number[]>(),
        new Map<number[], ''>(),
      )[1];
      createMessage(compressed[0], originalB, compressed[1]);
    });
  });
}

if (comparecomparison) {
  // Comparison compare
  describe.each([{ list: [0, 1, 2, 3, 4] }, { list: [0, 1, 2] }, { list: [0] }])(
    'Compare comparison speed',
    ({ list }) => {
      const comparelist = list;

      bench('Array', () => {
        for (let j = 0; j < 100; j++) {
          for (let i = 0; i < list.length; i++) {
            comparelist[i] === list[i];
          }
        }
      });
    },
  );
  // Comparison compare
  describe.each([{ string: '01234' }, { string: '012' }, { string: '0' }])('Compare comparison speed', ({ string }) => {
    const comparestring = string;
    bench('String', () => {
      for (let j = 0; j < 100; j++) {
        comparestring === string;
      }
    });
  });
}
