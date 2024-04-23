// @author Thomas Borry
// 2023-11-17

/**
 * This function sets a the value of a bit in a given byte to the desired bit.
 */
export function setBit(bitValue: number, bitIndex: number, byteIndex: number, dataArray: Uint8Array) {
  dataArray[byteIndex] |= bitValue << bitIndex; // Zet het bit op de opgegeven waarde
}
/**
 * This function reads a value of a bit in a given byte on a given index.
 */
export function getBit(bitIndex: number, byteIndex: number, dataArray: Uint8Array): number {
  return (dataArray[byteIndex]! & (1 << bitIndex)) >> bitIndex;
}
