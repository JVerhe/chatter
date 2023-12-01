import { ChatServer } from './chat-server.mjs';

export function getChannelsOfUsers(server: ChatServer, email: string) {
  const user = server.db.getUser(email);
  const userChannelsIDs = Array.from(user!.channelIDs);
  const userChannels = new Array<string>(userChannelsIDs.length);
  const channelsMessages = new Array<number>(userChannelsIDs.length);
  for (let i = 0; i < userChannelsIDs.length; i++) {
    const channel = db.getChannel(userChannelsIDs[i]!);
    userChannels[i] = channel!.displayName;
    channelsMessages[i] = channel!.messagesIDs.length || 0;
  }
}
