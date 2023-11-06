//author: Thomas Borry
//date: 30/10/2023

export class Message {
  #id: number;
  #senderID: string;
  #channelID: number;
  #timestamp: Date;

  constructor(id: number, senderID: string, channelID: number, timestamp: Date) {
    this.#id = id;
    this.#senderID = senderID;
    this.#channelID = channelID;
    this.#timestamp = timestamp;
  }

  get id(): number {
    return this.#id;
  }

  get senderID(): string {
    return this.#senderID;
  }

  get channelID(): number {
    return this.#channelID;
  }

  get timestamp(): Date {
    return this.#timestamp;
  }
}
