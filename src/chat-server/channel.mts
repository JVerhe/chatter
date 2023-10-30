export class Channel {
  private ID: number;
  private users_ID: string[];
  private messages_ID: number[];

  public constructor(ID: number, users: string[], messages: number[]) {
    this.ID = ID;
    this.users_ID = users;
    this.messages_ID = messages;
  }

  public getID(): number {
    return this.ID;
  }

  public getUsers(): string[] {
    return this.users_ID;
  }

  public getMessages(): number[] {
    return this.messages_ID;
  }
}
