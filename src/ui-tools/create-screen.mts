import blessed from 'blessed';
import type { ServerConnection } from '../chat-client/server-connection.mjs';
import { ChannelType } from '../database/database-proto.mjs';
import { Screen } from './screen.mjs';
import type { UIManager } from './ui-manager.mjs';
import { MainScreen } from './main-screen.mjs';

/**
 * The screen for Channel Creation or Joining
 * Only accessable from the mainScreen by clicking the (+) button
 */
export class CreateScreen extends Screen {
  constructor(connection: ServerConnection, parent: blessed.Widgets.Screen, manager: UIManager) {
    super(connection, parent, manager);
  }

  protected override updateData(): Promise<void> {
    return Promise.resolve();
  }

  protected override updateUI(): void {
    const rootScreen = this.parent;
    const connection = this.connection;

    this.screen = blessed.box({
      parent: rootScreen,
      width: '100%',
      height: '100%',
      left: 'center',
      border: {
        type: 'line',
      },
    });

    const F_createMenu = blessed.box({
      parent: this.screen,
      width: '30%',
      height: '75%',
      left: 'center',
      top: '20%',
    });

    blessed.text({
      parent: F_createMenu,
      top: 0,
      content: 'Enter a channelname to {bold}{#0000af-fg}join{/} or {bold}{#00af00-fg}create{/} a conversation!',
      tags: true,
    });

    const L_joinLabel = blessed.text({
      parent: F_createMenu,
      top: 4,
      content: '{bold}JOIN{/bold}',
      fg: '#0000af',
      tags: true,
    });

    type ChannelForm = { channel: string };
    const F_joinChannelWrapper = blessed.form<ChannelForm>({
      parent: F_createMenu,
      width: '100%',
      height: 3,
      top: 5,
    });
    const T_joinChannel = blessed.textbox({
      parent: F_joinChannelWrapper,
      border: {
        type: 'line',
      },
      width: '100%',
      height: '100%',
      input: true,
      name: 'channel',
      inputOnFocus: true,
    });

    const B_joinChannel = blessed.button({
      parent: F_createMenu,
      style: {
        bg: '#252525',
        focus: {
          bg: '#0000af',
          bold: true,
        },
      },
      keyable: true,
      width: '100%',
      height: 1,
      top: 9,
      content: 'JOIN',
      align: 'center',
      valign: 'middle',
    });

    T_joinChannel.key(['up'], () => {
      T_joinChannel.cancel();
      B_leaveCreateMenu.focus();
    });
    T_joinChannel.key(['enter', 'down', 'tab'], () => {
      T_joinChannel.submit();
      B_joinChannel.focus();
    });

    B_joinChannel.key('enter', () => void sendJoinRequest());

    async function sendJoinRequest() {
      F_joinChannelWrapper.submit();
      const channelName = F_joinChannelWrapper.submission.channel;
      if (channelName.replaceAll(/(\s)/g, '') === '') {
        L_joinLabel.setContent('{bold}JOIN{/bold} {#af0000-fg}- Please enter a channel name!{/#af0000-fg}');
      } else {
        const resp = await connection.channelJoinRequest(channelName);
        if (resp.status === 'success') {
          if (resp.response.channelType === ChannelType.public) {
            // The channel was Public, so the Joinrequest was successful!
            L_joinLabel.setContent('{bold}JOIN{/bold} {#00af00-fg}- Successfully joined the public channel!{/}');
          } else {
            // The Joinrequest was successfully send!
            L_joinLabel.setContent('{bold}JOIN{/bold} {#00af00-fg}- Successfully sent a request to join!{/}');
          }
          // To give feedback, we can't immediately go back to mainScreen
          // returnFromCreateToMain();
        } else if (resp.status === 'failed') {
          // The Joinrequest failed :( Display the error
          switch (resp.pretty_error) {
            case 'Invalid channel id': {
              L_joinLabel.setContent('{bold}JOIN{/bold} {#af0000-fg}- The channel does not exist!{/}');
              break;
            }
            case 'Multiple channels selected': {
              L_joinLabel.setContent('{bold}JOIN{/bold} {#af0000-fg}- There are multiple channels with that name!{/}');
              break;
            }
            case 'Already in channel': {
              L_joinLabel.setContent('{bold}JOIN{/bold} {#af0000-fg}- You are already in that channel!{/}');
              break;
            }
            case 'Already sent a join request': {
              L_joinLabel.setContent(
                '{bold}JOIN{/bold} {#af0000-fg}- You already sent a join request to this channel!{/}',
              );
              break;
            }
            case 'You are banned': {
              L_joinLabel.setContent('{bold}JOIN{/bold} {#af0000-fg}- You have been banned from this channel!{/}');
              break;
            }
            case 'This server can only be joined by being invited': {
              L_joinLabel.setContent('{bold}JOIN{/bold} {#af0000-fg}- This channel is invite-only!{/}');
              break;
            }
            default: {
              L_joinLabel.setContent('{bold}JOIN{/bold} {#af0000-fg}- Failed to send join request!{/}');
              break;
            }
          }
        }
      }
      rootScreen.render();
    }

    const L_createLabel = blessed.text({
      parent: F_createMenu,
      top: 13,
      content: '{bold}CREATE{/bold}',
      fg: '#00af00',
      tags: true,
    });

    const F_createChannelWrapper = blessed.form<ChannelForm>({
      parent: F_createMenu,
      width: '100%',
      height: 3,
      top: 14,
    });
    const T_createChannel = blessed.textbox({
      parent: F_createChannelWrapper,
      border: {
        type: 'line',
      },
      width: '100%',
      height: '100%',
      name: 'channel',
      input: true,
      inputOnFocus: true,
    });

    const RBS_typeCreateSet = blessed.radioset({
      parent: F_createMenu,
      width: '80%',
      height: 4,
      top: 17,
    });
    const RB_typePublic = blessed.radiobutton({
      parent: RBS_typeCreateSet,
      top: 0,
      text: 'Public',
      keyable: true,
    });
    const RB_typeInvite = blessed.radiobutton({
      parent: RBS_typeCreateSet,
      top: 1,
      text: 'Invite Only',
      keyable: true,
    });
    const RB_typeRequest = blessed.radiobutton({
      parent: RBS_typeCreateSet,
      top: 2,
      text: 'Joinrequest Only',
      keyable: true,
    });
    const RB_typeBoth = blessed.radiobutton({
      parent: RBS_typeCreateSet,
      top: 3,
      text: 'Invite and Joinrequest',
      keyable: true,
      checked: true,
    });

    const B_createChannel = blessed.button({
      parent: F_createMenu,
      style: {
        bg: '#252525',
        focus: {
          bg: '#00af00',
          bold: true,
        },
      },
      keyable: true,
      width: '100%',
      height: 1,
      top: 22,
      content: 'CREATE',
      align: 'center',
      valign: 'middle',
    });

    T_createChannel.key(['up'], () => {
      T_createChannel.cancel();
      B_joinChannel.focus();
    });
    T_createChannel.key(['enter', 'down', 'tab'], () => {
      T_createChannel.submit();
      RB_typePublic.focus();
    });

    B_createChannel.key('enter', () => void sendCreateRequest());

    async function sendCreateRequest() {
      F_createChannelWrapper.submit();
      const channelName: string = F_createChannelWrapper.submission.channel;
      let channelType: ChannelType = ChannelType.inviteRequest;
      if (RB_typePublic.checked) {
        channelType = ChannelType.public;
      } else if (RB_typeInvite.checked) {
        channelType = ChannelType.inviteOnly;
      } else if (RB_typeRequest.checked) {
        channelType = ChannelType.requestOnly;
      } else if (RB_typeBoth.checked) {
        channelType = ChannelType.inviteRequest;
      }
      if (channelName.replaceAll(/(\s)/g, '') === '') {
        L_createLabel.setContent('{bold}CREATE{/bold} {#af0000-fg}- Please enter a channel name!{/#af0000-fg}');
      } else if (channelName.includes(' ')) {
        L_createLabel.setContent(
          '{bold}CREATE{/bold} {#af0000-fg}- A channel name cannot contain any spaces!{/#af0000-fg}',
        );
      } else {
        const resp = await connection.createChannel(channelName, channelType);
        if (resp.status === 'success') {
          // The Createrequest was successfully send!
          rootScreen.focusPop();
          returnFromCreateToMain();
        } else if (resp.status === 'failed') {
          // The Createrequest failed :( Display the error
          L_joinLabel.setContent('{bold}CREATE{/bold} {#af0000-fg}- Failed to create a channel!{/}');
        }
      }
      rootScreen.render();
    }

    const B_leaveCreateMenu = blessed.button({
      parent: F_createMenu,
      style: {
        bg: '#252525',
        focus: {
          bg: '#af0000',
          bold: true,
        },
      },
      keyable: true,
      width: '100%',
      height: 1,
      top: 26,
      content: 'BACK',
      align: 'center',
      valign: 'middle',
    });

    B_leaveCreateMenu.key('enter', () => returnFromCreateToMain());

    const returnFromCreateToMain = () => {
      this.destroy();
      this.manager.screen = new MainScreen(this.connection, this.parent, this.manager);
    };

    T_joinChannel.focus();
    rootScreen.render();
  }
}
