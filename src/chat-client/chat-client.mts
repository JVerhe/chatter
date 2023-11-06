// @author Briek Morel
// @date 2023-11-01

import { ServerConnection } from './server-connection.mjs';

const conn = await ServerConnection.connect('ws://127.0.0.1:8080/');
await conn.login('test@test.test', 'fancy password');
await conn.sendMessage('foobar', 'Hello World!');
await conn.ChannelJoin('some_channel', 'foo@bar');
