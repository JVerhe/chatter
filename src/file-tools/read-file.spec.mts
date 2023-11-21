// @author Alec Van Deuren
// @date 2023-11-20
import { expect, describe, it } from 'vitest';
import { fileToString } from './read-file.mjs';
describe('fileToString', () => {
  it('creates the right string for test.txt', async () => {
    const result = await fileToString('assets/txtfiles/test.txt');
    expect(result).toEqual(
      'This is an example of a possible message. The message can contains all kinds of different characters and will be compressed by Huffman coding.',
    );
  });
});
