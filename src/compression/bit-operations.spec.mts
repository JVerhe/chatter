// @author Thomas Borry
// 2023-11-17

import { expect, describe, it } from 'vitest';
import { getBit, setBit } from './bit-operations.mjs';

/*
 * Testen setBit
 */
describe('setBit', () => {
  it('can set a bit on the right place so that it creates 1 as a Uint8Array', () => {
    const bit = 1;
    const bitIndex = 7;
    const byteIndex = 0;
    const dataArray = new Uint8Array(1);
    setBit(bit, 7 - bitIndex, byteIndex, dataArray);
    expect(dataArray).toEqual(new Uint8Array([1]));
  });
  it('can set a bit on the right place so that it creates 128 as a Uint8Array', () => {
    const bit = 1;
    const bitIndex = 0;
    const byteIndex = 0;
    const dataArray = new Uint8Array(1);
    setBit(bit, 7 - bitIndex, byteIndex, dataArray);
    expect(dataArray).toEqual(new Uint8Array([128]));
  });
  it('can set a bit on the right place so that it creates 127 as a Uint8Array', () => {
    const bit = 1;
    const byteIndex = 0;
    const dataArray = new Uint8Array(1);
    for (let bitIndex = 7; bitIndex > 0; bitIndex--) {
      setBit(bit, 7 - bitIndex, byteIndex, dataArray);
    }
    expect(dataArray).toEqual(new Uint8Array([127]));
  });
});

/*
 * Testen gitBit
 */
describe('getBit', () => {
  it('can select the right bit from 1 as a Uint8Array', () => {
    let bitIndex = 7;
    const byteIndex = 0;
    const dataArray = new Uint8Array([1]);
    expect(getBit(7 - bitIndex, byteIndex, dataArray)).toEqual(1);
    bitIndex = 6;
    expect(getBit(7 - bitIndex, byteIndex, dataArray)).toEqual(0);
  });
  it('can select the right bit from 128 as a Uint8Array', () => {
    let bitIndex = 0;
    const byteIndex = 0;
    const dataArray = new Uint8Array([128]);
    expect(getBit(7 - bitIndex, byteIndex, dataArray)).toEqual(1);
    bitIndex = 7;
    expect(getBit(7 - bitIndex, byteIndex, dataArray)).toEqual(0);
  });
  it('can select the right bit from 1 as a Uint8Array', () => {
    let bitIndex = 7;
    const byteIndex = 0;
    const dataArray = new Uint8Array([127]);
    expect(getBit(7 - bitIndex, byteIndex, dataArray)).toEqual(1);
    bitIndex = 6;
    expect(getBit(7 - bitIndex, byteIndex, dataArray)).toEqual(1);
    bitIndex = 0;
    expect(getBit(7 - bitIndex, byteIndex, dataArray)).toEqual(0);
  });
});
