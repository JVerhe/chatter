import blessed from 'blessed';
import type { ServerConnection } from '../chat-client/server-connection.mjs';
import { basename } from 'node:path';
// Following are needed for the actual sending of Files
import { fileToString } from '../file-tools/read-file.mjs';
import { doCompression } from '../compression/Huffcompression-use.mjs';
import { Screen } from './screen.mjs';
import type { UIManager } from './ui-manager.mjs';
import { MainScreen } from './main-screen.mjs';

export class UploadScreen extends Screen {
  constructor(connection: ServerConnection, parent: blessed.Widgets.Screen, manager: UIManager) {
    super(connection, parent, manager);

    const rootScreen = this.parent;

    this.screen = blessed.box({
      parent: rootScreen,
      border: {
        type: 'line',
      },
    });

    blessed.text({
      parent: this.screen,
      left: '65%',
      top: '60%',
      content: '[⇧] or [⇩] to move,\n[ENTER] to select and \n[TAB] or [ESC] to cancel. :)',
    });

    const F_uploadMenu = blessed.box({
      parent: this.screen,
      width: '30%',
      height: '75%',
      left: 'center',
      top: '20%',
    });

    blessed.text({
      parent: F_uploadMenu,
      width: '100%',
      align: 'center',
      top: 0,
      content: 'Select a file and press {#00af00-fg}{bold}SEND{/bold}{/#00af00-fg} to send it!',
      tags: true,
    });

    let channelPrint: string = '{#af0000-fg}None{/#af0000-fg}';
    if (connection.activeChannel !== null) {
      channelPrint = '{#00af00-fg}' + connection.activeChannelDisplay! + '{/#00af00-fg}';
    }
    blessed.text({
      parent: F_uploadMenu,
      top: 2,
      content: 'Current channel: ' + channelPrint,
      tags: true,
    });
    const L_uploadStatusFile = blessed.text({
      parent: F_uploadMenu,
      top: 3,
      content: 'Selected file: {#af0000-fg}None{/#af0000-fg}',
      tags: true,
    });

    blessed.text({
      parent: F_uploadMenu,
      top: 7,
      content: 'FILE SYSTEM',
      style: {
        fg: '#fefe00',
        bold: true,
      },
    });
    const FM_fileManager = blessed.filemanager({
      parent: F_uploadMenu,
      height: '50%',
      top: 8,
      name: 'filemanager',
      interactive: true,
      //mouse: true,
      keys: true,
      style: {
        selected: {
          fg: '#00af00',
        },
        focus: {
          border: {
            fg: '#fefe00',
          },
        },
      },
      scrollable: true,
      alwaysScroll: true,
      scrollbar: {
        style: {
          bg: 'white',
        },
      },
      border: {
        type: 'line',
      },
    });

    // The absolute filepath of the Selected File
    let SELECTED: string | null = null;

    FM_fileManager.on('file', (file: string) => {
      SELECTED = file;
      if (file.endsWith('.txt')) {
        L_uploadStatusFile.setContent('Selected file: {#00af00-fg}' + basename(file) + '{/#00af00-fg}');
      } else {
        L_uploadStatusFile.setContent('Selected file: {#af0000-fg}' + basename(file) + '{/#af0000-fg}');
      }
      B_uploadFile.focus();
      rootScreen.render();
    });
    FM_fileManager.key(['escape', 'tab'], () => {
      B_cancelFile.focus();
    });

    const L_errorMessage = blessed.text({
      parent: F_uploadMenu,
      width: '100%',
      height: 1,
      top: '50%+9',
      content: '',
      fg: '#af0000',
      align: 'center',
      tags: true,
    });

    const B_uploadFile = blessed.button({
      parent: F_uploadMenu,
      height: 1,
      top: '50%+11',
      name: 'send',
      keyable: true,
      //mouse: true,
      content: 'SEND',
      align: 'center',
      style: {
        bg: '#252525',
        focus: {
          bold: true,
          bg: '#00af00',
        },
      },
    });

    B_uploadFile.key(['enter'], () => void sendSelectedFile());

    async function sendSelectedFile() {
      if (connection.activeChannel === null) {
        L_errorMessage.setContent('You need to be in a channel to send files!');
      } else if (SELECTED === null) {
        L_errorMessage.setContent('Please select a .txt-file to send!');
      } else if (!SELECTED.endsWith('.txt')) {
        L_errorMessage.setContent('Currently, only .txt-files can be sent!');
      } else {
        try {
          L_errorMessage.setContent('{#afaf00-fg}Sending...{/#afaf00-fg}');
          rootScreen.render();
          const textedFile = await fileToString(SELECTED);
          const [bits, bitLength, frequencyTable] = doCompression(textedFile);
          const resp = await connection.sendText(basename(SELECTED), bits, bitLength, frequencyTable);
          if (resp.status === 'success') {
            L_errorMessage.setContent('{#00af00-fg}File sent successfully!{/#00af00-fg}');
          } else if (resp.status === 'failed') {
            L_errorMessage.setContent('Uh oh, Something unexpected went wrong when sending your file!');
          }
        } catch (_error) {
          L_errorMessage.setContent('Someting went wrong, Try checking if your file is valid!');
        }
      }
      rootScreen.render();
    }

    const B_cancelFile = blessed.button({
      parent: F_uploadMenu,
      height: 1,
      top: '50%+13',
      name: 'cancel',
      //mouse: true,
      keyable: true,
      content: 'BACK',
      align: 'center',
      style: {
        bg: '#252525',
        focus: {
          bold: true,
          bg: '#af0000',
        },
      },
    });

    B_cancelFile.key(['enter'], () => {
      returnFromUploadToMain();
    });

    const returnFromUploadToMain = () => {
      this.destroy();
      this.manager.screen = new MainScreen(this.connection, this.parent, this.manager);
    };

    FM_fileManager.refresh();
    FM_fileManager.focus();
    rootScreen.render();
  }

  protected override updateData(): Promise<void> {
    return Promise.resolve();
  }

  protected override updateUI(): void {}
}
