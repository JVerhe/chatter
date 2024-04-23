// @author Kobus Michielsen
// 2024-03-12

/**
 * Base 10 -> Base 2
 * @param decimal the number in decimal notation
 * @param length the resulting length of the string
 * @returns a string containing 1 and 0, the number in binary padded with 0's to fit the length
 */
export function decimalToBinary(decimal: number, length: number): string {
  const binary = decimal.toString(2);
  return binary.padStart(length, '0');
}

/**
 * Base 2 -> Base 10
 * @param binary a string containing 1 and 0
 * @returns the number in base 10
 */
export function binaryToDecimal(binary: string): number {
  const decimal = parseInt(binary, 2);
  return decimal;
}

/**
 * Tests the amount of numbers needed to represent a base 10 number in base 2
 * @param test any non-negative number
 * @returns how many binary digits are needed to display this number
 */
export function amountOfBinaryDigits(test: number): number {
  if (test === 0) {
    return 1;
  }
  let testnumber = 1;
  let iterations = 0;
  while (testnumber <= test) {
    testnumber = testnumber * 2;
    iterations++;
  }
  return iterations;
}

/**
 * Converts an array with numbers 0-255 to an Uint8Array without pressing the numbers together
 * @param numberArray
 * @returns
 */
export function inEffConvertToUint8Array(numberArray: number[]): Uint8Array {
  const uInt8Array = new Uint8Array(numberArray);
  return uInt8Array;
}

/**
 * Convert an Uint8Array to an array with numbers 0-255
 * @param uInt8Array
 * @returns
 */
export function inEffConvertToNumberArray(uInt8Array: Uint8Array): number[] {
  const array = Array.from(uInt8Array);
  return array;
}
