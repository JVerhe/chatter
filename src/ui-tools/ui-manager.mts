import blessed from 'blessed';
import { ServerConnection } from '../chat-client/server-connection.mjs';
import { createRootScreen } from './root-screen.mjs';
import type { Screen } from './screen.mjs';
import { StartScreen } from './start-screen.mjs';

export class UIManager {
  root: blessed.Widgets.Screen = createRootScreen();
  screen: Screen | undefined = undefined;
  dialogBox: blessed.Widgets.Log | undefined = undefined;
  connection: ServerConnection | undefined;

  static created = false;

  constructor() {
    if (!UIManager.created) {
      UIManager.created = true;
    } else {
      throw Error('UI Manager should not be initialized twice!');
    }

    this.root.render();
  }

  public async update() {
    if (this.screen === undefined) return;

    await this.screen.update();
  }

  public async linkServer(connection: ServerConnection) {
    this.connection = connection;

    try {
      this.screen = new StartScreen(this.connection, this.root, this);
    } catch (e) {
      this.root.debug(String(e));
    }

    await this.update();
    this.root.render();
  }

  /**
   * Print to the dialogBox of the MainScreen, if active
   */
  public print(text: string) {
    if (this.dialogBox !== undefined) {
      this.dialogBox.log(text);
    }
  }

  public clearDialog() {
    if (this.dialogBox !== undefined) {
      this.dialogBox.setContent('');
    }
  }

  public showDisconnectedMessage() {
    if (this.screen !== undefined) {
      this.screen.destroy();
    }

    const errorScreen = blessed.box({
      parent: this.root,
      width: '100%',
      height: '100%',
    });
    const errorMenu = blessed.box({
      parent: errorScreen,
      width: '30%',
      height: '50%',
      left: 'center',
      top: '50%',
    });
    blessed.text({
      parent: errorMenu,
      width: '50%',
      align: 'center',
      left: 'center',
      top: 0,
      content: 'The connection with the server has been closed!',
      style: {
        fg: '#af0000',
        bold: true,
        blink: true,
      },
      tags: true,
    });

    this.root.render();
    this.root.debug('Connection closed!');
  }

  /**
   * On Logout and DeleteUser, switch back to the startScreen
   */
  public returnToStart(): boolean {
    if (this.connection !== undefined) {
      if (this.screen !== undefined) {
        this.screen.destroy();
      }
      this.screen = new StartScreen(this.connection, this.root, this);
      return true;
    } else {
      return false;
    }
  }
}
