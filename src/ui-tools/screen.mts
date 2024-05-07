import blessed from 'blessed';

import type { ServerConnection } from '../chat-client/server-connection.mjs';
import type { UIManager } from './ui-manager.mjs';

export abstract class Screen {
  protected connection: ServerConnection;
  protected parent: blessed.Widgets.Screen;
  protected screen: blessed.Widgets.BoxElement | undefined = undefined;
  protected manager: UIManager;

  // Screen Constructor
  constructor(connection: ServerConnection, parent: blessed.Widgets.Screen, manager: UIManager) {
    this.connection = connection;
    this.parent = parent;
    this.manager = manager;

    // Generate Screen
    this.updateUI();
  }

  // Update Screen
  public async update(): Promise<void> {
    await this.updateData();
    //this.updateUI(); <= Generates extra screens = Problem
  }
  // Destroys the element
  public destroy(): void {
    if (this.screen !== undefined) {
      try {
        const textBox = this.parent.focused as blessed.Widgets.TextboxElement;
        textBox.cancel();
      } catch (_error) {
        //
      } finally {
        this.screen.destroy();
        this.screen = undefined;
        this.manager.screen = undefined;
        this.manager.root.focusPop();
      }
    }
  }

  // Update Data
  protected abstract updateData(): Promise<void>;
  // Update UI
  protected abstract updateUI(): void;
}
