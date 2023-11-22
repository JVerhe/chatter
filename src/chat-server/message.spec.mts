//author: Thomas Borry, Schraepen Tom
//date: 16-11-2023

import { it, expect, describe } from 'vitest';
import { Message, TextMessage, FileMessage } from './message.mjs';

describe('Message', () => {
  it('throws when initiated', () => {
    const date = new Date(15);
    expect(() => new Message(1, 'userA@kul.be', 3, date)).toThrow();
  });
});

describe('TextMessage', () => {
  it('constructs and works correctly', () => {
    const date = new Date(15);
    expect(() => new TextMessage('bananen', 1, 'userA@kul.be', 3, date)).not.toThrow();
    const message = new TextMessage('bananen', 1, 'userA@kul.be', 3, date);
    expect(message.id).toEqual(1);
    expect(message.senderID).toEqual('userA@kul.be');
    expect(message.channelID).toEqual(3);
    expect(message.timestamp).toEqual(new Date(15));
    expect(message.text).toEqual('bananen');
  });
  it('stringifies correctly', () => {
    const date = new Date(15);
    const message = new TextMessage('bananen', 1, 'userA@kul.be', 3, date);
    expect(JSON.stringify(message)).toEqual(
      '{"id":1,"senderID":"userA@kul.be","channelID":3,"sendAtUtcTimestamp":"1970-01-01T00:00:00.015Z","text":"bananen"}',
    );
  });
  it('clones correctly', () => {
    const date = new Date(15);
    expect(() => new TextMessage('bananen', 1, 'userA@kul.be', 3, date)).not.toThrow();
    const message = new TextMessage('bananen', 1, 'userA@kul.be', 3, date);
    const message_v2 = message.clone();
    expect(message_v2.id).toEqual(1);
    expect(message_v2.senderID).toEqual('userA@kul.be');
    expect(message_v2.channelID).toEqual(3);
    expect(message_v2.timestamp).toEqual(new Date(15));
    expect(message_v2.text).toEqual('bananen');
  });
  it('anonymizes correctly', () => {
    const date = new Date(15);
    const message = new TextMessage('bananen', 1, 'userA@kul.be', 3, date);
    expect(message.senderID).toEqual('userA@kul.be');
    message.anonymizeSender();
    expect(message.senderID).toEqual('deleted-user');
  });
});

describe('FileMessage', () => {
  it('constructs and works correctly', () => {
    const date = new Date(15);
    expect(() => new FileMessage('./PnOWerk/chatter', 1, 'userA@kul.be', 3, date)).not.toThrow();
    const message = new FileMessage('./PnOWerk/chatter', 1, 'userA@kul.be', 3, date);
    expect(message.id).toEqual(1);
    expect(message.senderID).toEqual('userA@kul.be');
    expect(message.channelID).toEqual(3);
    expect(message.timestamp).toEqual(new Date(15));
    expect(message.path).toEqual('./PnOWerk/chatter');
  });
  it('stringifies correctly', () => {
    const date = new Date(15);
    const message = new FileMessage('./PnOWerk/chatter', 1, 'userA@kul.be', 3, date);
    expect(JSON.stringify(message)).toEqual(
      '{"id":1,"senderID":"userA@kul.be","channelID":3,"sendAtUtcTimestamp":"1970-01-01T00:00:00.015Z","path":"./PnOWerk/chatter"}',
    );
  });
  it('clones correctly', () => {
    const date = new Date(15);
    const message = new FileMessage('./PnOWerk/chatter', 1, 'userA@kul.be', 3, date);
    const message_v2 = message.clone();
    expect(message_v2.id).toEqual(1);
    expect(message_v2.senderID).toEqual('userA@kul.be');
    expect(message_v2.channelID).toEqual(3);
    expect(message_v2.timestamp).toEqual(new Date(15));
    expect(message_v2.path).toEqual('./PnOWerk/chatter');
  });
});
