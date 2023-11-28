import { writeFile } from 'node:fs/promises';
import { Database } from './database.mjs';

await writeFile('assets/database/users.json', '{}');
await writeFile('assets/database/channels.json', '{}');
await writeFile('assets/database/messages.json', '{}');

await Database.createTestDatabase();
