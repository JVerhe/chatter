export class User {
  #user_name: string;
  #email: string;
  #last_seen_utc_timestamp: Date;
  #hashed_pass: string;
  #channelIds: number[];
  #self_destruct_at_utc_timestamp: Date;

  constructor(
    user_name: string,
    email: string,
    last_seen_utc_timestamp: Date,
    hashed_pass: string,
    channelIds: number[],
    self_destruct_at_utc_timestamp: Date,
  ) {
    this.#user_name = user_name;
    this.#email = email;
    this.#last_seen_utc_timestamp = last_seen_utc_timestamp;
    this.#hashed_pass = hashed_pass;
    this.#channelIds = channelIds;
    this.#self_destruct_at_utc_timestamp = self_destruct_at_utc_timestamp;
  }

  public setUserName(user_name: string) {
    this.#user_name = user_name;
  }

  public getUserName(): string {
    return this.#user_name;
  }

  public setEmail(email: string) {
    this.#email = email;
  }

  public getEmail(): string {
    return this.#email;
  }

  public setLastSeenUtcTimestamp(last_seen_utc_timestamp: Date) {
    this.#last_seen_utc_timestamp = last_seen_utc_timestamp;
  }

  public getLastSeenUtcTimestamp(): Date {
    return this.#last_seen_utc_timestamp;
  }

  public setHashedPass(hashed_pass: string) {
    this.#hashed_pass = hashed_pass;
  }

  public getHashedPass(): string {
    return this.#hashed_pass;
  }

  public setChannelIds(channelIds: number[]) {
    this.#channelIds = channelIds;
  }

  public getChannelIds(): number[] {
    return this.#channelIds;
  }

  public setSelfDestructAtUtcTimestamp(self_destruct_at_utc_timestamp: Date) {
    this.#self_destruct_at_utc_timestamp = self_destruct_at_utc_timestamp;
  }

  public getSelfDestructAtUtcTimestamp(): Date {
    return this.#self_destruct_at_utc_timestamp;
  }
}
