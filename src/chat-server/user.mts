//author: Florian De Smedt
//date: 30/10/2023

export class User {
  #username: string;
  #email: string;
  #lastSeenUtcTimestamp: Date;
  #hashedPass: string;
  #channelIDs: Set<number>;
  #selfDestructAtUtcTimestamp: Date;

  constructor(
    username: string,
    email: string,
    lastSeenUtcTimestamp: Date,
    hashedPass: string,
    channelIDs: Set<number>,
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

  setUsername(username: string) {
    this.#username = username;
  }

  get username(): string {
    return this.#username;
  }

  get email(): string {
    return this.#email;
  }

  setLastSeenUtcTimestamp(lastSeenUtcTimestamp: Date) {
    this.#lastSeenUtcTimestamp = lastSeenUtcTimestamp;
  }

  get lastSeenUtcTimestamp(): Date {
    return this.#lastSeenUtcTimestamp;
  }

  setHashedPass(hashed_pass: string) {
    this.#hashedPass = hashed_pass;
  }

  get hashedPass(): string {
    return this.#hashedPass;
  }

  setChannelIDs(channelIDs: Set<number>) {
    this.#channelIDs = channelIDs;
  }

  addChannelID(channelID: number) {
    this.#channelIDs.add(channelID);
  }

  removeChannelID(channelID: number) {
    this.#channelIDs.delete(channelID);
  }

  get channelIDs(): Set<number> {
    return new Set(this.#channelIDs);
  }

  setSelfDestructAtUtcTimestamp(selfDestructAtUtcTimestamp: Date) {
    this.#selfDestructAtUtcTimestamp = selfDestructAtUtcTimestamp;
  }

  get SelfDestructAtUtcTimestamp(): Date {
    return this.#selfDestructAtUtcTimestamp;
  }
}
