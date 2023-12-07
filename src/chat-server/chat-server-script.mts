import { WebSocketServer } from 'ws';
import { ChatServer } from './chat-server.mjs';

import Debug from 'debug';
const debug = Debug('chatter:chat-server-script');

const wsServer = new WebSocketServer({ port: 8080 });
const chatServer = new ChatServer(wsServer);

debug('Started chat server: current clients: %d', chatServer.server.clients.size);

await chatServer.db.loadDB('assets/database');
chatServer.db.setFolderPath('assets/database');
await chatServer.db.tick();

// Now await till the server socket server is closed:
await chatServer.ended;
console.log('The chat server has ended...');
