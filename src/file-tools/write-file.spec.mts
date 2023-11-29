// @author Alec Van Deuren, Thomas Borry
// @date 2023-11-20
import { expect, describe, it } from 'vitest';
import { writeToNewFile } from './write-file.mjs';
import { existsSync, unlinkSync, write } from 'fs';
import { fileToString } from './read-file.mjs';

function timeout(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function sleep() {
  await timeout(50);
  return;
}

describe('fileToString', () => {
  it('creates a new file with the correct string for test.txt', async () => {
    if (existsSync('assets/txtfiles/test(1).txt')) {
      unlinkSync('assets/txtfiles/test(1).txt');
    }
    expect(existsSync('assets/txtfiles/test(1).txt')).toBeFalsy();
    writeToNewFile('assets/txtfiles/', 'test', 'some new text');

    expect(existsSync('assets/txtfiles/test(1).txt'));
    await sleep();
    const result = await fileToString('assets/txtfiles/test(1).txt');

    expect(result).toEqual('some new text');
  });
});

describe('writeToNewFile', () => {
  it('gives error for wrong directory', () => {
    try {
      writeToNewFile('non-existing directory/right', 'test', 'some new text');
    } catch (err) {
      // Code die wordt uitgevoerd als er een fout optreedt
      expect(err).toEqual(new Error('Directory: non-existing directory/right doesnt exist'));
    }
  });
});
