// @author Alec Van Deuren, Thomas Borry
// @date 2023-11-20
import { expect, describe, it } from 'vitest';
import { writeToNewFile } from './write-file.mjs';
import { existsSync, readFileSync, unlinkSync } from 'fs';

describe('fileToString', () => {
  it('creates a new file with the correct string for test.txt', async () => {
    if (existsSync('assets/txtfiles/writetest.txt')) {
      unlinkSync('assets/txtfiles/writetest.txt');
    }
    expect(existsSync('assets/txtfiles/writetest.txt')).toBeFalsy();
    await writeToNewFile('assets/txtfiles/', 'writetest', 'some new text');
    expect(existsSync('assets/txtfiles/writetest.txt'));

    const result = readFileSync('assets/txtfiles/writetest.txt', 'utf8').toString();
    expect(result).toEqual('some new text');
  });
});

describe('writeToNewFile', () => {
  it('gives error for wrong directory', async () => {
    try {
      await writeToNewFile('non-existing directory/right', 'test', 'some new text');
    } catch (err) {
      // Code die wordt uitgevoerd als er een fout optreedt
      expect(err).toEqual(new Error('Directory: non-existing directory/right doesnt exist'));
    }
  });
});
