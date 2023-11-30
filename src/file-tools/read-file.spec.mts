// @author Alec Van Deuren
// @date 2023-11-20
import { expect, describe, it } from 'vitest';
import { fileToString } from './read-file.mjs';
describe('fileToString', () => {
  it('creates the right string for readtest.txt', async () => {
    const result = await fileToString('assets/txtfiles/readtest.txt');
    expect(result).toEqual('This is an example of text.');
  });
});
