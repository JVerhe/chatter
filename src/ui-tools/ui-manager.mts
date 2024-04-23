import blessed from 'blessed';
import { ServerConnection } from '../chat-client/server-connection.mjs';
import { rootScreen } from './root-screen.mjs';
import { dialogBox, inputBox, linkMainScreen, mainScreen } from './main-screen.mjs';
import { linkStartScreen, startScreen } from './start-screen.mjs';

let CREATED = false;

export class UIManager {
  rootScreen: blessed.Widgets.Screen;
  mainScreen: blessed.Widgets.BoxElement;
  dialogBox: blessed.Widgets.Log;
  inputBox: blessed.Widgets.TextboxElement;
  startScreen: blessed.Widgets.BoxElement;

  constructor() {
    if (!CREATED) {
      CREATED = true;
    } else {
      throw Error('UI Manager should not be initialized twice!');
    }
    this.rootScreen = rootScreen;
    this.mainScreen = mainScreen;
    this.dialogBox = dialogBox;
    this.inputBox = inputBox;
    this.startScreen = startScreen;

    this.rootScreen.render();
  }

  linkServer(connection: ServerConnection) {
    linkMainScreen(connection);
    linkStartScreen(connection);
  }
}
