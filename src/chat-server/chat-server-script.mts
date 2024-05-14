import { WebSocketServer } from 'ws';
import { ChatServer } from './chat-server.mjs';
import { createServer } from 'http';
import localtunnel, { type Tunnel } from 'localtunnel';
import Debug from 'debug';
import { ServerState } from './serverState.mjs';

const debug = Debug('chatter:chat-server-script');

const server = createServer();

const wssServer = new WebSocketServer({ server });
server.listen(8080);

const args = process.argv;
if (args.indexOf('--localtunnel') > -1) {
  const tunnel: Tunnel = await localtunnel({ port: 8080 });
  console.log('Opened local tunnel: %s', tunnel.url);
}

const database = new ServerState('assets/database');
await database.initialize();
// database.setFolderPath('assets/database/database.json');
await database.tick();

const chatServer = new ChatServer(wssServer, database);

debug('Started chat server: current clients: %d', chatServer.server.clients.size);

// Now await till the server socket server is closed:
await chatServer.ended;
console.log('The chat server has ended...');
