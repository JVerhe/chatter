//author: Florian De Smedt, Schraepen Tom, Borry Thomas
//date: 30/10/2023

export class User {
  #username: string;
  #email: string;
  #lastSeenUtcTimestamp: Date;
  #hashedPass: string;
  #channelIDs: Set<number>;
  #selfDestructAtUtcTimestamp: Date;
  #notified: boolean;
  #joinRequests: Set<number>;
  #activeChannel: number | null;

  /**
   * Creates a USER object
   * @param username The username of the user
   * @param email The email of the user [KEY]
   * @param lastSeenUtcTimestamp The last time the user was seen on the server
   * @param hashedPass The hashed password
   * @param channelIDs The IDs of the channels where the user has access to
   * @param selfDestructAtUtcTimestamp The timestamp when the user should be deleted from the database
   * @param notified If the nearly-expired user got notified, default FALSE
   * @param joinRequests The active join requests of the user
   * @param activeChannel [OPTIONAL] The currently active channel of the User. If not set, or if activeChannel is not in channelIDs, it is NULL by default
   */
  constructor(
    username: string,
    email: string,
    lastSeenUtcTimestamp: Date,
    hashedPass: string,
    channelIDs: Set<number>,
    selfDestructAtUtcTimestamp: Date,
    notified: boolean,
    joinRequests: Set<number>,
    activeChannel?: number | null,
  ) {
    this.#username = username;
    this.#email = email;
    this.#lastSeenUtcTimestamp = lastSeenUtcTimestamp;
    this.#hashedPass = hashedPass;
    this.#channelIDs = new Set(channelIDs);
    this.#selfDestructAtUtcTimestamp = selfDestructAtUtcTimestamp;
    this.#notified = notified;
    this.#joinRequests = joinRequests;
    if (activeChannel !== undefined && activeChannel !== null && this.#channelIDs.has(activeChannel)) {
      this.#activeChannel = activeChannel;
    } else {
      this.#activeChannel = null;
    }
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
   * Changes the channel IDs of the user.
   * It changed the activeChannel to NULL if it is missing from the new Set
   * @param channelIDs The new channel IDs
   */
  setChannelIDs(channelIDs: Set<number>) {
    this.#channelIDs = new Set(channelIDs);
    if (this.#activeChannel !== null && !channelIDs.has(this.#activeChannel)) {
      this.#activeChannel = null;
    }
  }

  /**
   * Changes the notified status of the user.
   * @param notified If the user has been warned (TRUE) about account deletion or not (FALSE)
   */
  setNotified(notified: boolean) {
    this.#notified = notified;
  }

  /**
   * Returns the notification status of the user
   */
  get notified(): boolean {
    return this.#notified;
  }

  /**
   * Grants the user access to the new channel
   * @param channelID The ID of the channel
   * @returns TRUE if added succesfully, else FALSE
   */
  addChannelID(channelID: number): boolean {
    if (!this.#channelIDs.has(channelID)) {
      this.#channelIDs.add(channelID);
      return true;
    }
    return false;
  }

  /**
   * Revokes the access of a user to a certain channel
   * It changed the activeChannel to NULL if it is removed
   * @param channelID The ID of the channel
   * @return TRUE if succesfully deleted, else FALSE
   */
  removeChannelID(channelID: number): boolean {
    if (this.#activeChannel === channelID) {
      this.#activeChannel = null;
    }
    return this.#channelIDs.delete(channelID);
  }

  /**
   * Returns an array of the IDs of the channels where the user has access to
   */
  get channelIDs(): Set<number> {
    return new Set(this.#channelIDs);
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
  get selfDestructAtUtcTimestamp(): Date {
    return this.#selfDestructAtUtcTimestamp;
  }

  /**
   * Returns the active join requests of a user
   */
  get joinRequests(): Set<number> {
    return new Set(this.#joinRequests);
  }

  addJoinRequest(channelID: number): boolean {
    if (!this.#joinRequests.has(channelID)) {
      this.#joinRequests.add(channelID);
      return true;
    }
    return false;
  }

  removeJoinRequest(channelID: number): boolean {
    return this.#joinRequests.delete(channelID);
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
      channelIDs: Array.from(this.#channelIDs),
      selfDestructAtUtcTimestamp: this.#selfDestructAtUtcTimestamp,
      notified: this.#notified,
      activeChannel: this.#activeChannel,
      joinRequests: Array.from(this.#joinRequests),
    };
  }

  /**
   * Returns a copy of the current User, with copies of the attributes
   * @returns A clone of the User
   */
  clone(): User {
    if (this.#activeChannel === null) {
      return new User(
        this.#username,
        this.#email,
        this.#lastSeenUtcTimestamp,
        this.#hashedPass,
        this.#channelIDs,
        this.#selfDestructAtUtcTimestamp,
        this.#notified,
        this.#joinRequests,
        null,
      );
    } else {
      return new User(
        this.#username,
        this.#email,
        this.#lastSeenUtcTimestamp,
        this.#hashedPass,
        this.#channelIDs,
        this.#selfDestructAtUtcTimestamp,
        this.#notified,
        this.#joinRequests,
        this.#activeChannel,
      );
    }
  }

  /**
   * Returns the active Channel of the User
   */
  get activeChannel(): number | null {
    return this.#activeChannel;
  }

  /**
   * Changes the User's current active Channel
   * @param channel The new active Channel ID, or NULL
   * @returns TRUE if succesfully changed, else FALSE
   */
  setActiveChannel(channel: number | null): boolean {
    if (channel === null) {
      this.#activeChannel = null;
      return true;
    } else if (this.#channelIDs.has(channel)) {
      this.#activeChannel = channel;
      return true;
    } else {
      return false;
    }
  }
}
