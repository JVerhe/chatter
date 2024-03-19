//author: Robbe Titeca, Thomas Borry
//date: 30/10/2023

import type { Snowflake } from '../protocol/common.mjs';

export abstract class Message {
  // Protected Class Variables
  _id: Snowflake;
  _senderID: Snowflake;
  _channelID: Snowflake;
  _timestamp: Date;

  /**
   * Creates a MESSAGE Object
   * @param id The message ID [KEY]
   * @param senderID The ID of the user who sent the message
   * @param channelID The ID of the channel where the message was sent
   * @param timestamp The timestamp when the message was sent
   */
  constructor(id: Snowflake, senderID: Snowflake, channelID: Snowflake, timestamp: Date) {
    if (this.constructor === Message) {
      throw new Error("Unable to instantiate a Message object! Instantiate a 'TextMessage' or 'FileMessage' instead.");
    }

    this._id = id;
    this._senderID = senderID;
    this._channelID = channelID;
    this._timestamp = timestamp;
  }

  /**
   * Returns the ID of the message [KEY]
   */
  get id(): Snowflake {
    return this._id;
  }

  /**
   * Returns the ID of the User who sent the message
   */
  get senderID(): Snowflake {
    return this._senderID;
  }

  /**
   * Returns the ID of the channel where the message was sent
   */
  get channelID(): Snowflake {
    return this._channelID;
  }

  /**
   * Returns the timestamp when the message was sent
   */
  get timestamp(): Date {
    return this._timestamp;
  }

  abstract clone(): Message;

  abstract toJSON(): unknown;

  /**
   * Changes the senderID of the Message to 'deleted-user'
   */
  anonymizeSender() {
    this._senderID = 0n;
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
  constructor(text: string, id: Snowflake, senderID: Snowflake, channelID: Snowflake, timestamp: Date) {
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
  override toJSON() {
    return {
      id: this._id.toString(),
      senderID: this._senderID.toString(),
      channelID: this._channelID.toString(),
      sendAtUtcTimestamp: this._timestamp.getTime(),
      text: this.#text,
    };
  }

  /**
   * Clones the TextMessage with a copy of the Arributes
   */
  override clone(): TextMessage {
    return new TextMessage(this.#text, this._id, this._senderID, this._channelID, this._timestamp);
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
  constructor(path: string, id: Snowflake, senderID: Snowflake, channelID: Snowflake, timestamp: Date) {
    super(id, senderID, channelID, timestamp);

    this.#path = path;
  }

  /**
   * Returns the file path
   */
  get path(): string {
    return this.#path;
  }

  /**
   * Returns a JSON representation of the MESSAGE object
   */
  override toJSON() {
    return {
      id: this._id.toString(),
      senderID: this._senderID.toString(),
      channelID: this._channelID.toString(),
      sendAtUtcTimestamp: this._timestamp.getTime(),
      path: this.#path,
    };
  }

  override clone(): FileMessage {
    return new FileMessage(this.#path, this._id, this._senderID, this._channelID, this._timestamp);
  }
}
