import { WebSocketServer } from 'ws';
import { ChatServer } from './chat-server.mjs';
import { createServer } from 'https';
import { readFileSync } from 'fs';

import Debug from 'debug';
const debug = Debug('chatter:chat-server-script');

const server = createServer({
  cert: readFileSync('assets/certificates/server.crt'),
  key: readFileSync('assets/certificates/server.key'),
});
const wssServer = new WebSocketServer({ server });
server.listen(8080);

const chatServer = new ChatServer(wssServer);

debug('Started chat server: current clients: %d', chatServer.server.clients.size);

await chatServer.db.loadDB('assets/database');
chatServer.db.setFolderPath('assets/database');
await chatServer.db.tick();

// Now await till the server socket server is closed:
await chatServer.ended;
console.log('The chat server has ended...');
