// @author Alec Van Deuren
// @date 2023-11-20
import { expect, describe, it } from 'vitest';
import { fileToString } from './read-file.mjs';
describe('fileToString', () => {
  it('creates the right string for readtest.txt', async () => {
    const result = await fileToString('assets/txtfiles/readtest.txt');
    expect(result).toEqual('This is an example of text.');
  });

  it('creates the right string for testTwolines.txt', async () => {
    const result = await fileToString('assets/txtfiles/testTwolines.txt');
    expect(result).toEqual(
      'This is another example of a possible message.\nThe message can contains all kinds of different characters and will be compressed by Huffman coding.',
    );
  });
});
