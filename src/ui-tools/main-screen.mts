import blessed from 'blessed';

import { Screen } from './screen.mjs';

import { sortRequest } from '../chat-client/sort-request.mjs';
import { Snowflake } from '../protocol/common.mjs';
import type { ServerConnection } from '../chat-client/server-connection.mjs';
import type { UIManager } from './ui-manager.mjs';
import { UploadScreen } from './upload-screen.mjs';
import { CreateScreen } from './create-screen.mjs';
import { doDecompression } from '../compression/Huffcompression-use.mjs';
import { writeToNewFile } from '../file-tools/write-file.mjs';
import { printServerResponse } from './visualization.mjs';

interface Participant {
  username: string;
  id: Snowflake;
  moderator: boolean;
  banned: boolean;
}

export class MainScreen extends Screen {
  participants: Array<Participant> = new Array<Participant>();
  moderators: Array<Snowflake> = new Array<Snowflake>();

  private inputBox: blessed.Widgets.TextboxElement;
  private userList: blessed.Widgets.ListElement;
  private channelDisplay: blessed.Widgets.BoxElement;
  private fileList: blessed.Widgets.ListElement;
  private fileHeader: blessed.Widgets.BoxElement;
  private channelList: blessed.Widgets.ListElement;
  private uploadButton: blessed.Widgets.ButtonElement;

