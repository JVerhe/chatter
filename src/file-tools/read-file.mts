// @author Alec Van Deuren, Thomas Borry
// @date 2023-11-27

import type { Readable } from 'stream';
import readline from 'readline';
import { createReadStream } from 'fs';
import { existsSync } from 'fs';

export async function* loadTextFile(input: Readable): AsyncGenerator<string> {
  const inputReader = readline.createInterface({ input: input, crlfDelay: Infinity });
  let lines: string[] = [];
  let word = '';

  for await (const line of inputReader) {
    lines.push(line);
    if (lines.length > 1) {
      word = lines[0] as string;
      yield word;
      lines = lines.slice(1, lines.length);
    }
  }
  if (lines.length > 0) {
    word = lines[0] as string;
    yield word;
  }
}

export async function fileToString(filePath: string): Promise<string> {
  if (!existsSync(filePath)) {
    let stringBuilder = 'Directory: ';
    stringBuilder = stringBuilder.concat(filePath);
    stringBuilder = stringBuilder.concat(' doesnt exist');
    throw new Error(stringBuilder);
  }
  const dictReadable = createReadStream(filePath, 'utf-8');
  const iterable = loadTextFile(dictReadable);
  let result = '';
  for await (const characters of iterable) {
    result += characters;
    result += '\n';
  }
  return result.replace(/\n$/, '');
}
