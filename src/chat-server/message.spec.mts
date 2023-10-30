import { it, expect, describe } from 'vitest';
import { Message } from './message.mjs';

describe('Constructor and getters', () => {
  it('work correctly', () => {
    const date = new Date(15);
    expect(() => new Message(1, 2, 3, date)).not.toThrow();
    const message = new Message(1, 2, 3, date);
    expect(message.getMessage_ID()).toEqual(1);
    expect(message.getSender_ID()).toEqual(2);
    expect(message.getChannel_ID()).toEqual(3);
    expect(message.getTimeStamp()).toEqual(new Date(15));
  });
});
