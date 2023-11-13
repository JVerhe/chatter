//author: Thomas Borry
//date: 30/10/2023

export class Message {
  #id: number;
  #senderID: string;
  #channelID: number;
  #timestamp: Date;

  /**
   * Creates a MESSAGE Object
   * @param id The message ID [KEY]
   * @param senderID The ID of the user who sent the message
   * @param channelID The ID of the channel where the message was sent
   * @param timestamp The timestamp when the message was sent
   */
  constructor(id: number, senderID: string, channelID: number, timestamp: Date) {
    this.#id = id;
    this.#senderID = senderID;
    this.#channelID = channelID;
    this.#timestamp = timestamp;
  }

  /**
   * Returns the ID of the message [KEY]
   */
  get id(): number {
    return this.#id;
  }

  /**
   * Returns the ID of the User who sent the message
   */
  get senderID(): string {
    return this.#senderID;
  }

  /**
   * Returns the ID of the channel where the message was sent
   */
  get channelID(): number {
    return this.#channelID;
  }

  /**
   * Returns the timestamp when the message was sent
   */
  get timestamp(): Date {
    return this.#timestamp;
  }

  /**
   * Returns a JSON representation of the MESSAGE object
   */
  toJSON() {
    return {
      id: this.#id,
      senderID: this.#senderID,
      channelID: this.#channelID,
      sendAtUtcTimestamp: this.#timestamp,
    };
  }
}
