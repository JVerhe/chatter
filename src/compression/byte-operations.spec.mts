// @author Thomas Borry, Kobus Michielsen
// 2023-11-18

import { expect, describe, it } from 'vitest';
import {
  modifyBytes,
  modifyBytesFromString,
  bytesFromStringAlt2,
  readBytes,
  readBytesAsString,
} from './byte-operations.mjs';

/*
 * Testen modifyBytes
 */

describe('modifyBytes', () => {
  it('can modify a byte so that it creates 7 as a Uint8Array', () => {
    const bits = [0, 0, 0, 0, 0, 1, 1, 1];
    const byteStream = new Uint8Array(1);
    expect(byteStream).toEqual(new Uint8Array([0]));
    modifyBytes(bits, byteStream);
    expect(byteStream).toEqual(new Uint8Array([7]));
  });
  it('can modify a byte so that it creates 145 as a Uint8Array', () => {
    const bits = [1, 0, 0, 1, 0, 0, 0, 1];
    const byteStream = new Uint8Array(1);
    expect(byteStream).toEqual(new Uint8Array([0]));
    modifyBytes(bits, byteStream);
    expect(byteStream).toEqual(new Uint8Array([145]));
  });
  it('can work with multiple bytes so that it creates [7, 145] as a Uint8Array', () => {
    const bits = [0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1];
    const byteStream = new Uint8Array(2);
    expect(byteStream).toEqual(new Uint8Array([0, 0]));
    modifyBytes(bits, byteStream);
    expect(byteStream).toEqual(new Uint8Array([7, 145]));
  });
});

/*
 * Testen modifyBytesFromString
 */

describe('modifyBytesFromString', () => {
  it('can modify a byte so that it creates 7 as a Uint8Array', () => {
    const bits = '00000111';
    const byteStream = new Uint8Array(1);
    expect(byteStream).toEqual(new Uint8Array([0]));
    modifyBytesFromString(bits, byteStream);
    expect(byteStream).toEqual(new Uint8Array([7]));
  });
  it('can modify a byte so that it creates 145 as a Uint8Array', () => {
    const bits = '10010001';
    const byteStream = new Uint8Array(1);
    expect(byteStream).toEqual(new Uint8Array([0]));
    modifyBytesFromString(bits, byteStream);
    expect(byteStream).toEqual(new Uint8Array([145]));
  });
  it('can work with multiple bytes so that it creates [7, 145] as a Uint8Array', () => {
    const bits = '0000011110010001';
    const byteStream = new Uint8Array(2);
    expect(byteStream).toEqual(new Uint8Array([0, 0]));
    modifyBytesFromString(bits, byteStream);
    expect(byteStream).toEqual(new Uint8Array([7, 145]));
  });
});

/*
 * Testen modifyBytesFromStringAlt
 */

describe('modifyBytesFromStringAlt2', () => {
  it('can modify a byte so that it creates 7 as a Uint8Array', () => {
    const bits = '00000111';
    let byteStream = new Uint8Array(1);
    expect(byteStream).toEqual(new Uint8Array([0]));
    byteStream = bytesFromStringAlt2(bits, byteStream.length);
    expect(byteStream).toEqual(new Uint8Array([7]));
  });
  it('can modify a byte so that it creates 145 as a Uint8Array', () => {
    const bits = '10010001';
    let byteStream = new Uint8Array(1);
    expect(byteStream).toEqual(new Uint8Array([0]));
    byteStream = bytesFromStringAlt2(bits, byteStream.length);
    expect(byteStream).toEqual(new Uint8Array([145]));
  });
  it('can work with multiple bytes so that it creates [7, 145] as a Uint8Array', () => {
    const bits = '0000011110010001';
    let byteStream = new Uint8Array(2);
    expect(byteStream).toEqual(new Uint8Array([0, 0]));
    byteStream = bytesFromStringAlt2(bits, byteStream.length);
    expect(byteStream).toEqual(new Uint8Array([7, 145]));
  });
});

/*
 * Testen readBytes
 */

describe('readBytes', () => {
  it('can read the right bitstream of 7 as Uint8Array', () => {
    const bitStreamLength = 8;
    const byteStream = new Uint8Array([7]);
    expect(readBytes(bitStreamLength, byteStream)).toEqual([0, 0, 0, 0, 0, 1, 1, 1]);
  });
  it('can read the right bitstream of 145 as Uint8Array', () => {
    const bitStreamLength = 8;
    const byteStream = new Uint8Array([145]);
    expect(readBytes(bitStreamLength, byteStream)).toEqual([1, 0, 0, 1, 0, 0, 0, 1]);
  });
  it('can read the right bitstream of [7, 145] as Uint8Array', () => {
    const bitStreamLength = 16;
    const byteStream = new Uint8Array([7, 145]);
    expect(readBytes(bitStreamLength, byteStream)).toEqual([0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1]);
  });
});

/*
 * Testen readBytesAsString
 */

describe('readBytes', () => {
  it('can read the right bitstream of 7 as Uint8Array', () => {
    const bitStreamLength = 8;
    const byteStream = new Uint8Array([7]);
    expect(readBytesAsString(bitStreamLength, byteStream)).toEqual('00000111');
  });
  it('can read the right bitstream of 145 as Uint8Array', () => {
    const bitStreamLength = 8;
    const byteStream = new Uint8Array([145]);
    expect(readBytesAsString(bitStreamLength, byteStream)).toEqual('10010001');
  });
  it('can read the right bitstream of [7, 145] as Uint8Array', () => {
    const bitStreamLength = 16;
    const byteStream = new Uint8Array([7, 145]);
    expect(readBytesAsString(bitStreamLength, byteStream)).toEqual('0000011110010001');
  });
});
