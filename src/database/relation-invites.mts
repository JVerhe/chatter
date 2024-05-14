// @author Borry Thomas
// @date 2024-05-09

import { join } from 'node:path';
import type { Snowflake } from '../protocol/common.mjs';
import type { ValueType, InviteField } from './database-proto.mjs';
import { Database } from './database.mjs';
import { Entry } from './entry.mjs';

export class RelationInvite {
  /**
   * Checks wether an invite exists or not
   */
  static existsInvite(database: Database, inviting_userID: Snowflake, joining_userID: Snowflake): boolean {
    const table = database.getTable<InviteField>('invites');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    const entriesForKey = table.get(inviting_userID);
    if (entriesForKey === undefined) {
      return false;
    }
    for (const entry of entriesForKey) {
      if (entry.get('joining_userID') === joining_userID) {
        return true;
      }
    }
    return false;
  }

  /**
   * Checks wether an invite exists in a channel or not
   */
  static existsInviteInChannel(
    database: Database,
    inviting_userID: Snowflake,
    joining_userID: Snowflake,
    channelID: Snowflake,
  ): boolean {
    const table = database.getTable<InviteField>('invites');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    const entriesForKey = table.get(inviting_userID);
    if (entriesForKey === undefined) {
      return false;
    }
    for (const entry of entriesForKey) {
      if (entry.get('joining_userID') === joining_userID && entry.get('channelID') === channelID) {
        return true;
      }
    }
    return false;
  }

  /**
   * Returns the channels in which an invite was sent
   */
  static getChannelsInvite(database: Database, inviting_userID: Snowflake, joining_userID: Snowflake): Set<Snowflake> {
    const table = database.getTable<InviteField>('invites');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    const channelIDs = new Set<Snowflake>();
    const entriesForKey = table.get(inviting_userID);
    if (entriesForKey === undefined) {
      return channelIDs;
    }
    for (const entry of entriesForKey) {
      if (entry.get('joining_userID') === joining_userID) {
        const channelID = entry.get('channelID') as Snowflake;
        channelIDs.add(channelID);
      }
    }
    return channelIDs;
  }

  /**
   * Returns a set of all user ID's to who a user sent an invite [joining IDs, channel IDs]
   */
  static getSentInvitesTo(database: Database, inviting_userID: Snowflake): [Snowflake[], Snowflake[]] {
    const table = database.getTable<InviteField>('invites');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    const joining_userIDs = new Array<Snowflake>();
    const channelIDs = new Array<Snowflake>();
    const entriesForKey = table.get(inviting_userID);
    if (entriesForKey === undefined) {
      return [joining_userIDs, channelIDs];
    }
    for (const entry of entriesForKey) {
      const joining_userID = entry.get('joining_userID') as Snowflake;
      const channelID = entry.get('channelID') as Snowflake;
      joining_userIDs.push(joining_userID);
      channelIDs.push(channelID);
    }
    return [joining_userIDs, channelIDs];
  }

  /**
   * Returns a set of all channel ID's in which a user sent an invite
   */
  static getSentInvitesIn(database: Database, inviting_userID: Snowflake): Set<Snowflake> {
    const table = database.getTable<InviteField>('invites');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    const channelIDs = new Set<Snowflake>();
    const entriesForKey = table.get(inviting_userID);
    if (entriesForKey === undefined) {
      return channelIDs;
    }
    for (const entry of entriesForKey) {
      const channelID = entry.get('channelID') as Snowflake;
      channelIDs.add(channelID);
    }
    return channelIDs;
  }

  /**
   * REVERSE LOOKUP on joining! Returns an array of users (and the channels) that send an invite to a given user [inviting IDs, channel IDs]
   */
  static getReceivedInvitesFrom(database: Database, joining_userID: Snowflake): [Snowflake[], Snowflake[]] {
    const table = database.getReversedTable<InviteField>('reversedInvitesOnJoining');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    const inviting_userIDs = new Array<Snowflake>();
    const channelIDs = new Array<Snowflake>();
    const entriesForKey = table.get(joining_userID);
    if (entriesForKey === undefined) {
      return [inviting_userIDs, channelIDs];
    }
    for (const entry of entriesForKey) {
      const inviting_userID = entry.get('inviting_userID') as Snowflake;
      const channelID = entry.get('channelID') as Snowflake;
      inviting_userIDs.push(inviting_userID);
      channelIDs.push(channelID);
    }
    return [inviting_userIDs, channelIDs];
  }

