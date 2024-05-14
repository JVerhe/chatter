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
  printDMRequest,
  printReceivedLeave,
  printDMRequestAccepted,
  printReceivedInvite,
} from '../ui-tools/visualization.mjs';
import { UIManager } from '../ui-tools/ui-manager.mjs';
import { Snowflake } from '../protocol/common.mjs';
import { decryptMessage } from '../lib/encryption.mjs';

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
      if (conn.getActiveChannel() === notif.channel_id) {
        printReceivedTextMessage(notif.channel_name, notif.channel_id, notif.author, notif.contents); // Write message
      }
      //}
      break;
    case 'newDirectMessage':
      if (conn.getActiveChannel() === notif.channel_id) {
        try {
          decryptMessage(conn.getPrivateKey() as Uint8Array, notif.public_key, notif.message);
          // Decryption is possible -> Write message
          printReceivedTextMessage(
            notif.channel_name,
            notif.channel_id,
            notif.author,
            decryptMessage(conn.getPrivateKey() as Uint8Array, notif.public_key, notif.message),
          );
        } catch (e) {
          printServerResponse('Decryption failed');
        }
      }
      break;
    case 'newFileMessage': // User response
      //if (!mutedChannels.has(notif.channel_id) && !mutedUsers.has(notif.author_id)) {
      printReceivedFileMessage(notif.channel_name, notif.channel_id, notif.author, notif.file_id);
      await uiManager.update();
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
      await uiManager.update();
      break;

    case 'newLeave':
      printServerResponse(printReceivedLeave(notif.channel_name, notif.channel_id, notif.username));
      //await uiManager.update();
      break;

    case 'newJoinRequestAccepted': // Server response
      printServerResponse(
        printJoinRequestAccepted(notif.channel_name, notif.channel_id, notif.joiningName, notif.acceptingName),
      );
      await uiManager.update();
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
      await uiManager.update();
      break;
    case 'newBan': // Server response
      printServerResponse(printBan(notif.channel_name, notif.channel_id, notif.bannedName, notif.moderatorName));
      await uiManager.update();
      break;
    case 'newPersonalBan': // Server response
      printServerResponse(printPersonalBan(notif.channel_name, notif.channel_id));
      conn.activeChannel = null;
      conn.activeChannelDisplay = null;
      await uiManager.update();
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
    case 'newDMRequest':
      printServerResponse(
        printDMRequest(notif.channel_display, notif.channel_id, notif.inviting_username, notif.email),
      );
      break;
    case 'newDMRequestAccepted':
      printServerResponse(
        printDMRequestAccepted(notif.channel_display, notif.channel_id, notif.joining_username, notif.email),
      );
      break;
    case 'newInvite':
      printServerResponse(printReceivedInvite(notif.channel_id, notif.channel_name, notif.senderName));
      break;
  }
});

conn.ws.on('close', () => uiManager.showDisconnectedMessage());

// Link the newly created ServerConnection to the UI Manager, so that
// the UI can send Requests to the Server
await uiManager.linkServer(conn);
