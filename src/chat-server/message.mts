import { z } from "zod";

export class Message {
  private message_ID: number;
  private sender_ID: number;
  private channel_ID: number;
  private send_at_utc_timestamp: Date;

  public constructor(message_ID: number, sender_ID: number, channel_ID: number, send_at_utc_timestamp: Date) {
    this.message_ID = message_ID;
    this.sender_ID = sender_ID;
    this.channel_ID = channel_ID;
    this.send_at_utc_timestamp = send_at_utc_timestamp;
  }

  public getMessage_ID() {
    return this.message_ID;
  }

  public getSender_ID() {
    return this.sender_ID;
  }

  public getChannel_ID() {
    return this.channel_ID;
  }

  public getTimeStamp() {
    return this.send_at_utc_timestamp;
  }
}
