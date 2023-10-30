import { readFile } from "node:fs/promises";
import { z } from "zod";

import { User } from "./user.mjs";
import { Message } from "./message.mjs";
import { Channel } from "./channel.mjs";

export class Database{
    #users: User[]         = [];
    #messages: Message[]   = [];
    #channels: Channel[]   = [];

    constructor(){
    }

    async loadDB(file: string){
        const contents: string = await readFile(file, 'utf-8');

        // Z Objects
        const userObj = z.object({
                                username: z.string(), 
                                email: z.string(), 
                                lastSeenUtcTimestamp: z.date(),
                                hashedPass: z.string(),
                                channelIDs: z.number().array(),
                                selfDestructAtUtcTimestamp: z.date()
                                });


        const messageObj = z.object({
                  id: z.number(), 
                  senderID: z.number(),
                  channelID: z.number(),
                  sendAtUtcTimestamp: z.date()
                }); 

        const channelObj = z.object({
                                    id: z.number(), 
                                    userIDs: z.string().array(), 
                                    messageIDs: z.number().array()
                                    });

        const dbObj = z.object({users: z.array(userObj), messages: z.array(messageObj), channels: z.array(channelObj)});

        const objects = dbObj.parse(contents);
        
        // Users
        for(const i of objects.users){
            this.#users.push(new User(i.username, i.email, i.lastSeenUtcTimestamp, i.hashedPass, i.channelIDs, i.selfDestructAtUtcTimestamp));
        }
        
        // Messages
        for(const i of objects.messages){
            this.#messages.push(new Message(i.id, i.senderID, i.channelID, i.sendAtUtcTimestamp));
        }


        // Channels
        for(const i of objects.channels){
            this.#channels.push(new Channel(i.id, i.userIDs, i.messageIDs));
        }
    }

    // Methods
}