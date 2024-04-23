// @author Alec Van Deuren, Thomas Borry, Kobus Michielsen
// @date 2023-11-27

import type { Readable } from 'stream';
import readline from 'readline';
import { createReadStream } from 'fs';
import { existsSync } from 'fs';
import { prepareBigDictionary } from './L-Z-Wcompression-functions.mjs';
import type { arrayOutputType } from 'zod';

export async function* loadCompressedTextFile(input: Readable): AsyncGenerator<Array<number>> {
  const inputReader = readline.createInterface({ input: input, crlfDelay: Infinity });
  let workspace = '';
  const dictionary = prepareBigDictionary();
  let nextNumber = dictionary.size;
  let firstTime = true;
  let substring = '';
  let position = 0;

  for await (const line of inputReader) {
    if (firstTime === true) {
      workspace = line;
      firstTime = false;
      position = 0;
      substring = workspace.charAt(position);
    } else {
      workspace = '\n' + line;
      position = -1; //we are currently working with the last letter of the previous line, thus position -1
    }
    const end = workspace.length; // Workspace has variable length

    const output = new Array<number>();

    while (position < end) {
      while (dictionary.has(substring.concat(workspace.charAt(position + 1))) && position < end) {
        substring = substring.concat(workspace.charAt(position + 1));
        position++;
      }
      // If position is at the end we need to stop what we are doing and continue to the next part
      if (position === end) {
        workspace = '';
        break;
      } else {
        output.push(dictionary.get(substring)!);

        if (position < end) {
          dictionary.set(substring.concat(workspace.charAt(position + 1)), nextNumber);
        }

        nextNumber++;
        position++;
        substring = workspace.charAt(position);
      }
    }

    yield output;
  }
  yield [dictionary.get(substring)!];
}

export async function fileToArray(filePath: string): Promise<Array<number>> {
  if (!existsSync(filePath)) {
    let stringBuilder = 'Directory: ';
    stringBuilder = stringBuilder.concat(filePath);
    stringBuilder = stringBuilder.concat(' doesnt exist');
    return Promise.reject(new Error(stringBuilder));
  }
  const dictReadable = createReadStream(filePath, 'utf-8');
  const iterable = loadCompressedTextFile(dictReadable);
  const result = new Array<number>();
  for await (const compressed of iterable) {
    for (const byte of compressed) result.push(byte);
  }
  return result;
}
