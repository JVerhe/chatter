// @author Alec Van Deuren
// @date 2023-11-20

import { type PathOrFileDescriptor, writeFile, existsSync } from 'fs';

/**
 * creates a new file in the given directory with <filename>.txt as name, except when this file already exists. Then it will keep adding '(1)' to its name until it is non-existent.
 * @param directory a path to a directory
 * @param filename  the name you want to give your file
 * @param text the data you want to write to your file
 */
export function writeToNewFile(directory: PathOrFileDescriptor, filename: string, text: string) {
  if (!existsSync(directory.toString())) {
    throw new Error('Directory doesnt exist');
  }
  let newFilePath = directory.toString() + filename + '.txt';
  while (existsSync(newFilePath)) {
    const withoutTxt = newFilePath.slice(0, newFilePath.length - 4);
    newFilePath = withoutTxt + '(1)' + '.txt';
  }
  writeFile(newFilePath, text, (err) => {
    if (err) {
      throw err;
    }
  });
}
