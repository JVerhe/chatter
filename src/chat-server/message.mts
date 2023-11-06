import { z } from 'zod';

export class Message {
  #id: number;
  #senderID: number;
  #channelID: number;
  #timestamp: Date;

  constructor(id: number, senderID: number, channelID: number, timestamp: Date) {
    this.#id = id;
    this.#senderID = senderID;
    this.#channelID = channelID;
    this.#timestamp = timestamp;
  }

  get id() {
    return this.#id;
  }

  get senderID() {
    return this.#senderID;
  }

  get channelID() {
    return this.#channelID;
  }

  get timestamp() {
    return this.#timestamp;
  }
}
