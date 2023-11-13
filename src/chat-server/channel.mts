//author: Tom Schraepen
//date: 30/10/2023

export class Channel {
  #id: number;
  #userIDs: string[] = [];
  #messageIDs: number[] = [];

  /**
   * Creates a CHANNEL object
   * @param id The channel ID [KEY]
   * @param userIDs The IDs of the users which have access to this channel
   * @param messageIDs The IDS of the messages send in this channel
   */
  constructor(id: number, userIDs: string[], messageIDs: number[]) {
    this.#id = id;
    this.#userIDs = userIDs;
    this.#messageIDs = messageIDs;
  }

  /**
   * Returns the ID of this Channel [KEY]
   */
  get id(): number {
    return this.#id;
  }

  /**
   * Returns an array of the IDs of the users which have access to this channel
   */
  get userIDs(): string[] {
    return this.#userIDs.slice();
  }

  /**
   * Returns an array of the IDs of the messages send in this channel
   */
  get messagesIDs(): number[] {
    return this.#messageIDs.slice();
  }

  /**
   * Returns a JSON representation of this object
   */
  toJSON() {
    return {
      id: this.#id,
      userIDs: this.#userIDs,
      messageIDs: this.#messageIDs,
    };
  }
}
