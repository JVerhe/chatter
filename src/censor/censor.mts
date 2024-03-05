// @author Kobus Michielsen
// @date 2023-12-04
/**
 *  DO NOT USE THESE FUNTIONS
 *
 */

/**
 * DO NOT USE THESE FUNTIONS
 * Generates a copy of a text with all words that need to be censored censored
 *
 * @param text the original text containing evil words
 * @returns a string which contains the original text but censored
 */

export function censor(text: string): string {
  const censorlist = [/fuck/gi, /shit/gi, /pee/gi, /damn/gi, /asshole/gi];
  let returntext = text;
  for (const swearword of censorlist) {
    const replacement = createReplacement(String(swearword).length - 4);
    returntext = returntext.replaceAll(swearword, replacement);
  }
  return returntext;
}

/**
 * DO NOT USE THESE FUNTIONS
 * Creates a string of mumbeling with certain length
 *
 * @param length the length of the mumbeling
 * @returns a mumbeling with certain length
 */
export function createReplacement(length: number): string {
  let stringbuilder = '';
  const replacechoise = '!@#$%&*?';
  while (stringbuilder.length < length) {
    stringbuilder = stringbuilder + replacechoise[Math.floor(Math.random() * replacechoise.length)];
  }
  return stringbuilder;
}
