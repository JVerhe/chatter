// @author Briek Morel
// @date 2024-02-17

import { z } from 'zod';

export const Snowflake = z.coerce.bigint();
export type Snowflake = z.infer<typeof Snowflake>;

/**
 * ZOD-schemas for Message-types and Files
 */
// checking that it's a view is sufficient, cborg will return binary buffers as uint8arrays
export const uint8array: z.ZodType<Uint8Array> = z.custom<Uint8Array>((data) => {
  return ArrayBuffer.isView(data);
});

export type uint8array = z.infer<typeof uint8array>;

export const generateSnowflake: () => Snowflake = (() => {
  let lastTime: number = Date.now();
  let counter: bigint = 0n;

  return function (): Snowflake {
    const time = Date.now();
    if (time > lastTime) {
      lastTime = time;
      counter = 0n;
    }
    if (counter > 0xffff) {
      throw 'Tried to generate more than 65536 snowflakes in a single millisecond';
    }
    return (BigInt(time) << 16n) | counter++;
  };
})();

export function extractTimestamp(flake: Snowflake): number {
  return Number(flake >> 16n);
}

export function flakeFromDate(date: number): Snowflake {
  return BigInt(date) << 16n;
}
