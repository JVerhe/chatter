//author: Thomas Borry
//date: 30/10/2023

export class Message {
  // Protected Class Variables
  _id: number;
  _senderID: string;
  _channelID: number;
  _timestamp: Date;

  /**
   * Creates a MESSAGE Object
   * @param id The message ID [KEY]
   * @param senderID The ID of the user who sent the message
   * @param channelID The ID of the channel where the message was sent
   * @param timestamp The timestamp when the message was sent
   */
  constructor(id: number, senderID: string, channelID: number, timestamp: Date) {
    if (this.constructor === Message) {
      throw new Error("Unable to instantiate a message object! Instantiate a 'TextMessage' or 'FileMessage' instead.");
    }

    this._id = id;
    this._senderID = senderID;
    this._channelID = channelID;
    this._timestamp = timestamp;
  }

  /**
   * Returns the ID of the message [KEY]
   */
  get id(): number {
    return this._id;
  }

  /**
   * Returns the ID of the User who sent the message
   */
  get senderID(): string {
    return this._senderID;
  }

  /**
   * Returns the ID of the channel where the message was sent
   */
  get channelID(): number {
    return this._channelID;
  }

  /**
   * Returns the timestamp when the message was sent
   */
  get timestamp(): Date {
    return this._timestamp;
  }
}

export class TextMessage extends Message {
  #text: string;

  /**
   * Creates a  TEXTMESSAGE Object
   * @param text The message text
   * @param id The message ID [KEY]
   * @param senderID The ID of the user who sent the message
   * @param channelID The ID of the channel where the message was sent
   * @param timestamp The timestamp when the message was sent
   */
  constructor(text: string, id: number, senderID: string, channelID: number, timestamp: Date) {
    super(id, senderID, channelID, timestamp);

    this.#text = text;
  }

  /**
   * Returns the message text
   */
  get text(): string {
    return this.#text;
  }

  /**
   * Returns a JSON representation of the MESSAGE object
   */
  toJSON() {
    return {
      id: super._id,
      senderID: super._senderID,
      channelID: super._channelID,
      sendAtUtcTimestamp: super._timestamp,
      text: this.#text,
    };
  }
}

export class FileMessage extends Message {
  #path: string;

  /**
   * Creates a FILEMESSAGE Object
   * @param path The message filepath
   * @param id The message ID [KEY]
   * @param senderID The ID of the user who sent the message
   * @param channelID The ID of the channel where the message was sent
   * @param timestamp The timestamp when the message was sent
   */
  constructor(path: string, id: number, senderID: string, channelID: number, timestamp: Date) {
    super(id, senderID, channelID, timestamp);

    this.#path = path;
  }

  /**
   * Returns the file path
   */
  getPath(): string {
    return this.#path;
  }

  /**
   * Returns a JSON representation of the MESSAGE object
   */
  toJSON() {
    return {
      id: super._id,
      senderID: super._senderID,
      channelID: super._channelID,
      sendAtUtcTimestamp: super._timestamp,
      path: this.#path,
    };
  }
}
