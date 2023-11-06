import { it, expect, describe } from 'vitest';
import { Message } from './message.mjs';

describe('Constructor and getters', () => {
  it('work correctly', () => {
    const date = new Date(15);
    expect(() => new Message(1, 2, 3, date)).not.toThrow();
    const message = new Message(1, 2, 3, date);
    expect(message.id).toEqual(1);
    expect(message.senderID).toEqual(2);
    expect(message.channelID).toEqual(3);
    expect(message.timestamp).toEqual(new Date(15));
  });
});