  constructor(connection: ServerConnection, parent: blessed.Widgets.Screen, manager: UIManager) {
    super(connection, parent, manager);

    // Create Screen
    this.screen = blessed.box({
      parent: this.parent,
      width: '100%',
      left: 'center',
    });

    // Create Channel List
    const conversationsBox = blessed.box({
      parent: this.screen,
      left: '0',
      top: '0',
      width: '20%-1',
      content: "Joined Channels and DM's",
      border: {
        type: 'line',
      },
    });

    const F_joinedChannelsBox = blessed.box({
      parent: conversationsBox,
      left: '0',
      top: '125',
      height: '100%-8',
      scrollable: true,
      border: {
        type: 'line',
      },
      label: 'Active Conversations',
    });

    const LST_channelList = blessed.list({
      parent: F_joinedChannelsBox,
      top: 0,
      left: '0',
    });
    this.channelList = LST_channelList;

    // Create Logout Button
    const logoutButton = blessed.button({
      parent: conversationsBox,
      mouse: true,
      left: '0',
      top: 1,
      width: '33%',
      height: '100',
      align: 'center',
      valign: 'middle',
      content: '(X)\nLog out',
      border: {
        type: 'line',
      },
      style: {
        hover: {
          bg: 'gray',
        },
      },
    });

    logoutButton.on('click', () => void this.connection.logout());

    // Join Button
    const joinButton = blessed.button({
      parent: conversationsBox,
      mouse: true,
      left: '66%-1',
      top: 1,
      width: '33%',
      height: '100',
      align: 'center',
      valign: 'middle',
      content: '(+)\nNew Convo',
      border: {
        type: 'line',
      },
      style: {
        hover: {
          bg: 'gray',
        },
      },
    });

    // Help Button
    const helpButton = blessed.button({
      parent: conversationsBox,
      mouse: true,
      left: '33%',
      top: 1,
      width: '33%',
      height: '100',
      align: 'center',
      valign: 'middle',
      content: '(?)\nHelp',
      border: {
        type: 'line',
      },
      style: {
        hover: {
          bg: 'gray',
        },
      },
    });

    helpButton.on('press', () => {
      void sortRequest('/help', this.connection);
    });

    logoutButton.on('press', () => {
      void this.connection.logout();
    });

    joinButton.on('press', () => goToCreateScreen());

    const goToCreateScreen = () => {
      this.destroy();
      this.manager.screen = new CreateScreen(this.connection, this.parent, this.manager);
    };

    const dialogBox = blessed.log({
      parent: this.screen,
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
      width: '60%+1',
      height: '100%-3',
      border: {
        type: 'line',
      },
    });
    // Give reference to uiManager for Server Responses
    this.manager.dialogBox = dialogBox;

    // Channel Info Box (Rightmost Box)
    const channelInfoBox = blessed.log({
      parent: this.screen,
      right: '0',
      top: '0',
      width: '20%',
      border: {
        type: 'line',
      },
    });

    // Channel Participants
    const channelParticipantsBox = blessed.box({
      parent: channelInfoBox,
      left: '0',
      top: '0',
      height: '50%',
      scrollable: true,
      label: 'Channel Participants',
      border: {
        type: 'line',
      },
    });

    // Active Channel Name
    this.channelDisplay = blessed.box({
      parent: channelParticipantsBox,
      left: '0',
      top: 0,
      height: 1,
      align: 'center',
      bold: 'true',
      content: 'No active Channel',
      style: {
        bg: '#af0000',
      },
    });

    // User List
    const userList = blessed.list({
      parent: channelParticipantsBox,
      top: 2,
      left: '0',
    });
    this.userList = userList;

    // Channel Files
    const channelFilesBox = blessed.box({
      parent: channelInfoBox,
      left: '0',
      top: '50%',
      height: '50%-1',
      scrollable: true,
      label: 'Channel Files',
      border: {
        type: 'line',
      },
    });

    // Header for FileList
    this.fileHeader = blessed.box({
      parent: channelFilesBox,
      left: '0',
      top: 0,
      height: 1,
      align: 'center',
      bold: 'true',
      content: 'No active Channel',
      style: {
        bg: '#af0000',
      },
    });

    const fileList = blessed.list({
      parent: channelFilesBox,
      top: 2,
      left: '0',
      height: '100%-5',
    });
    this.fileList = fileList;

    const uploadFileButton = blessed.button({
      parent: channelFilesBox,
      keyable: true,
      mouse: true,
      bottom: 0,
      height: 1,
      style: {
        bg: '#252525',
        focus: {
          bg: '#00af00',
          bold: true,
        },
        hover: {
          bg: '#00af00',
          bold: true,
        },
      },
      name: 'uploadfile',
      content: 'Send File',
      align: 'center',
      valign: 'middle',
      hidden: true,
    });
    this.uploadButton = uploadFileButton;

    uploadFileButton.on('press', () => goToUploadScreen());

    const goToUploadScreen = () => {
      this.destroy();
      this.manager.screen = new UploadScreen(this.connection, this.parent, this.manager);
    };

    // Input Box
    const inputBox = blessed.textbox({
      parent: this.screen,
      inputOnFocus: true,
      mouse: true,
      keys: true,
      bottom: '0',
      left: '20%',
      width: '60%+1',
      height: 3,
      border: {
        type: 'line',
      },
    });
    this.inputBox = inputBox;

    // Input Box on Submit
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

      void sortRequest(inputBox.getValue(), this.connection);
      inputBox.clearValue();
      inputBox.readInput();
      this.parent.render();
    });

    // Render Screen
    inputBox.focus();
    void this.updateData();
    this.parent.render();
  }

  /**
   * Retreive data for updating Top right UI
   * Updates the users in the channel
   * Updates the files in the channel
   */
  protected async updateData(): Promise<void> {
    this.parent.debug('Updating Data for mainScreen');
    // Update ChannelName Display
    const channelName: string | null = this.connection.activeChannelDisplay;
    if (channelName === null) {
      this.channelDisplay.setContent('No active Channel');
      this.channelDisplay.style = { bg: '#af0000' };
      this.fileHeader.setContent('No active Channel');
      this.fileHeader.style = { bg: '#af0000' };
      this.uploadButton.hide();
    } else {
      this.channelDisplay.setContent(channelName);
      this.channelDisplay.style = { bg: '#0000af' };
      this.fileHeader.setContent(channelName);
      this.fileHeader.style = { bg: '#0000af' };
      this.uploadButton.show();
    }

    // UPDATE USERLIST
    // Clear and refetch User Data
    this.userList.clearItems();
    while (this.userList.children.length !== 0) {
      this.userList.children.forEach((c) => {
        c.destroy();
      });
    }
    const resp_users = await this.connection.showParticipants();
    this.participants = [];
    this.moderators = [];

    // Handle Data
    if (resp_users.status === 'success') {
      // Add Data
      for (const item of resp_users.response.members) {
        const data: Participant = {
          username: item.username,
          id: item.user_id,
          moderator: item.is_moderator,
          banned: item.is_banned,
        };
        // Add Participant
        this.participants.push(data);
        // Add Moderator
        if (item.user_id === this.connection.currentUserID && item.is_moderator) {
          this.moderators.push(item.user_id);
        }
      }

      // Users
      let offset = 0;
      for (const participant of this.participants) {
        if (!participant.banned) {
          // User is not banned
          const userbox = blessed.box({
            parent: this.userList,
            height: 3,
            left: '0',
            top: offset,
            content: '• ' + String(participant.username), // Name of user
            border: {
              // type: 'line',
            },
          });

          offset += 3;

          if (!this.moderators.includes(participant.id) && this.moderators.includes(this.connection.currentUserID!)) {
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

            // Callback
            banbutton.on('click', () => void this.connection.banUser(participant.id, this.connection.activeChannel!));
          }
          //this.userList.pushItem(userbox); causes double the names to appear
        }
      }
    }

    // UPDATE FILELIST
    // Clear the existing list
    this.fileList.clearItems();
    while (this.fileList.children.length !== 0) {
      this.fileList.children.forEach((c) => {
        c.destroy();
      });
    }

    const resp_files = await this.connection.showChannelFiles();
    if (resp_files.status === 'success') {
      const fileArray = resp_files.response.files;
      let vertOffset = 1; // Start of File list

      for (const file of fileArray) {
        // Add an entry for the File
        const fileBox = blessed.box({
          parent: this.fileList,
          height: 3,
          left: '0',
          top: vertOffset,
          content: '• ' + file.fname,
        });

        vertOffset += 3;

        // Download button for the File entry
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

        downloadButton.on('click', () => void askFileFromSnowflake(file.fid, this.connection));
      }
    }

    // UPDATE CHANNELLIST
    this.channelList.clearItems();
    while (this.channelList.children.length !== 0) {
      this.channelList.children.forEach((c) => {
        c.destroy();
      });
    }

    const resp_chan = await this.connection.showChannels();
    if (resp_chan.status === 'success') {
      let vertOffset = 2;

      for (const ch of resp_chan.response.channels) {
        const channelBox = blessed.box({
          parent: this.channelList,
          height: 3,
          left: '0',
          top: vertOffset,
          content: '• ' + String(ch.name), // Name of channel
        });

        vertOffset += 3;

        if (ch.id !== this.connection.activeChannel) {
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

          switchButton.on('click', () => void this.connection.channelSwitch(ch.id));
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

        leaveButton.on('click', () => void this.connection.channelLeave(ch.id));
      }
    }

    this.parent.render();
  }

  public override destroy(): void {
    // Without this line, you cannot upload a file
    // The reason is trivial, and left as an exercise for the reader
    this.inputBox.destroy();
    super.destroy();
    this.manager.dialogBox = undefined;
  }

  protected updateUI(): void {}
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
