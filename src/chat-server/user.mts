//author: Florian De Smedt
//date: 30/10/2023

export class User {
  #userName: string;
  #email: string;
  #lastSeenUtcTimestamp: Date;
  #hashedPass: string;
  #channelIds: Set<number>;
  #selfDestructAtUtcTimestamp: Date;

  constructor(
    userName: string,
    email: string,
    lastSeenUtcTimestamp: Date,
    hashedPass: string,
    channelIds: Set<number>,
    selfDestructAtUtcTimestamp: Date,
  ) {
    this.#userName = userName;
    this.#email = email;
    this.#lastSeenUtcTimestamp = lastSeenUtcTimestamp;
    this.#hashedPass = hashedPass;
    this.#channelIds = channelIds;

    this.#selfDestructAtUtcTimestamp = selfDestructAtUtcTimestamp;
  }

  public setUserName(user_name: string) {
    this.#userName = user_name;
  }

  public getUserName(): string {
    return this.#userName;
  }

  public setEmail(email: string) {
    this.#email = email;
  }

  public getEmail(): string {
    return this.#email;
  }

  public setLastSeenUtcTimestamp(last_seen_utc_timestamp: Date) {
    this.#lastSeenUtcTimestamp = last_seen_utc_timestamp;
  }

  public getLastSeenUtcTimestamp(): Date {
    return this.#lastSeenUtcTimestamp;
  }

  public setHashedPass(hashed_pass: string) {
    this.#hashedPass = hashed_pass;
  }

  public getHashedPass(): string {
    return this.#hashedPass;
  }

  public setChannelIds(channelIds: Set<number>) {
    this.#channelIds = channelIds;
  }

  public addChannelId(channelId: number) {
    this.#channelIds.add(channelId);
  }

  public removeChannelId(channelId: number) {
    this.#channelIds.delete(channelId);
  }

  public getChannelIds(): Set<number> {
    return this.#channelIds;
  }

  public setSelfDestructAtUtcTimestamp(self_destruct_at_utc_timestamp: Date) {
    this.#selfDestructAtUtcTimestamp = self_destruct_at_utc_timestamp;
  }

  public getSelfDestructAtUtcTimestamp(): Date {
    return this.#selfDestructAtUtcTimestamp;
  }
}
