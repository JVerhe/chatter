import { prepareDictionary } from './L-Z-Wcompression-functions.mjs';

export function doCompression(message: string, dictionary: Map<string, number>): Array<number> {
  const end = message.length;
  let position = 0;
  let nextNumber = dictionary.size + 1;
  const output = new Array<number>();
  while (position < end) {
    let substring = message.charAt(position);
    //console.log(position, substring, output);
    while (dictionary.has(substring.concat(message.charAt(position + 1))) && position < end) {
      substring = substring.concat(message.charAt(position + 1));
      position++;
    }
    dictionary.has(substring) ? output.push(dictionary.get(substring)!) : output.push(-1);
    if (position < end) {
      dictionary.set(substring.concat(message.charAt(position + 1)), nextNumber);
    }
    nextNumber++;
    position++;
  }
  //console.log(dictionary);
  //console.log('output:', output, output.length);
  return output;
}
/*
export function doDecompression(encodedMessage: Array<number>, dictionary: Map<number, string>): string {
  let nextNumber = 27;
  let deCodedMessage = '';
  const dictBuilder = prepareDictionary();
  let OLD: string = dictionary.get(encodedMessage[0]!)!;
  let position = 1;
  const end = encodedMessage.length;

  deCodedMessage.concat(OLD);
  while (position < end) {
    if (dictBuilder.has(OLD.concat(dictionary.get(encodedMessage[position]!)!))) {
      OLD = OLD.concat(dictionary.get(encodedMessage[position]!)!);
    }
    dictionary.set(nextNumber, OLD);
    nextNumber ++
  }
}
*/
