import { Channel } from './channel.mjs';
import { it, expect, describe } from 'vitest';

describe('Channel', () => {
  it('constructs succesfully', () => {
    const user_id: string[] = new Array<string>('a@be', 'b@be', 'c@be');
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;

    expect(() => new Channel(id, user_id, message_id)).not.toThrow();
    const channel = new Channel(id, user_id, message_id);

    expect(channel.getID()).toEqual(id);
    expect(channel.getUsers()).toEqual(user_id);
    expect(channel.getMessages()).toEqual(message_id);
  });
});
