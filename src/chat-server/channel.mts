//author: Tom Schraepen
//date: 30/10/2023

export class Channel {
  #id: number;
  #userIDs: string[] = [];
  #messageIDs: number[] = [];
  #displayName: string;

  /**
   * Creates a CHANNEL object
   * @param id The channel ID [KEY]
   * @param userIDs The IDs of the users which have access to this channel
   * @param messageIDs The IDS of the messages send in this channel
   * @param displayName
   */
  constructor(id: number, userIDs: string[], messageIDs: number[], displayName: string) {
    this.#id = id;
    this.#userIDs = userIDs;
    this.#messageIDs = messageIDs;
    this.#displayName = displayName;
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
   * Returns the display-name of this channel
   */
  get displayName(): string {
    return this.#displayName;
  }

  /**
   * Returns a JSON representation of this object
   */
  toJSON() {
    return {
      id: this.#id,
      userIDs: this.#userIDs,
      messageIDs: this.#messageIDs,
      displayName: this.#displayName,
    };
  }

  /**
   * Changes the display-name of this Channel
   * @param name The new display-name
   */
  setDisplayName(name: string): void {
    this.#displayName = name;
  }

  /**
   * Adds a User to this Channel
   * @param email The email of the User [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  addUser(email: string): boolean {
    if (!this.#userIDs.includes(email)) {
      this.#userIDs.push(email);
      return true;
    }
    return false;
  }

  /**
   * Removes a User from this Channel
   * @param email The email of the User [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  removeUser(email: string): boolean {
    if (this.#userIDs.includes(email)) {
      this.#userIDs = this.#userIDs.filter((id) => id !== email);
      return true;
    }
    return false;
  }

  /**
   * Adds a Message to this Channel
   * @param id The ID of the Message [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  addMessage(id: number): boolean {
    if (!this.#messageIDs.includes(id)) {
      this.#messageIDs.push(id);
      return true;
    }
    return false;
  }

  /**
   * Removes a Message from this Channel
   * @param id The ID of the Message [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  removeMessage(id_message: number): boolean {
    if (this.#messageIDs.includes(id_message)) {
      this.#messageIDs = this.#messageIDs.filter((message) => message !== id_message);
      return true;
    }
    return false;
  }
}
