//author: Florian De Smedt
//date: 30/10/2023

export class User {
  #username: string;
  #email: string;
  #lastSeenUtcTimestamp: Date;
  #hashedPass: string;
  #channelIDs: number[];
  #selfDestructAtUtcTimestamp: Date;

  /**
   * Creates a USER object
   * @param username The username of the user
   * @param email The email of the user [KEY]
   * @param lastSeenUtcTimestamp The last time the user was seen on the server
   * @param hashedPass The hashed password
   * @param channelIDs The IDs of the channels where the user has access to
   * @param selfDestructAtUtcTimestamp The timestamp when the user should be deleted from the database
   */
  constructor(
    username: string,
    email: string,
    lastSeenUtcTimestamp: Date,
    hashedPass: string,
    channelIDs: number[],
    selfDestructAtUtcTimestamp: Date,
  ) {
    this.#username = username;
    this.#email = email;
    this.#lastSeenUtcTimestamp = lastSeenUtcTimestamp;
    this.#hashedPass = hashedPass;
    this.#channelIDs = channelIDs;

    // Destruct User After 30 Days of Inactivity
    this.#selfDestructAtUtcTimestamp = selfDestructAtUtcTimestamp;
  }

  /**
   * Changes the username of the user
   * @param username The new username
   */
  setUsername(username: string) {
    this.#username = username;
  }

  /**
   * Returns the username of the user
   */
  get username(): string {
    return this.#username;
  }

  /**
   * Returns the email of the user [KEY]
   */
  get email(): string {
    return this.#email;
  }

  /**
   * Changes the timestamp when the user was last seen on the server
   * @param lastSeenUtcTimestamp The new timestamp
   */
  setLastSeenUtcTimestamp(lastSeenUtcTimestamp: Date) {
    this.#lastSeenUtcTimestamp = lastSeenUtcTimestamp;
  }

  /**
   * Returns the timestamp when the user was last seen on the server
   */
  get lastSeenUtcTimestamp(): Date {
    return this.#lastSeenUtcTimestamp;
  }

  /**
   * Changes the hashed password of the user
   * @param hashed_pass The new hashed password
   */
  setHashedPass(hashed_pass: string) {
    this.#hashedPass = hashed_pass;
  }

  /**
   * Returns the hashed password of the user
   */
  get hashedPass(): string {
    return this.#hashedPass;
  }

  /**
   * Changes the channel IDs of the user
   * @param channelIDs The new channel IDs
   */
  setChannelIDs(channelIDs: number[]) {
    this.#channelIDs = channelIDs.slice();
  }

  /**
   * Grants the user access to the new channel
   * @param channelID The ID of the channel
   */
  addChannelID(channelID: number) {
    if (!this.#channelIDs.includes(channelID)) {
      this.#channelIDs.push(channelID);
    }
  }

  /**
   * Revokes the access of a user to a certain channel
   * @param channelID The ID of the channel
   */
  removeChannelID(channelID: number) {
    this.#channelIDs = this.#channelIDs.filter((id) => id !== channelID);
  }

  /**
   * Returns an array of the IDs of the channels where the user has access to
   */
  get channelIDs(): number[] {
    return this.#channelIDs.slice();
  }

  /**
   * Changes the timestamp when the user should be deleted from the database
   * @param selfDestructAtUtcTimestamp The new time of deletion
   */
  setSelfDestructAtUtcTimestamp(selfDestructAtUtcTimestamp: Date) {
    this.#selfDestructAtUtcTimestamp = selfDestructAtUtcTimestamp;
  }

  /**
   * Returns the timestamp when the user should be deleted from the database
   */
  get SelfDestructAtUtcTimestamp(): Date {
    return this.#selfDestructAtUtcTimestamp;
  }

  /**
   * Returns a JSON representation of the USER object
   */
  toJSON() {
    return {
      username: this.#username,
      email: this.#email,
      lastSeenUtcTimestamp: this.#lastSeenUtcTimestamp,
      hashedPass: this.#hashedPass,
      channelIDs: this.#channelIDs,
      selfDestructAtUtcTimestamp: this.#selfDestructAtUtcTimestamp,
    };
  }
}
