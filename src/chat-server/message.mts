//author: Thomas Borry, Schraepen Tom, Robbe Titeca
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

  clone(): Message {
    throw new Error('This Function should be overriden by its Subclasses');
  }

  toJSON() {
    throw new Error('This Function should be overriden by its Subclasses');
  }

  /**
   * Changes the senderID of the Message to 'deleted-user'
   */
  anonymizeSender() {
    this._senderID = 'deleted-user';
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
  override toJSON() {
    return {
      id: this._id,
      senderID: this._senderID,
      channelID: this._channelID,
      sendAtUtcTimestamp: this._timestamp,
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
  constructor(path: string, id: number, senderID: string, channelID: number, timestamp: Date) {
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
      id: this._id,
      senderID: this._senderID,
      channelID: this._channelID,
      sendAtUtcTimestamp: this._timestamp,
      path: this.#path,
    };
  }

  override clone(): FileMessage {
    return new FileMessage(this.#path, this._id, this._senderID, this._channelID, this._timestamp);
  }
}
