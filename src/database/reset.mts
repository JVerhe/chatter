import { rm } from 'node:fs/promises';

await rm('assets/database/users.json').catch((_e) => {});
await rm('assets/database/channels.json').catch((_e) => {});
await rm('assets/database/messages.json').catch((_e) => {});
await rm('assets/database/users.cbor').catch((_e) => {});
await rm('assets/database/channels.cbor').catch((_e) => {});
await rm('assets/database/messages.cbor').catch((_e) => {});
await rm('assets/database/database.cbor').catch((_e) => {});
await rm('assets/database/attachments', { recursive: true }).catch((_e) => {});
