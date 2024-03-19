// @author Alec Van Deuren, Thomas Borry
// @date 2023-11-27

import { type PathOrFileDescriptor, existsSync } from 'fs';
import { writeFileSync } from 'fs';

/**
 * creates a new file in the given directory with <filename>.txt as name, except when this file already exists. Then it will keep adding '(1)' to its name until it is non-existent.
 * @param directory a path to a directory
 * @param filename  the name you want to give your file
 * @param text the data you want to write to your file
 */
export function writeToNewFile(directory: PathOrFileDescriptor, filename: string, text: string) {
  const stringDirect: string = directory.toString();
  if (!existsSync(stringDirect)) {
    let stringBuilder = 'Directory: ';
    stringBuilder = stringBuilder.concat(stringDirect);
    stringBuilder = stringBuilder.concat(' doesnt exist');

    throw new Error(stringBuilder);
  }
  const FilePath = stringDirect + filename + '.txt';
  const withoutTxt = FilePath.slice(0, FilePath.length - 8);
  console.log(withoutTxt);
  let newFilePath = FilePath;
  if (existsSync(newFilePath)) {
    newFilePath = withoutTxt + '(1)' + '.txt';
    let i = 2;
    while (existsSync(newFilePath)) {
      newFilePath = withoutTxt + '(' + i.toString() + ')' + '.txt';
      i++;
    }
  }

  writeFileSync(newFilePath, text);
  return newFilePath;
}
