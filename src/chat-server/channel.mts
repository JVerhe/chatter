export class Channel {
  private ID: number;
  private usersID: string[];
  private messagesID: number[];

  public constructor(ID: number, users: string[], messages: number[]) {
    this.ID = ID;
    this.usersID = users;
    this.messagesID = messages;
  }

  public getID(): number {
    return this.ID;
  }

  public getUsers(): string[] {
    return this.usersID;
  }

  public getMessages(): number[] {
    return this.messagesID;
  }
}
