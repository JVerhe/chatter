//author: Thomas Borry
//date: 30/10/2023

import { it, expect, describe } from 'vitest';
import { Message } from './message.mjs';

describe('Message', () => {
  it('works correctly', () => {
    const date = new Date(15);
    expect(() => new Message(1, 'userA@kul.be', 3, date)).not.toThrow();
    const message = new Message(1, 'userA@kul.be', 3, date);
    expect(message.id).toEqual(1);
    expect(message.senderID).toEqual('userA@kul.be');
    expect(message.channelID).toEqual(3);
    expect(message.timestamp).toEqual(new Date(15));
  });
  it('stringifies correctly', () => {
    const date = new Date(15);
    expect(() => new Message(1, 'userA@kul.be', 3, date)).not.toThrow();
    const message = new Message(1, 'userA@kul.be', 3, date);
    expect(JSON.stringify(message)).toEqual(
      '{"id":1,"senderID":"userA@kul.be","channelID":3,"sendAtUtcTimestamp":"1970-01-01T00:00:00.015Z"}',
    );
  });
});
