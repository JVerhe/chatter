import blessed from 'blessed';
import { sortRequest } from '../chat-client/sort-request.mjs';
import { rootScreen } from './root-screen.mjs';
import { Snowflake } from '../protocol/common.mjs';
import type { ServerConnection } from '../chat-client/server-connection.mjs';
import { doDecompression } from '../compression/Huffcompression-use.mjs';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { printServerResponse } from './visualization.mjs';

export const mainScreen = blessed.box({
  parent: rootScreen,
  width: '100%',
  left: 'center',
  hidden: true,
});

const conversationsBox = blessed.box({
  parent: mainScreen,
  left: '0',
  top: '0',
  width: '20%',
  content: "Joined Channels and DM's",
  border: {
    type: 'line',
  },
});

const logoutButton = blessed.button({
  parent: conversationsBox,
  mouse: true,
  left: '0',
  top: '25',
  width: '30%',
  height: '100',
  align: 'center',
  valign: 'middle',
  content: 'Log out',
  border: {
    type: 'line',
  },
  style: {
    hover: {
      bg: 'gray',
    },
  },
});

const joinButton = blessed.button({
  parent: conversationsBox,
  mouse: true,
  left: '35%',
  top: '25',
  width: '30%',
  height: '100',
  align: 'center',
  valign: 'middle',
  content: 'New Convo',
  border: {
    type: 'line',
  },
  style: {
    hover: {
      bg: 'gray',
    },
  },
});

const helpButton = blessed.button({
  parent: conversationsBox,
  mouse: true,
  left: '65%',
  top: '25',
  width: '30%',
  height: '100',
  align: 'center',
  valign: 'middle',
  content: 'Help',
  border: {
    type: 'line',
  },
  style: {
    hover: {
      bg: 'gray',
    },
  },
});

export const dialogBox = blessed.log({
  parent: mainScreen,
  mouse: true,
  tags: true,
  inputOnFocus: true,
  scrollable: true,
  alwaysScroll: true,
  scrollbar: {
    style: {
      bg: 'white',
    },
  },
  valign: 'bottom',
  left: '20%',
  top: '0',
  width: '60%',
  height: '100%-3',
  border: {
    type: 'line',
  },
});

// Should this be here? Does this have any negative consequenses? TODO Tom
// No this was the first implementation of printing to the dialog, greetings Jens
// No this was the first implementation of printing to the dialog, greetings Jens
rootScreen.on('print', (text: string) => {
  dialogBox.log(text);
  rootScreen.render();
});

const channelInfoBox = blessed.log({
  parent: mainScreen,
  right: '0',
  top: '0',
  width: '20%',
  content: 'ChannelInfo: users and sent files',
  border: {
    type: 'line',
  },
});

const rightUpperBox = blessed.box({
  parent: channelInfoBox,
  left: '0',
  top: '0',
  height: '50%',
  scrollable: true,
  label: 'Channel',
  border: {
    type: 'line',
  },
});

/**
 * Retreive data for updating Top right UI
 */
export async function updateCurrentChannelParticipants(conn: ServerConnection) {
  const resp = await conn.showParticipants(undefined);
  if (resp.status === 'success') {
    const data_array: Array<[string, Snowflake, boolean, boolean]> = [];
    const moderator_array: Array<Snowflake> = [];
    for (const item of resp.response.members) {
      const data: [string, Snowflake, boolean, boolean] = [
        item.username,
        item.user_id,
        item.is_moderator,
        item.is_banned,
      ];
      data_array.push(data);
      if (item.user_id === conn.currentUserID && item.is_moderator) {
        moderator_array.push(item.user_id);
      }
    }
    updateChannelParticipantsUI(data_array, conn.activeChannelDisplay, moderator_array, conn);
  } else {
    updateChannelParticipantsUI([], null, [], conn);
  }
}

/**
 * userData: Array<[username, snowflake, ismoderator, isbanned]>
 *
 * Refreshes or resets the Top right Ui element that holds the current users in the channel
 */
