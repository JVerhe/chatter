// @author Briek Morel, Alec Van Deuren, Kobus Michielsen, Thomas Borry, Jens Verherstraeten, Laurens Lempens
// @date 2023-12-01

import { ServerConnection } from './server-connection.mjs';
import Debug from 'debug';
import {
  printBan,
  printJoinRequestAccepted,
  printJoinRequestRejected,
  printPersonalJoinRequestRejected,
  printMakeModerator,
  printReceivedFileMessage,
  printReceivedJoinRequest,
  printReceivedJoin,
  printReceivedTextMessage,
  printRemoveMessages,
  printUnBan,
  printPersonalBan,
  printPersonalUnBan,
  printServerResponse,
} from '../ui-tools/visualization.mjs';
import { UIManager } from '../ui-tools/ui-manager.mjs';
import { Snowflake } from '../protocol/common.mjs';
import {
  updateChannelFilesUI,
  updateCurrentChannelParticipants,
  updateUserChannelsUI,
} from '../ui-tools/main-screen.mjs';
export const debug = Debug('chatter:ChatClient');

// At Start; Check if the User had given an URL, else connect to Localhost
// Extra arguments are returned in process.argv, staring from index 2
let serverURL = 'ws://localhost:8080/';
if (process.argv.length > 2) {
  serverURL = process.argv[2]!;
}
console.log(`Connecting to ${serverURL}`);

// Create the UI Manager, so that the ServerConnection can print to it
// At this stage, the UI Manager can only receive Server-responses, not send requests
export const uiManager: UIManager = new UIManager();

// Connect to the server
// Incoming notifications (not client-requests) are handled here
// User responses have a timestamp
// Server responses have a server prefix
// eslint-disable-next-line @typescript-eslint/no-misused-promises
const conn = await ServerConnection.connect(serverURL, async (notif) => {
  switch (notif.notification_kind) {
    case 'newMessage': // User response
      //if (!mutedChannels.has(notif.channel_id) && !mutedUsers.has(notif.author_id)) {
      printReceivedTextMessage(notif.channel_name, notif.channel_id, notif.author, notif.contents); // Write message
      //}
      break;
    case 'newFileMessage': // User response
      //if (!mutedChannels.has(notif.channel_id) && !mutedUsers.has(notif.author_id)) {
      printReceivedFileMessage(notif.channel_name, notif.channel_id, notif.author, notif.file_id);
      await updateChannelFilesUI(conn, false);
      //}
      break;
    case 'newJoinRequest': // Server response
      printServerResponse(
        printReceivedJoinRequest(notif.channel_name, notif.channel_id, notif.joining_name, notif.joining_id),
      );
      break;

    case 'newJoin':
      printServerResponse(
        printReceivedJoin(notif.channel_name, notif.channel_id, notif.joining_name, notif.joining_id),
      );
      await updateUserChannelsUI(conn);
      await updateCurrentChannelParticipants(conn);
      break;

    case 'newJoinRequestAccepted': // Server response
      await updateCurrentChannelParticipants(conn);
      await updateUserChannelsUI(conn);
      printServerResponse(
        printJoinRequestAccepted(notif.channel_name, notif.channel_id, notif.joiningName, notif.acceptingName),
      );
      break;
    case 'newJoinRequestRejected': // Server response
      printServerResponse(
        printJoinRequestRejected(notif.channel_name, notif.channel_id, notif.joiningName, notif.rejectingName),
      );
      break;
    case 'newPersonalJoinRequestRejected': // Server response
      printServerResponse(printPersonalJoinRequestRejected(notif.channel_name, notif.channel_id));
      break;
    case 'newModerator': // Server response
      printServerResponse(printMakeModerator(notif.channel_name, notif.channel_id, notif.new_moderator, notif.author));
      await updateCurrentChannelParticipants(conn);
      break;
    case 'newBan': // Server response
      printServerResponse(printBan(notif.channel_name, notif.channel_id, notif.bannedName, notif.moderatorName));
      await updateCurrentChannelParticipants(conn);
      break;
    case 'newPersonalBan': // Server response
      printServerResponse(printPersonalBan(notif.channel_name, notif.channel_id));
      await updateCurrentChannelParticipants(conn);
      await updateChannelFilesUI(conn, true);
      await updateUserChannelsUI(conn);
      break;
    case 'newUnban': // Server response
      printServerResponse(printUnBan(notif.channel_name, notif.channel_id, notif.unbannedName, notif.moderatorName));
      break;
    case 'newPersonalUnban':
      printServerResponse(printPersonalUnBan(notif.channel_name, notif.channel_id));
      break;
    case 'newRemoveMessages':
      printServerResponse(
        printRemoveMessages(notif.channel_name, notif.channel_id, notif.removedName, notif.moderatorName),
      );
      break;
  }
});

// Link the newly created ServerConnection to the UI Manager, so that
// the UI can send Requests to the Server
uiManager.linkServer(conn);