  /**
   * REVERSE LOOKUP on joining! Returns a set of channels in which a user received an invite
   */
  static getReceivedInvitesIn(database: Database, joining_userID: Snowflake): Set<Snowflake> {
    const table = database.getReversedTable<InviteField>('reversedInvitesOnJoining');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    const channelIDs = new Set<Snowflake>();
    const entriesForKey = table.get(joining_userID);
    if (entriesForKey === undefined) {
      return channelIDs;
    }
    for (const entry of entriesForKey) {
      const channelID = entry.get('channelID') as Snowflake;
      channelIDs.add(channelID);
    }
    return channelIDs;
  }

  /**
   * REVERSE LOOKUP on channel! Returns a set of user IDs in channels that contain an invite [inviting, joining]
   */
  static getInvitesIn(database: Database, channelID: Snowflake): Set<[Snowflake, Snowflake]> {
    const table = database.getReversedTable<InviteField>('reversedInvitesOnChannel');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    const invites = new Set<[Snowflake, Snowflake]>();
    const entriesForKey = table.get(channelID);
    if (entriesForKey === undefined) {
      return invites;
    }
    for (const entry of entriesForKey) {
      const inviting_userID = entry.get('inviting_userID') as Snowflake;
      const joining_userID = entry.get('joining_userID') as Snowflake;
      invites.add([inviting_userID, joining_userID]);
    }
    return invites;
  }

  /**
   * Adds an invite given the user IDs and channel ID
   */
  static addInvite(
    database: Database,
    inviting_userID: Snowflake,
    joining_userID: Snowflake,
    channelID: Snowflake,
  ): boolean {
    let table = database.getTable<InviteField>('invites');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    let values = new Map<InviteField, ValueType>();
    values.set('inviting_userID', inviting_userID);
    values.set('joining_userID', joining_userID);
    values.set('channelID', channelID);
    let entry = new Entry<InviteField>(values);

    table.insert(inviting_userID, entry);
    table = database.getReversedTable<InviteField>('reversedInvitesOnJoining');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    values = new Map<InviteField, ValueType>();
    values.set('inviting_userID', inviting_userID);
    values.set('joining_userID', joining_userID);
    values.set('channelID', channelID);
    entry = new Entry<InviteField>(values);

    table.insert(joining_userID, entry);
    table = database.getReversedTable<InviteField>('reversedInvitesOnChannel');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    values = new Map<InviteField, ValueType>();
    values.set('inviting_userID', inviting_userID);
    values.set('joining_userID', joining_userID);
    values.set('channelID', channelID);
    entry = new Entry<InviteField>(values);

    table.insert(channelID, entry);

    return true;
  }
  /**
   * Deletes an invite given the userIDs and channel ID
   */
  static deleteInvite(
    database: Database,
    inviting_userID: Snowflake,
    joining_userID: Snowflake,
    channelID: Snowflake,
  ): boolean {
    let table = database.getTable<InviteField>('invites');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    let values = new Map<InviteField, ValueType>();
    values.set('inviting_userID', inviting_userID);
    values.set('joining_userID', joining_userID);
    values.set('channelID', channelID);
    let entry = new Entry<InviteField>(values);

    table.delete(inviting_userID, entry);
    table = database.getReversedTable<InviteField>('reversedInvitesOnJoining');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    values = new Map<InviteField, ValueType>();
    values.set('inviting_userID', inviting_userID);
    values.set('joining_userID', joining_userID);
    values.set('channelID', channelID);
    entry = new Entry<InviteField>(values);

    table.delete(joining_userID, entry);
    table = database.getReversedTable<InviteField>('reversedInvitesOnChannel');
    if (table === undefined) {
      throw Error('No table of invites');
    }
    values = new Map<InviteField, ValueType>();
    values.set('inviting_userID', inviting_userID);
    values.set('joining_userID', joining_userID);
    values.set('channelID', channelID);
    entry = new Entry<InviteField>(values);

    table.delete(channelID, entry);
    return true;
  }
}
