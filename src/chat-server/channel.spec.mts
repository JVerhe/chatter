//author: Tom Schraepen
//date: 30/10/2023

import { Channel } from './channel.mjs';
import { it, expect, describe } from 'vitest';

describe('Channel', () => {
  it('constructs succesfully', () => {
    const user_id: string[] = new Array<string>('a@be', 'b@be', 'c@be');
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;

    expect(() => new Channel(id, user_id, message_id)).not.toThrow();
    const channel = new Channel(id, user_id, message_id);

    expect(channel.id).toEqual(id);
    expect(channel.userIDs).toEqual(user_id);
    expect(channel.messagesIDs).toEqual(message_id);
  });
  it('gets the attributes correctly', () => {
    const user_id: string[] = new Array<string>('a@be', 'b@be', 'c@be');
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;

    const channel = new Channel(id, user_id, message_id);

    expect(channel.id).toEqual(id);
    expect(channel.userIDs).toEqual(user_id);
    expect(channel.messagesIDs).toEqual(message_id);
  });
  it('stringifies correclty', () => {
    const user_id: string[] = new Array<string>('a@be', 'b@be', 'c@be');
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;

    const channel = new Channel(id, user_id, message_id);

    expect(JSON.stringify(channel)).toEqual('{"id":500,"userIDs":["a@be","b@be","c@be"],"messageIDs":[1,2,3]}');
  });
});
