//author: Tom Schraepen
//date: 30/10/2023

import { Channel } from './channel.mjs';
import { it, expect, describe } from 'vitest';

describe('Channel', () => {
  it('constructs succesfully', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);

    expect(() => new Channel(id, user_id, message_id, display_name, moderator)).not.toThrow();
    const channel = new Channel(id, user_id, message_id, display_name, moderator);

    expect(channel.id).toEqual(id);
    expect(channel.userIDs).toEqual(user_id);
    expect(channel.messagesIDs).toEqual(message_id);
    expect(channel.displayName).toEqual(display_name);
    expect(channel.moderators).toEqual(moderator);
  });
  it('gets the attributes correctly', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator);

    expect(channel.id).toEqual(id);
    expect(channel.userIDs).toEqual(user_id);
    expect(channel.messagesIDs).toEqual(message_id);
    expect(channel.displayName).toEqual(display_name);
    expect(channel.moderators).toEqual(moderator);
  });
  it('stringifies correclty', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator);

    expect(JSON.stringify(channel)).toEqual(
      '{"id":500,"userIDs":["a@be","b@be","c@be"],"messageIDs":[1,2,3],"displayName":"main","moderators":["a@be","b@be"]}',
    );
  });
  it('mutates the properties correctly', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator);

    expect(channel.addUser('gren@dine')).toEqual(true);
    channel.setDisplayName('database');
    expect(channel.addMessage(5500)).toEqual(true);
    expect(channel.addModerator('gren@dine')).toEqual(true);

    expect(channel.messagesIDs).toEqual([1, 2, 3, 5500]);
    expect(channel.userIDs).toEqual(new Set(['a@be', 'b@be', 'c@be', 'gren@dine']));
    expect(channel.displayName).toEqual('database');
    expect(channel.moderators).toEqual(new Set(['a@be', 'b@be', 'gren@dine']));

    expect(channel.removeMessage(5500)).toEqual(true);
    expect(channel.removeUser('a@be')).toEqual(true);
    expect(channel.removeModerator('b@be')).toEqual(true);

    expect(channel.messagesIDs).toEqual([1, 2, 3]);
    expect(channel.userIDs).toEqual(new Set(['b@be', 'c@be', 'gren@dine']));
    expect(channel.moderators).toEqual(new Set(['gren@dine']));
  });
  it('makes a correct copy of itself', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator);
    const channel_v2 = channel.clone();

    expect(channel_v2.id).toEqual(id);
    expect(channel_v2.userIDs).toEqual(user_id);
    expect(channel_v2.messagesIDs).toEqual(message_id);
    expect(channel_v2.displayName).toEqual(display_name);
    expect(channel_v2.moderators).toEqual(moderator);

    // The attributes of the copies should be disconnected!
    user_id.delete('c@be');
    channel.addUser('d@be');
    channel_v2.addUser('e@be');
    channel.addModerator('f@be');
    channel_v2.addModerator('g@be');

    expect(channel.userIDs.has('c@be')).toEqual(true);
    expect(channel_v2.userIDs.has('c@be')).toEqual(true);
    expect(channel.userIDs.has('d@be')).toEqual(true);
    expect(channel_v2.userIDs.has('d@be')).toEqual(false);
    expect(channel.userIDs.has('e@be')).toEqual(false);
    expect(channel_v2.userIDs.has('e@be')).toEqual(true);
    expect(channel.moderators.has('f@be')).toEqual(true);
    expect(channel_v2.moderators.has('f@be')).toEqual(false);
    expect(channel.moderators.has('g@be')).toEqual(false);
    expect(channel_v2.moderators.has('g@be')).toEqual(true);
  });
  it('addUser returns false if userID is already in channel', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator);
    expect(channel.userIDs).toEqual(new Set(['a@be', 'b@be', 'c@be']));
    expect(channel.addUser('a@be')).toEqual(false);
    expect(channel.addUser('d@be')).toEqual(true);
    expect(channel.addModerator('a@be')).toEqual(false);
    expect(channel.addModerator('d@be')).toEqual(true);
  });
  it('addMessage returns false if messageID is already in channel', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator);
    expect(channel.messagesIDs).toEqual([1, 2, 3]);
    expect(channel.addMessage(2)).toEqual(false);
    expect(channel.addMessage(4)).toEqual(true);
  });

  it('delete message, when message does not exist returns false', () => {
    const user_id: Set<string> = new Set(['a@be', 'b@be', 'c@be']);
    const message_id: number[] = new Array<number>(1, 2, 3);
    const id: number = 500;
    const display_name: string = 'main';
    const moderator: Set<string> = new Set(['a@be', 'b@be']);

    const channel = new Channel(id, user_id, message_id, display_name, moderator);
    expect(channel.messagesIDs).toEqual([1, 2, 3]);
    expect(channel.removeMessage(4)).toEqual(false);
    expect(channel.removeMessage(2)).toEqual(true);
  });
});
