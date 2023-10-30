export class User {
  //user_name	email	last_seen_utc_timestamp	hashed_pass	channels	self_destruct_at_utc_timestamp
  #user_name: string;
  #email: string;
  #last_seen_utc_timestamp: Date;
  #hashed_pass: string;
  //#channels: Channel[]
  #self_destruct_at_utc_timestamp: Date;

  constructor(
    user_name: string,
    email: string,
    last_seen_utc_timestamp: Date,
    hashed_pass: string,
    self_destruct_at_utc_timestamp: Date,
  ) {
    this.#user_name = user_name;
    this.#email = email;
    this.#last_seen_utc_timestamp = last_seen_utc_timestamp;
    this.#hashed_pass = hashed_pass;
    this.#self_destruct_at_utc_timestamp = self_destruct_at_utc_timestamp;
  }

  public set userName(user_name: string) {
    this.#user_name = user_name;
  }

  public get userName(): string {
    return this.#user_name;
  }

  public get email(): string {
    return this.#email;
  }

  public set lastSeenUtcTimestamp(last_seen_utc_timestamp: Date) {
    this.#last_seen_utc_timestamp = last_seen_utc_timestamp;
  }

  public get lastSeenUtcTimestamp(): Date {
    return this.#last_seen_utc_timestamp;
  }

  public set hashedPass(hashed_pass: string) {
    this.#hashed_pass = hashed_pass;
  }

  public get hashedPass(): string {
    return this.#hashed_pass;
  }

  public set selfDestructAtUtcTimestamp(self_destruct_at_utc_timestamp: Date) {
    this.#self_destruct_at_utc_timestamp = self_destruct_at_utc_timestamp;
  }

  public get selfDestructAtUtcTimestamp(): Date {
    return this.#self_destruct_at_utc_timestamp;
  }
}
