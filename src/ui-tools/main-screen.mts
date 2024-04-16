import blessed from 'blessed';
import { sortRequest } from '../chat-client/chat-client.mjs';

export const screen = blessed.screen({
  smartCSR: true,
  autoPadding: true,
  title: 'CodeConvo',
});

export const mainScreen = blessed.form({
  parent: screen,
  width: '100%',
  left: 'center',
  keys: true,
});

export const conversationsBox = blessed.form({
  parent: mainScreen,
  left: '0',
  top: '0',
  width: '20%',
  content: "Joined Channels and DM's",
  border: {
    type: 'line',
  },
});

export const logoutButton = blessed.button({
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

export const joinButton = blessed.button({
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

export const helpButton = blessed.button({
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

// mainScreen.emit('print', user_input);
// use this code to print messages in chatclient
screen.on('print', (text: string) => {
  dialogBox.log(text);
  screen.render();
});

// export const userDialogbox = blessed.log({
//   parent: mainScreen,
//   mouse: true,
//   inputOnFocus: true,
//   scrollable: true,
//   alwaysScroll: true,
//   scrollbar: {
//     style: {
//       bg: 'white',
//     },
//   },
//   align: 'right',
//   valign: 'bottom',
//   left: '20%',
//   top: '0',
//   width: '60%',
//   height: '100%-3',
//   border: {
//     type: 'line',
//   },
// });

export const channelInfoBox = blessed.log({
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

export function printServerResponse(text: string) {
  dialogBox.log('{red-fg} Server: {/red-fg}');
  dialogBox.log(text);
  dialogBox.log('');
}
inputBox.key(['escape', 'C-c'], function (_ch, _key) {
  return process.exit(0);
});

inputBox.on('submit', () => {
  const timestamp = new Date();
  let hours = String(timestamp.getHours());
  if (hours.length === 1) {
    hours = '0' + hours;
  }
  let minutes = String(timestamp.getMinutes());
  if (minutes.length === 1) {
    minutes = '0' + minutes;
  }
  dialogBox.log('{right}' + hours + ':' + minutes + '{bold}{green-fg} You {/green-fg}{/bold}{/right}');
  dialogBox.log('{right}' + inputBox.getValue() + '{/right}');
  dialogBox.log('');
  void sortRequest(inputBox.getValue());
  inputBox.clearValue();
  inputBox.readInput();
  // screen.render();
});

// startup();
// return screen;

/**
 * Render the main screen of the chatter application
 */
export function createMainScreen(): blessed.Widgets.Screen {
  inputBox.focus();
  screen.render();
  return screen;
}