function updateChannelParticipantsUI(
  userData: Array<[string, Snowflake, boolean, boolean]>,
  displayname: string | null,
  moderator_array: Array<Snowflake>,
  conn: ServerConnection,
): void {
  // Reset the UI
  if (userData.length === 0 || displayname === null) {
    while (rightUpperBox.children.length !== 0) {
      rightUpperBox.children.forEach((c) => {
        c.destroy();
      });
    }
    const channelHeader = blessed.box({
      parent: rightUpperBox,
      left: '0',
      top: 0,
      height: 1,
      align: 'center',
      bold: 'true',
      content: 'No active Channel',
      style: {
        bg: 'blue',
      },
    });
    rootScreen.render();
    return;
    // Update list of participants
  } else {
    let vertOffset = 0;

    // Display channel name
    const channelHeader = blessed.box({
      parent: rightUpperBox,
      left: '0',
      top: vertOffset,
      height: 1,
      align: 'center',
      bold: 'true',
      content: displayname,
      style: {
        bg: 'blue',
      },
    });
    vertOffset += 2;

    const userList = blessed.list({
      parent: rightUpperBox,
      top: vertOffset,
      left: '0',
    });

    // Display Users
    for (const entry of userData) {
      if (entry[3] === false) {
        // User is not banned
        const userbox = blessed.box({
          parent: rightUpperBox,
          height: 3,
          left: '0',
          top: vertOffset,
          content: '• ' + String(entry[0]), // Name of user
          border: {
            // type: 'line',
          },
        });
        vertOffset += 3;

        // Add buttons for banning if user is not a moderator
        if (!moderator_array.includes(entry[1]) && moderator_array.includes(conn.currentUserID!)) {
          const banbutton = blessed.box({
            parent: userbox,
            mouse: true,
            left: '70%',
            top: 'center',
            width: '30%',
            height: 3,
            align: 'center',
            valign: 'middle',
            content: 'Ban',
            style: {
              hover: {
                bg: 'red',
              },
            },
          });
          // ban the user dialogBox.log(String(entry[1]))
          banbutton.on('click', () => void conn.banUser(entry[1], conn.activeChannel!));
        }
        userList.pushItem(userbox);
      }
    }
  }
  rootScreen.render();
}

export function clearDialogBox(): void {
  dialogBox.setContent('');
  return;
}

export async function updateChannelFilesUI(conn: ServerConnection, reset: boolean): Promise<void> {
  const currChannel = conn.activeChannel;
  if (reset) {
    while (channelFilesBox.children.length !== 0) {
      channelFilesBox.children.forEach((c) => {
        c.destroy();
      });
    }
    const header = blessed.box({
      parent: channelFilesBox,
      left: '0',
      top: 0,
      height: 1,
      align: 'center',
      bold: 'true',
      content: 'Files',
      style: {
        bg: 'blue',
      },
    });
    rootScreen.render();
    return;
  }
  const resp = await conn.showChannelFiles();
  if (resp.status === 'failed' || resp.status === 'timeout') {
    return;
  }

  if (resp.status === 'success') {
    const fileArray = resp.response.files;
    const header = blessed.box({
      parent: channelFilesBox,
      left: '0',
      top: 0,
      height: 1,
      align: 'center',
      bold: 'true',
      content: 'Files',
      style: {
        bg: 'blue',
      },
    });
    let vertOffset = 2; // Start of File list

    const fileList = blessed.list({
      parent: channelFilesBox,
      top: vertOffset,
      left: '0',
    });
    for (const file of fileArray) {
      const fileBox = blessed.box({
        parent: channelFilesBox,
        height: 3,
        left: '0',
        top: vertOffset,
        content: '• ' + file.fname,
        border: {
          // type: 'line',
        },
      });
      vertOffset += 3;

      const downloadButton = blessed.box({
        parent: fileBox,
        mouse: true,
        left: '70%',
        top: 'center',
        width: '30%',
        height: 3,
        align: 'center',
        valign: 'middle',
        content: 'Download',
        style: {
          hover: {
            bg: 'green',
          },
        },
      });
      // eslint-disable-next-line @typescript-eslint/no-misused-promises
      downloadButton.on('click', async () => await askFileFromSnowflake(file.fid, conn));

      fileList.pushItem(fileBox);
    }
  }
  rootScreen.render();
}

async function askFileFromSnowflake(snowf: Snowflake, conn: ServerConnection): Promise<void> {
  const resp = await conn.askText(snowf);
  if (resp.status === 'success') {
    const { data, data_length, file_name, frequency_table } = resp.response;
    const [text, _] = doDecompression(data, data_length, frequency_table);
    const path = writeToNewFile('./', file_name, text);
    printServerResponse(`Saved file to ${path}`);
  } else if (resp.status === 'failed') {
    if (resp.pretty_error === 'Login required') {
      printServerResponse('> Failed to access file, please login first');
    } else if (resp.pretty_error === 'File does not exist') {
      printServerResponse('> Failed to access file, there is no such file');
    } else if (resp.pretty_error === 'No permission') {
      printServerResponse('> You do not have permission to access this file');
    } else {
      printServerResponse(`> Failed to lookup file, ${resp.pretty_error}`);
    }
  }
}

