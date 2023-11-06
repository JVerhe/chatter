import { z } from 'zod';

export class Message {
  #messageID: number;
  #senderID: number;
  #channelID: number;
  #sendAtUtcTimestamp: Date;

  constructor(messageID: number, senderID: number, channelID: number, sendAtUtcTimestamp: Date) {
    this.#messageID = messageID;
    this.#senderID = senderID;
    this.#channelID = channelID;
    this.#sendAtUtcTimestamp = sendAtUtcTimestamp;
  }

  get getMessage_ID() {
    return this.#messageID;
  }

  get getSender_ID() {
    return this.#senderID;
  }

  get Channel_ID() {
    return this.#channelID;
  }

  public getTimeStamp() {
    return this.#sendAtUtcTimestamp;
  }
}
