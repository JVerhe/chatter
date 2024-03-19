// @author Kobus Michielsen
// 2024-03-12

/**
 * @param decimal the number in decimal
 * @param length the resulting length of the string
 * @returns a string containing 1 and 0, the number in binary padded with 0's to fit the length
 */
export function decimalToBinary(decimal: number, length: number): string {
  const binary = decimal.toString(2);
  return binary.padStart(length, '0');
}

/**
 * @param binary a string containing 1 and 0
 * @returns the decimal number corresponding to the 1 and 0 in binary
 */
export function binaryToDecimal(binary: string): number {
  const decimal = parseInt(binary, 2);
  return decimal;
}

/**
 * @param test any non-negative number
 *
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
 * Does not work yet Does not work yet Does not work yet Does not work yet Does not work yet
 * inefficient converter
 * @param numberArray numberArray to be converted to base64
 * @returns
 */
export function inEffConvertToUint8Array(numberArray: number[]): Uint8Array {
  const uInt8Array = new Uint8Array(numberArray);
  return uInt8Array;
}

export function inEffConvertToNumberArray(uInt8Array: Uint8Array): number[] {
  const array = Array.from(uInt8Array);
  return array;
}

/**
 * @param base64 the base64 encoded string
 * @returns a Uint8Array containing the same information bitwise
 */
export function base64ToBytes(base64: string): Uint8Array {
  return Uint8Array.from(base64, (m) => m.codePointAt(0)!);
}

/**
 * @param bytes the Uint8array
 * @returns a base64 encode string containing the same information
 */
export function bytesToBase64(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => String.fromCodePoint(byte)).join('');
}