export async function updateUserChannelsUI(conn: ServerConnection) {
  const resp = await conn.showChannels();
  if (resp.status === 'failed' || resp.status === 'timeout') {
    return;
  } else {
    let vertOffset = 2;
    const channelList = blessed.list({
      parent: joinedChannelsBox,
      top: vertOffset,
      left: '0',
    });

    for (const ch of resp.response.channels) {
      const channelBox = blessed.box({
        parent: joinedChannelsBox,
        height: 3,
        left: '0',
        top: vertOffset,
        content: '• ' + String(ch.name), // Name of channel
        border: {
          // type: 'line',
        },
      });
      vertOffset += 3;
      if (ch.id !== conn.activeChannel) {
        const switchButton = blessed.box({
          parent: channelBox,
          mouse: true,
          left: '80%',
          top: 'center',
          width: '20%',
          height: 3,
          align: 'center',
          valign: 'middle',
          content: 'Switch',
          style: {
            hover: {
              bg: 'blue',
            },
          },
        });
        switchButton.on('click', () => {
          clearDialogBox();
          void conn.channelSwitch(ch.id);
        });
      }
      const leaveButton = blessed.box({
        parent: channelBox,
        mouse: true,
        left: '60%',
        top: 'center',
        width: '20%',
        height: 3,
        align: 'center',
        valign: 'middle',
        content: 'Leave',
        style: {
          hover: {
            bg: 'red',
          },
        },
      });

      leaveButton.on('click', () => {
        void switchAndLeave(ch.id, conn);
      });
      channelList.pushItem(channelBox);
    }
    rootScreen.render();
  }
}

async function switchAndLeave(channelID: bigint, conn: ServerConnection) {
  await conn.channelSwitch(channelID);
  await conn.channelLeave();
}

const joinedChannelsBox = blessed.box({
  parent: conversationsBox,
  left: '0',
  top: '125',
  height: '100%-8',
  scrollable: true,
  border: {
    type: 'line',
  },
});

const channelDisplay = blessed.box({
  parent: joinedChannelsBox,
  left: '0',
  top: '0',
  height: 1,
  align: 'center',
  bold: 'true',
  content: 'Active Conversations',
  style: {
    bg: 'blue',
  },
});

const channelFilesBox = blessed.box({
  parent: channelInfoBox,
  mouse: true,
  scrollable: true,
  alwaysScroll: true,
  scrollbar: {
    style: {
      bg: 'white',
    },
  },
  left: '0',
  top: '50%',
  height: '49%',
  label: 'Channel Files',
  border: {
    type: 'line',
  },
});

export const inputBox = blessed.textbox({
  parent: mainScreen,
  inputOnFocus: true,
  mouse: true,
  keys: true,
  bottom: '0',
  left: '20%',
  width: '60%',
  height: 3,
  border: {
    type: 'line',
  },
});

/**
 * Links the inputBox of mainScreen to a ServerConnection so it can send server Requests
 * @param conn The ServerConnection
 */
export function linkMainScreen(conn: ServerConnection) {
  // Now that the ServerConnection has been made, the InputBox can send requests to the Server
  inputBox.on('submit', () => {
    const timestamp = new Date();
    const hours = timestamp.getHours().toLocaleString('en-US', {
      minimumIntegerDigits: 2,
      useGrouping: false,
    });
    const minutes = timestamp.getMinutes().toLocaleString('en-US', {
      minimumIntegerDigits: 2,
      useGrouping: false,
    });
    dialogBox.log('{right}' + hours + ':' + minutes + '{bold}{green-fg} You {/green-fg}{/bold}{/right}');
    dialogBox.log('{right}' + inputBox.getValue() + '{/right}');
    dialogBox.log('');
    void sortRequest(inputBox.getValue(), conn);
    inputBox.clearValue();
    inputBox.readInput();
    rootScreen.render();
  });

  helpButton.on('press', () => {
    void sortRequest('/help', conn);
  });

  logoutButton.on('press', () => {
    void sortRequest('/logout', conn);
  });
}

/**
 * Restores the mainScreen to the original state
 * Does not focus to the inputBox nor renders the screen
 * Should only be used when leaving the mainScreen with logout/deleteuser
 */
export function restoreMainScreen() {
  dialogBox.setContent('');
  inputBox.setContent('');
  inputBox.cancel();
}
