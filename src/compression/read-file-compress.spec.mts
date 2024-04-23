// @author Kobus Michielsen
// @date 2023-11-20
import { expect, describe, it } from 'vitest';
import { fileToArray } from './read-file-compress.mjs';
describe('fileToString', () => {
  it('creates the right string for COMPRESSIONReadTest.txt', async () => {
    const outputabc = [10, 11, 12, 96, 98, 97, 99, 102, 101, 104, 100, 106, 103, 12, 95, 108, 111, 97];
    const result = await fileToArray('assets/txtfiles/COMPRESSIONReadTest.txt');
    expect(result).toEqual(outputabc);
  });
  it('throws error when file not found', async () => {
    await expect(() => fileToArray('notexistingfile.txt')).rejects.toThrowError(
      'Directory: notexistingfile.txt doesnt exist',
    );
  });
});
