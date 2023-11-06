//author: Tom Schraepen
//date: 30/10/2023

export class Channel {
  #id: number;
  #userIDs: string[] = [];
  #messageIDs: number[] = [];

  constructor(id: number, userIDs: string[], messageIDs: number[]) {
    this.#id = id;
    this.#userIDs = userIDs;
    this.#messageIDs = messageIDs;
  }

  get id(): number {
    return this.#id;
  }

  get userIDs(): string[] {
    return this.#userIDs.slice();
  }

  get messagesIDs(): number[] {
    return this.#messageIDs.slice();
  }
}
