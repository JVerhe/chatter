//author: Florian De Smedt, Schraepen Tom, Borry Thomas
//date: 30/10/2023

import type { Snowflake } from '../protocol/common.mjs';

export class User {
  #id: Snowflake;
  #username: string;
  #email: string;
  #lastSeenUtcTimestamp: Date;
  #hashedPass: string;
  #channelIDs: Set<Snowflake>;
  #selfDestructAtUtcTimestamp: Date;
  #notified: boolean;
  #joinRequests: Set<Snowflake>;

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
   */
  constructor(
    id: Snowflake,
    username: string,
    email: string,
    lastSeenUtcTimestamp: Date,
    hashedPass: string,
    channelIDs: Set<Snowflake>,
    selfDestructAtUtcTimestamp: Date,
    notified: boolean,
    joinRequests?: Set<Snowflake>,
  ) {
    this.#id = id;
    this.#username = username;
    this.#email = email;
    this.#lastSeenUtcTimestamp = lastSeenUtcTimestamp;
    this.#hashedPass = hashedPass;
    this.#channelIDs = new Set(channelIDs);
    this.#selfDestructAtUtcTimestamp = selfDestructAtUtcTimestamp;
    this.#notified = notified;
    if (joinRequests === undefined) {
      this.#joinRequests = new Set<Snowflake>();
    } else {
      this.#joinRequests = new Set(joinRequests);
    }
  }

  get id() {
    return this.#id;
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
   * @param channelIDs The new channel IDs
   */
  setChannelIDs(channelIDs: Set<Snowflake>) {
    this.#channelIDs = new Set(channelIDs);
    //if (this.#activeChannel !== null && !channelIDs.has(this.#activeChannel)) {
    //  this.#activeChannel = null;
    //}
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
  addChannelID(channelID: Snowflake): boolean {
    if (!this.#channelIDs.has(channelID)) {
      this.#channelIDs.add(channelID);
      return true;
    }
    return false;
  }

  /**
   * Revokes the access of a user to a certain channel
   * @param channelID The ID of the channel
   * @return TRUE if succesfully deleted, else FALSE
   */
  removeChannelID(channelID: Snowflake): boolean {
    //if (this.#activeChannel === channelID) {
    //  this.#activeChannel = null;
    //}
    return this.#channelIDs.delete(channelID);
  }

  /**
   * Returns an array of the IDs of the channels where the user has access to
   */
  get channelIDs(): Set<Snowflake> {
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
  get joinRequests(): Set<Snowflake> {
    return new Set(this.#joinRequests);
  }

  addJoinRequest(channelID: Snowflake): boolean {
    if (!this.#joinRequests.has(channelID)) {
      this.#joinRequests.add(channelID);
      return true;
    }
    return false;
  }

  removeJoinRequest(channelID: Snowflake): boolean {
    return this.#joinRequests.delete(channelID);
  }

  /**
   * Returns a JSON representation of the USER object
   */
  toJSON() {
    return {
      id: this.#id.toString(),
      username: this.#username,
      email: this.#email,
      lastSeenUtcTimestamp: this.#lastSeenUtcTimestamp.getTime(),
      hashedPass: this.#hashedPass,
      channelIDs: Array.from(this.#channelIDs).map((id) => id.toString()),
      selfDestructAtUtcTimestamp: this.#selfDestructAtUtcTimestamp.getTime(),
      notified: this.#notified,
      joinRequests: Array.from(this.#joinRequests).map((id) => id.toString()),
    };
  }

  /**
   * Returns a copy of the current User, with copies of the attributes
   * @returns A clone of the User
   */
  clone(): User {
    return new User(
      this.#id,
      this.#username,
      this.#email,
      this.#lastSeenUtcTimestamp,
      this.#hashedPass,
      this.#channelIDs,
      this.#selfDestructAtUtcTimestamp,
      this.#notified,
      this.#joinRequests,
    );
  }

  /**
   * Returns the active Channel of the User
   */
  //get activeChannel(): Snowflake | null {
  //  return this.#activeChannel;
  //}

  /**
   * Changes the User's current active Channel
   * @param channel The new active Channel ID, or NULL
   * @returns TRUE if succesfully changed, else FALSE
   */
  //setActiveChannel(channel: Snowflake | null): boolean {
  //  if (channel === null) {
  //    this.#activeChannel = null;
  //    return true;
  //  } else if (this.#channelIDs.has(channel)) {
  //    this.#activeChannel = channel;
  //    return true;
  //  } else {
  //    return false;
  //  }
  //}
}
