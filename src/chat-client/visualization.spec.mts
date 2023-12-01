// @author Thomas Borry
// 2023-11-27

import { Channel } from '../chat-server/channel.mjs';
import { createChannelsOverview, createMessagesOverview } from './visualization.mjs';
import { it, expect, describe } from 'vitest';
import { Message, TextMessage } from '../chat-server/message.mjs';
import { User } from '../chat-server/user.mjs';

// Example that prints channels and their number of messages
// + example that prints all messages in a channel

/*
const message1 = new TextMessage('message1', 0, '0', 0, new Date(101));
const message2 = new TextMessage('message2', 1, '0', 0, new Date(102));
const message3 = new TextMessage('message3', 2, '1', 0, new Date(103));
const message4 = new TextMessage('message4', 3, '0', 1, new Date(104));
const message5 = new TextMessage('message5', 4, '1', 1, new Date(105));
const message6 = new TextMessage('message6', 5, '1', 1, new Date(106));
const UsersChannel1 = new Set<string>();
UsersChannel1.add('Thomas');
UsersChannel1.add('John');
const channel1 = new Channel(0, UsersChannel1, [0, 1, 2], 'channel1');
const UsersChannel2 = new Set<string>();
UsersChannel2.add('Thomas');
UsersChannel2.add('John');
const channel2 = new Channel(1, UsersChannel2, [3, 4, 5], 'channel2');
const channel3 = new Channel(2, UsersChannel2, [3, 4, 5, 6, 7], 'channel3');
const channel4 = new Channel(2, UsersChannel2, [3, 4, 5, 6, 7, 8], 'channel4');
const channel5 = new Channel(2, UsersChannel2, [3, 4, 5, 6, 7, 8, 9, 10], 'channel5');
const activeChannelsUser1 = new Set<number>();
activeChannelsUser1.add(0);
activeChannelsUser1.add(1);
const user1 = new User('Thomas', '@gmail', new Date(107), '', activeChannelsUser1, new Date(200), true);
const activeChannelsUser2 = new Set<number>();
activeChannelsUser2.add(0);
activeChannelsUser2.add(1);
const user2 = new User('John', '@gmail', new Date(108), '', activeChannelsUser2, new Date(200), true);
const channels = [
  channel1.displayName,
  channel2.displayName,
  channel3.displayName,
  channel4.displayName,
  channel5.displayName,
];
const channelMessages = [
  channel1.messagesIDs.length,
  channel2.messagesIDs.length,
  channel3.messagesIDs.length,
  channel4.messagesIDs.length,
  channel5.messagesIDs.length,
];
const users = [user1, user2];
const messages = [message1, message2, message3, message4, message5, message6];
const possibleColors = ['magenta', 'red', 'blue', 'green'];
createChannelsOverview(channels, channelMessages);
createMessagesOverview(channel1, messages, users, possibleColors, 'cyan');
createMessagesOverview(channel2, messages, users, possibleColors, 'cyan');
*/

describe('dummy', () => {
  it('', () => {
    expect(1).toEqual(1);
  });
});
