// @author Thomas Borry, Alec Van Deuren
// @date 2024-02-20

import { describe, bench } from 'vitest';
import { ServerState } from './serverState.mjs';

/*describe('getUsername bench voor database met 10, 100, 1000 en 10000 users', async () => {
  await ServerState.createBenchDatabaseGetUser(10);
  const DB1 = new ServerState();

  bench(`getUser - 10`, async () => {
    await DB1.getUsername('User@5');
  });

  await Database.createBenchDatabaseGetUser(100);
  const DB2 = new Database();
  await DB2.loadDB('assets/test');
  bench(`getUser - 100`, async () => {
    await DB2.getUser('User@5');
  });
  await Database.createBenchDatabaseGetUser(1000);
  const DB3 = new Database();
  await DB3.loadDB('assets/test');
  bench(`getUser - 1000`, async () => {
    await DB3.getUser('User@5');
  });
  /*
  await Database.createBenchDatabaseGetUser(10000);
  const DB4 = new Database();
  await DB4.loadDB('assets/test');
  bench(`getUser - 10 000`, async () => {
    await DB4.getUser('User@5');
  });
  
  await Database.createBenchDatabaseGetUser(100000);
  const DB5 = new Database();
  await DB5.loadDB('assets/test');
  bench(`getUser - 100 000`, async () => {
    await DB5.getUser('User@5');
  });
  */
//});

/*describe('getChannel bench voor database met 10, 100, 1000 en 10000 channels', async () => {
  await Database.createBenchDatabaseGetChannel(10);
  const DB1 = new Database();
  await DB1.loadDB('assets/test');

  bench(`getChannel - 10`, async () => {
    await DB1.getChannel(5);
  });

  await Database.createBenchDatabaseGetChannel(100);
  const DB2 = new Database();
  await DB2.loadDB('assets/test');
  bench(`getChannel - 100`, async () => {
    await DB2.getChannel(5);
  });
  await Database.createBenchDatabaseGetChannel(1000);
  const DB3 = new Database();
  await DB3.loadDB('assets/test');
  bench(`getChannel - 1000`, async () => {
    await DB3.getChannel(5);
  });
  /*
  await Database.createBenchDatabaseGetChannel(10000);
  const DB4 = new Database();
  await DB4.loadDB('assets/test');
  bench(`getChannel - 10 000`, async () => {
    await DB4.getChannel(5);
  });
  
  await Database.createBenchDatabaseGetChannel(100000);
  const DB5 = new Database();
  await DB5.loadDB('assets/test');
  bench(`getChannel - 100 000`, async () => {
    await DB5.getChannel(5);
  });*/
//});

/*describe('Database messageLookup', async () => {
  await Database.createBenchDatabase2(100);
  const DB1 = new Database();
  await DB1.loadDB('assets/test');
  bench(`messageLookup in 100 messages`, () => {
    DB1.messageLookup(new Date('2024-02-20T12:00:00'), 10, 1);
  });
  await Database.createBenchDatabase2(600);
  const DB2 = new Database();
  await DB2.loadDB('assets/test');
  bench(`messageLookup in 600 messages`, () => {
    DB2.messageLookup(new Date('2024-02-20T12:00:00'), 10, 1);
  });
  await Database.createBenchDatabase2(1100);
  const DB3 = new Database();
  await DB3.loadDB('assets/test');
  bench(`messageLookup in 1100 messages`, () => {
    DB3.messageLookup(new Date('2024-02-20T12:00:00'), 10, 1);
  });
  await Database.createBenchDatabase2(10000);
  const DB4 = new Database();
  await DB4.loadDB('assets/test');
  bench(`messageLookup in 10000 messages`, () => {
    DB4.messageLookup(new Date('2024-02-20T12:00:00'), 10, 1);
  });
});*/
