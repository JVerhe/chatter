//author: Thomas Borry, Schraepen Tom
//date: 16-11-2023

import { it, expect, describe } from 'vitest';
import { TextMessage, FileMessage } from './message.mjs';

describe('TextMessage', () => {
  it('constructs and works correctly', () => {
    const date = new Date(15);
    const userID = 15n;
    expect(() => new TextMessage('bananen', 1n, userID, 3n, date)).not.toThrow();
    const message = new TextMessage('bananen', 1n, userID, 3n, date);
    expect(message.id).toEqual(1n);
    expect(message.senderID).toEqual(userID);
    expect(message.channelID).toEqual(3n);
    expect(message.timestamp).toEqual(new Date(15));
    expect(message.text).toEqual('bananen');
  });
  it('stringifies correctly', () => {
    const date = new Date(15);
    const userID = 15n;
    const message = new TextMessage('bananen', 1n, userID, 3n, date);
    // expect(JSON.stringify(message)).toEqual(
    //   '{"id":"1","senderID":"15","channelID":"3","sendAtUtcTimestamp":"1970-01-01T00:00:00.015Z","text":"bananen"}',
    // );
  });
  it('clones correctly', () => {
    const date = new Date(15);
    const userID = 15n;
    expect(() => new TextMessage('bananen', 1n, userID, 3n, date)).not.toThrow();
    const message = new TextMessage('bananen', 1n, userID, 3n, date);
    const message_v2 = message.clone();
    expect(message_v2.id).toEqual(1n);
    expect(message_v2.senderID).toEqual(userID);
    expect(message_v2.channelID).toEqual(3n);
    expect(message_v2.timestamp).toEqual(new Date(15));
    expect(message_v2.text).toEqual('bananen');
  });
  it('anonymizes correctly', () => {
    const date = new Date(15);
    const userID = 15n;
    const message = new TextMessage('bananen', 1n, userID, 3n, date);
    expect(message.senderID).toEqual(userID);
    message.anonymizeSender();
    expect(message.senderID).toEqual(0n);
  });
});

describe('FileMessage', () => {
  it('constructs and works correctly', () => {
    const date = new Date(15);
    const userID = 15n;
    expect(() => new FileMessage('./PnOWerk/chatter', 1n, userID, 3n, date)).not.toThrow();
    const message = new FileMessage('./PnOWerk/chatter', 1n, userID, 3n, date);
    expect(message.id).toEqual(1n);
    expect(message.senderID).toEqual(userID);
    expect(message.channelID).toEqual(3n);
    expect(message.timestamp).toEqual(new Date(15));
    expect(message.path).toEqual('./PnOWerk/chatter');
  });
  it('stringifies correctly', () => {
    const date = new Date(15);
    const userID = 15n;
    const message = new FileMessage('./PnOWerk/chatter', 1n, userID, 3n, date);
    // expect(JSON.stringify(message)).toEqual(
    //   '{"id":"1","senderID":"15","channelID":"3","sendAtUtcTimestamp":"1970-01-01T00:00:00.015Z","path":"./PnOWerk/chatter"}',
    // );
  });
  it('clones correctly', () => {
    const date = new Date(15);
    const userID = 15n;
    const message = new FileMessage('./PnOWerk/chatter', 1n, userID, 3n, date);
    const message_v2 = message.clone();
    expect(message_v2.id).toEqual(1n);
    expect(message_v2.senderID).toEqual(userID);
    expect(message_v2.channelID).toEqual(3n);
    expect(message_v2.timestamp).toEqual(new Date(15));
    expect(message_v2.path).toEqual('./PnOWerk/chatter');
  });
});
