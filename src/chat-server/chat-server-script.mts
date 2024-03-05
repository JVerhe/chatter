import { WebSocketServer } from 'ws';
import { ChatServer } from './chat-server.mjs';
import { createServer } from 'https';
import { readFileSync } from 'fs';

import Debug from 'debug';
import { Database } from './database.mjs';
const debug = Debug('chatter:chat-server-script');

const server = createServer({
  cert: readFileSync('assets/certificates/server.crt'),
  key: readFileSync('assets/certificates/server.key'),
});
const wssServer = new WebSocketServer({ server });
server.listen(8080);

const database = new Database();
await database.loadDB('assets/database');
database.setFolderPath('assets/database');
await database.tick();

const chatServer = new ChatServer(wssServer, database);

debug('Started chat server: current clients: %d', chatServer.server.clients.size);

// Now await till the server socket server is closed:
await chatServer.ended;
console.log('The chat server has ended...');
