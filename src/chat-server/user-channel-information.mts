// @author Thomas Borry
// @date 2023-12-01
import type { Snowflake } from '../protocol/common.mjs';
import { ChatServer } from './chat-server.mjs';

export async function getChannelInformationOfUser(
  server: ChatServer,
  user_id: Snowflake,
): Promise<[string[], number[]]> {
  const user = await server.db.getUser(user_id);
  if (user === undefined) throw new Error('User is undefined');
  const userChannelsIDs = Array.from(user.channelIDs);
  const userChannels = new Array<string>(userChannelsIDs.length);
  const channelsMessages = new Array<number>(userChannelsIDs.length);
  for (let i = 0; i < userChannelsIDs.length; i++) {
    const channel = await server.db.getChannel(userChannelsIDs[i]!);
    userChannels[i] = channel!.displayName;
    channelsMessages[i] = channel!.messagesIDs.length || 0;
  }
  return [userChannels, channelsMessages];
}
