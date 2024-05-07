import blessed from 'blessed';

export function createRootScreen(): blessed.Widgets.Screen {
  // Virtual Root for the UI, can be used for Switching Screens
  // Parent of all other UI-Elements for CodeConvo
  const rootScreen = blessed.screen({
    smartCSR: true,
    autoPadding: true,
    title: 'CodeConvo',
    ignoreLocked: ['C-c'],
    grabKeys: true,
    debug: true,
  });

  rootScreen.debug('Welkom :)');

  // Listen for universal keypresses
  // Navigation on the rootScreen with (up), (down) and (tab)
  // (!) TextBox and FileManager elements should be handles seperately
  // and (ctrl-C) always closes the Client
  rootScreen.key(['up'], () => {
    try {
      const textBox = rootScreen.focused as blessed.Widgets.TextboxElement;
      textBox.cancel();
    } catch (_error) {
      try {
        const fileManager = rootScreen.focused as blessed.Widgets.FileManagerElement;
        fileManager.getItem(0);
      } catch (_error) {
        rootScreen.focusPrevious();
      }
    }
    rootScreen.render();
  });
  rootScreen.key(['down', 'tab'], () => {
    try {
      const textBox = rootScreen.focused as blessed.Widgets.TextboxElement;
      textBox.submit();
    } catch (_error) {
      try {
        const fileManager = rootScreen.focused as blessed.Widgets.FileManagerElement;
        fileManager.getItem(0);
      } catch (_error) {
        rootScreen.focusNext();
      }
    }
    rootScreen.render();
  });
  rootScreen.key(['C-c'], function (_ch, _key) {
    return process.exit(0);
  });

  return rootScreen;
}
