import { writeFile } from 'node:fs/promises';

await writeFile('assets/database/users.json', '{ "users": [] }');
await writeFile('assets/database/channels.json', '{ "channels": [] }');
await writeFile('assets/database/messages.json', '{ "textMessages": [], "fileMessages": [] }');
