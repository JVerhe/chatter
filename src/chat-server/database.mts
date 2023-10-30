import { readFile } from "node:fs/promises";
import { z } from "zod";

class User{

}

class Message{

}

class Channel{

}

export class Database{
    #users: User[]         = [];
    #messages: Message[]   = [];
    #channels: Channel[]   = [];

    constructor(){
    }

    async loadDB(file: string){
        const contents: string = await readFile(file, 'utf-8');

        const usrObj = z.object({username: z.string(), email: z.string(), password: z.string()});
        const messageObj = z.object({username: z.string(), email: z.string(), password: z.string()});
        const channelObj = z.object({username: z.string(), email: z.string(), password: z.string()});

        const dbObj = z.object({users: z.array(usrObj), messages: z.array(messageObj), channels: z.array(channelObj)});

        const objects = dbObj.parse(contents);


    }

    // Methods
}