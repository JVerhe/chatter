// @author Alec Van Deuren
// @date 2023-11-20
import { expect, describe, it } from 'vitest';
import { writeToNewFile } from './write-file.mjs';
import { existsSync, unlinkSync, write } from 'fs';
import { fileToString } from './read-file.mjs';
describe('fileToString', () => {
  it('creates a new file with the correct string for test.txt', async () => {
    if (existsSync('assets/txtfiles/test(1).txt')) {
      unlinkSync('assets/txtfiles/test(1).txt');
    }
    expect(existsSync('assets/txtfiles/test(1).txt')).toBeFalsy();
    await writeToNewFile('assets/txtfiles/', 'test', 'some new text');
    expect(existsSync('assets/txtfiles/test(1).txt'));
    const result = await fileToString('assets/txtfiles/test(1).txt');
    expect(result).toEqual('some new text');
  });
});
