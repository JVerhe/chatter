// author: Schraepen Tom
// date: 06-11-2023

// import { Database } from './database.mjs';
// import { Channel } from './channel.mjs';
// import { User } from './user.mjs';
// import { Message } from './message.mjs';
import { it, describe } from 'vitest';

describe('Database', () => {
  it('saves succesfully', async () => {
    //     const c1: Channel = new Channel(1, ['userA', 'userB'], [5001, 5002]);
    //     const c2: Channel = new Channel(2, ['userA'], [5003]);
    //
    //     const u1: User = new User('userA', 'userA', new Date(6.64e15), 'hashedPassA', [1, 2], new Date(6.64e15));
    //
    //     const u2: User = new User('userB', 'userB', new Date(6.64e15), 'hashedPassB', [1], new Date(6.64e15));
    //
    //     const m1: Message = new Message(5001, 'userA', 1, new Date(6.64e15));
    //     const m2: Message = new Message(5002, 'userB', 1, new Date(6.64e15));
    //     const m3: Message = new Message(5003, 'userA', 2, new Date(6.64e15));
    //
    //     const userArray: User[] = [u1, u2];
    //     const messageArray: Message[] = [m1, m2, m3];
    //     const channelArray: Channel[] = [c1, c2];
    //
    //     const DB = new Database(userArray, messageArray, channelArray);
    //
    //     const userFile: string = 'assets/database/testUsers.json';
    //     const messageFile: string = 'assets/database/testMessages.json';
    //     const channelFile: string = 'assets/database/testChannels.json';
    //
    //     await DB.saveDB(userFile, messageFile, channelFile);
  });
  it('loads succesfully', async () => {
    //     const DB = new Database([], [], []);
    //
    //     const userFile: string = 'assets/database/testUsers.json';
    //     const messageFile: string = 'assets/database/testMessages.json';
    //     const channelFile: string = 'assets/database/testChannels.json';
    //
    //     expect(await DB.loadUsers(userFile)).toEqual(true);
    //     expect(await DB.loadMessages(messageFile)).toEqual(true);
    //     expect(await DB.loadChannels(channelFile)).toEqual(true);
    //
    //     console.log(JSON.stringify(DB.users));
    //     console.log(JSON.stringify(DB.messages));
    //     console.log(JSON.stringify(DB.channels));
    //
    //     expect(DB.users).toHaveLength(2);
    //     expect(DB.messages).toHaveLength(3);
    //     expect(DB.channels).toHaveLength(2);
  });
});
