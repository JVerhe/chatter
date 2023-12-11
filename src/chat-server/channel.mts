//author: Tom Schraepen, Laurens Lempens, Borry Thomas
//date: 30/10/2023

export class Channel {
  #id: number;
  #userIDs: Set<string>;
  #messageIDs: number[];
  #displayName: string;
  #moderators: Set<string>;
  #bannedUsers: Set<string>;
  #joinRequests: Set<string>;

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
    id: number,
    userIDs: Set<string>,
    messageIDs: number[],
    displayName: string,
    moderators: Set<string>,
    bannedUsers: Set<string>,
  ) {
    this.#id = id;
    this.#userIDs = new Set(userIDs);
    this.#messageIDs = messageIDs.slice();
    this.#displayName = displayName;
    this.#moderators = new Set(moderators);
    this.#bannedUsers = new Set(bannedUsers);
    this.#joinRequests = new Set<string>();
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
  get userIDs(): Set<string> {
    return new Set(this.#userIDs);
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
  get moderators(): Set<string> {
    return new Set(this.#moderators);
  }

  get bannedUsers(): Set<string> {
    return new Set(this.#bannedUsers);
  }

  get joinRequests(): Set<string> {
    return new Set(this.#joinRequests);
  }

  /**
   * Returns a JSON representation of this object
   */
  toJSON() {
    return {
      id: this.#id,
      userIDs: Array.from(this.#userIDs),
      messageIDs: this.#messageIDs,
      displayName: this.#displayName,
      moderators: Array.from(this.#moderators),
      bannedUsers: Array.from(this.#bannedUsers),
      joinRequests: Array.from(this.#joinRequests),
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
    if (!this.#userIDs.has(email)) {
      this.#userIDs = this.#userIDs.add(email);
      return true;
    }
    return false;
  }
  /**
   * Adds a  moderator to the channel
   * @param email email of the user who will become moderator
   * @returns TRUE if succesfull, else FALSE
   */
  addModerator(email: string): boolean {
    if (!this.#moderators.has(email)) {
      this.#moderators = this.#moderators.add(email);
      return true;
    }
    return false;
  }
  /**
   * Adds a banned user to the channel
   * @param email emails of the user banned from the channel
   * @returns
   */
  addBannedUser(email: string): boolean {
    if (!this.#bannedUsers.has(email)) {
      this.#bannedUsers = this.#bannedUsers.add(email);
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
    if (this.#moderators.has(email)) {
      this.#moderators.delete(email);
    } // moderators may not contain a removed user
    return this.#userIDs.delete(email);
  }

  /**
   * Removes a User from this the set of moderators of the channel
   * @param email  the email of the user
   * @returns  TRUE if Succesfull, else FALSE
   */

  removeModerator(email: string): boolean {
    return this.#moderators.delete(email);
  }

  /**
   * Removes a user as banned from the channel
   * @param email email of the user
   * @returns TRUE if succesfull, else FALSE
   */
  removeBannedUser(email: string): boolean {
    return this.#bannedUsers.delete(email);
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
  removeMessage(id: number): boolean {
    if (this.#messageIDs.includes(id)) {
      this.#messageIDs = this.#messageIDs.filter((id_message) => id_message !== id);
      return true;
    }
    return false;
  }
  /**
   * Adds a join request to this Channel
   * @param email The email of the User [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  addJoinRequest(email: string): boolean {
    if (!this.#joinRequests.has(email)) {
      this.#joinRequests = this.#joinRequests.add(email);
      return true;
    }
    return false;
  }

  /**
   * Removes a join request from this Channel
   * @param email The email of the user [KEY]
   * @returns TRUE if Succesfull, else FALSE
   */
  removeJoinRequest(email: string): boolean {
    return this.#joinRequests.delete(email);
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
