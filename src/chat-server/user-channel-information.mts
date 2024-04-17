// @author Thomas Borry
// @date 2023-12-01
import type { Snowflake } from '../protocol/common.mjs';
import { ChatServer } from './chat-server.mjs';

// Returns a tuple, which contains an array with channelnames and an array with the accompanying number of messages in the channel
export async function getChannelInformationOfUser(server: ChatServer, email: Snowflake): Promise<[string[], number[]]> {
  if (!(await server.db.userExists(email))) throw new Error("User doesn't exist");
  const setUserChannelsIDs = await server.db.getChannelsOf(email);
  if (setUserChannelsIDs === undefined) throw new Error('Fetching of channels failed');
  const userChannelsIDs = Array.from(setUserChannelsIDs);
  const channelnames = new Array<string>(userChannelsIDs.length);
  const numberOfMessagesInChannel = new Array<number>(userChannelsIDs.length);
  for (let i = 0; i < userChannelsIDs.length; i++) {
    const channel = userChannelsIDs[i]!;
    channelnames[i] = (await server.db.getChannelDisplay(channel))!;
    numberOfMessagesInChannel[i] = (await server.db.getChannelMessages(channel))!.length;
  }
  return [channelnames, numberOfMessagesInChannel];
}
