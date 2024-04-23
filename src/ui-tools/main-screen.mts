import blessed from 'blessed';
import { sortRequest } from '../chat-client/sort-request.mjs';
import { rootScreen } from './root-screen.mjs';
import type { ServerConnection } from '../chat-client/server-connection.mjs';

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
