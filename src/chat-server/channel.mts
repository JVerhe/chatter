//author: Tom Schraepen, Laurens Lempens, Borry Thomas
//date: 30/10/2023

import type { Snowflake } from '../protocol/common.mjs';

export class Channel {
  #id: Snowflake;
  #userIDs: Set<Snowflake>;
  #messageIDs: Snowflake[];
  #displayName: string;
  #moderators: Set<Snowflake>;
  #bannedUsers: Set<Snowflake>;
  #joinRequests: Set<Snowflake>;

  /**
   * Creates a CHANNEL object
   * @param id The channel ID [KEY]
   * @param userIDs The IDs of the users which have access to this channel
   * @param messageIDs The IDS of the messages send in this channel
   * @param displayName The display-name of the Channel
   * @param moderators The moderators of the channel
   * @param bannedUsers The users banned from the channel
   * @param joinRequests The emails that want to join the channel
   */
  constructor(
    id: Snowflake,
    userIDs: Set<Snowflake>,
    messageIDs: Snowflake[],
    displayName: string,
    moderators: Set<Snowflake>,
    bannedUsers: Set<Snowflake>,
  ) {
    this.#id = id;
    this.#userIDs = new Set(userIDs);
    this.#messageIDs = messageIDs.slice();
    this.#displayName = displayName;
    this.#moderators = new Set(moderators);
    this.#bannedUsers = new Set(bannedUsers);
    this.#joinRequests = new Set<Snowflake>();
  }

  /**
   * Returns the ID of this Channel [KEY]
   */
  get id(): Snowflake {
    return this.#id;
  }

  /**
   * Returns an array of the IDs of the users which have access to this channel
   */
  get userIDs(): Set<Snowflake> {
    return new Set(this.#userIDs);
  }

  /**
   * Returns an array of the IDs of the messages send in this channel
   */
  get messagesIDs(): Snowflake[] {
    return this.#messageIDs.slice();
  }

  /**
   * Returns the display-name of this channel
   */
  get displayName(): string {
    return this.#displayName;
  }
  get moderators(): Set<Snowflake> {
    return new Set(this.#moderators);
  }

  get bannedUsers(): Set<Snowflake> {
    return new Set(this.#bannedUsers);
  }

  get joinRequests(): Set<Snowflake> {
    return new Set(this.#joinRequests);
  }

  /**
   * Returns a JSON representation of this object
   */
  toJSON() {
    return {
      id: this.#id.toString(),
      userIDs: Array.from(this.#userIDs).map((id) => id.toString()),
      messageIDs: this.#messageIDs.map((id) => id.toString()),
      displayName: this.#displayName,
      moderators: Array.from(this.#moderators).map((id) => id.toString()),
      bannedUsers: Array.from(this.#bannedUsers).map((id) => id.toString()),
      joinRequests: Array.from(this.#joinRequests).map((id) => id.toString()),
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
   * @param user_id The email of the User [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  addUser(user_id: Snowflake): boolean {
    if (!this.#userIDs.has(user_id)) {
      this.#userIDs = this.#userIDs.add(user_id);
      return true;
    }
    return false;
  }
  /**
   * Adds a  moderator to the channel
   * @param user_id email of the user who will become moderator
   * @returns TRUE if succesfull, else FALSE
   */
  addModerator(user_id: Snowflake): boolean {
    if (!this.#moderators.has(user_id)) {
      this.#moderators = this.#moderators.add(user_id);
      return true;
    }
    return false;
  }
  /**
   * Adds a banned user to the channel
   * @param email emails of the user banned from the channel
   * @returns
   */
  addBannedUser(user_id: Snowflake): boolean {
    if (!this.#bannedUsers.has(user_id)) {
      this.#bannedUsers = this.#bannedUsers.add(user_id);
      return true;
    }
    return false;
  }

  /**
   * Removes a User from this Channel
   * @param email The email of the User [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  removeUser(user_id: Snowflake): boolean {
    if (this.#moderators.has(user_id)) {
      this.#moderators.delete(user_id);
    } // moderators may not contain a removed user
    return this.#userIDs.delete(user_id);
  }

  /**
   * Removes a User from this the set of moderators of the channel
   * @param email  the email of the user
   * @returns  TRUE if Succesfull, else FALSE
   */

  removeModerator(user_id: Snowflake): boolean {
    return this.#moderators.delete(user_id);
  }

  /**
   * Removes a user as banned from the channel
   * @param email email of the user
   * @returns TRUE if succesfull, else FALSE
   */
  removeBannedUser(user_id: Snowflake): boolean {
    return this.#bannedUsers.delete(user_id);
  }

  /**
   * Adds a Message to this Channel
   * @param id The ID of the Message [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  addMessage(id: Snowflake): boolean {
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
  removeMessage(id: Snowflake): boolean {
    if (this.#messageIDs.includes(id)) {
      this.#messageIDs = this.#messageIDs.filter((id_message) => id_message !== id);
      return true;
    }
    return false;
  }
  /**
   * Adds a join request to this Channel
   * @param user_id The email of the User [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  addJoinRequest(user_id: Snowflake): boolean {
    if (!this.#joinRequests.has(user_id)) {
      this.#joinRequests = this.#joinRequests.add(user_id);
      return true;
    }
    return false;
  }

  /**
   * Removes a join request from this Channel
   * @param user_id The email of the user [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  removeJoinRequest(user_id: Snowflake): boolean {
    return this.#joinRequests.delete(user_id);
  }

  /**
   * Returns a copy of the current Channel, with copies of the attributes
   * @returns A clone of the Channel
   */
  clone(): Channel {
    return new Channel(
      this.#id,
      this.#userIDs,
      this.#messageIDs,
      this.#displayName,
      this.#moderators,
      this.#bannedUsers,
    );
  }
}
