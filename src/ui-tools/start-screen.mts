import blessed from 'blessed';
import { Screen } from './screen.mjs';
import type { ServerConnection } from '../chat-client/server-connection.mjs';
import type { UIManager } from './ui-manager.mjs';
import { MainScreen } from './main-screen.mjs';
import { uiManager } from '../chat-client/chat-client.mjs';

export class StartScreen extends Screen {
  constructor(connection: ServerConnection, parent: blessed.Widgets.Screen, manager: UIManager) {
    super(connection, parent, manager);
  }

  protected override updateData(): Promise<void> {
    return Promise.resolve();
  }

  protected override updateUI(): void {
    this.screen = blessed.box({
      parent: this.parent,
      width: '100%',
      height: '100%',
      left: 'center',
      border: {
        type: 'line',
      },
      hidden: false,
    });

    /**
     * START SCREEN
     *  - Login
     *  - Signup
     *  - Exit
     */

    const F_startButtons = blessed.box({
      parent: this.screen,
      width: '20%',
      height: 11,
      left: 'center',
      top: '50%',
    });

    const B_loginStart = blessed.button({
      parent: F_startButtons,
      style: {
        bg: '#252525',
        focus: {
          bg: '#0000af',
          bold: true,
        },
      },
      keyable: true,
      width: '100%',
      height: 3,
      top: 0,
      content: 'Login',
      align: 'center',
      valign: 'middle',
    });

    const B_signupStart = blessed.button({
      parent: F_startButtons,
      style: {
        bg: '#252525',
        focus: {
          bg: '#00af00',
          bold: true,
        },
      },
      keyable: true,
      width: '100%',
      height: 3,
      top: 4,
      content: 'Signup',
      align: 'center',
      valign: 'middle',
    });

    const B_closeStart = blessed.button({
      parent: F_startButtons,
      style: {
        bg: '#252525',
        focus: {
          bg: '#af0000',
          bold: true,
        },
      },
      keyable: true,
      width: '100%',
      height: 3,
      top: 8,
      content: 'Exit',
      align: 'center',
      valign: 'middle',
    });

    B_loginStart.key('enter', () => goToLogin());
    B_signupStart.key('enter', () => goToSignup());
    B_closeStart.key('enter', () => process.exit(0));

    /**
     * LOGIN MENU
     *  - Email
     *  - Password
     *  - Login
     *  - Back
     */

    const F_loginMenu = blessed.box({
      parent: this.screen,
      width: '30%',
      height: 11,
      left: 'center',
      top: '25%',
      hidden: true,
    });

    type LoginForm = { email: string; password: string };
    const F_loginForm: blessed.Widgets.FormElement<LoginForm> = blessed.form({
      parent: F_loginMenu,
      width: '100%',
      height: '100%',
    });

    const L_loginLabel_email = blessed.text({
      parent: F_loginMenu,
      top: 0,
      content: '{bold}Email{/bold}',
      fg: '#0000af',
      tags: true,
    });

    const T_emailLogin = blessed.textbox({
      parent: F_loginForm,
      border: {
        type: 'line',
      },
      width: '100%',
      height: 3,
      top: 1,
      name: 'email',
      input: true,
      inputOnFocus: true,
    });

    const L_loginLabel_pass = blessed.text({
      parent: F_loginMenu,
      top: 5,
      content: '{bold}Password{/bold}',
      fg: '#0000af',
      tags: true,
    });

    const T_passLogin = blessed.textbox({
      parent: F_loginForm,
      border: {
        type: 'line',
      },
      width: '100%',
      height: 3,
      top: 6,
      name: 'password',
      input: true,
      inputOnFocus: true,
      censor: true,
    });

    const B_submitLogin = blessed.button({
      parent: F_loginMenu,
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
      top: 11,
      content: 'Login',
      align: 'center',
      valign: 'middle',
    });

    const B_closeLogin = blessed.button({
      parent: F_loginMenu,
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
      top: 13,
      content: 'Back',
      align: 'center',
      valign: 'middle',
    });

    T_emailLogin.key(['up'], () => {
      T_emailLogin.cancel();
      B_closeLogin.focus();
    });
    T_emailLogin.key(['enter', 'down', 'tab'], () => {
      T_emailLogin.submit();
      T_passLogin.focus();
    });
    T_passLogin.key(['up'], () => {
      T_passLogin.cancel();
      T_emailLogin.focus();
    });
    T_passLogin.key(['enter', 'down', 'tab'], () => {
      T_passLogin.submit();
      B_submitLogin.focus();
    });

    B_submitLogin.key('enter', () => void handleLoginRequest());

    const handleLoginRequest = async () => {
      F_loginForm.submit();
      const loginCredentials: LoginForm = F_loginForm.submission;
      const mail = loginCredentials.email;
      const pass = loginCredentials.password;
      let NO_FAILURE: boolean = true;
      // Reset the Labels, and then report Feedback
      L_loginLabel_email.setContent('{bold}Email{/bold}');
      L_loginLabel_pass.setContent('{bold}Password{/bold}');
      if (mail.length === 0) {
        L_loginLabel_email.setContent('{bold}Email{/bold} {red-fg}- Please enter a valid email address!{/red-fg}');
        NO_FAILURE = false;
      }
      if (pass.length === 0) {
        L_loginLabel_pass.setContent('{bold}Password{/bold} {red-fg}- Please enter a valid password!{/red-fg}');
        NO_FAILURE = false;
      }
      if (NO_FAILURE) {
        const resp = await this.connection.login(mail, pass);
        if (resp.status === 'success') {
          // Continue to Main Screen
          this.destroy();
          uiManager.screen = new MainScreen(this.connection, this.parent, this.manager);
        } else {
          L_loginLabel_email.setContent('{bold}Email{/bold} {red-fg}- Invalid email or password!{/red-fg}');
          L_loginLabel_pass.setContent('{bold}Password{/bold} {red-fg}- Invalid email or password!{/red-fg}');
        }
      }
      this.parent.render();
    };

    B_closeLogin.key('enter', () => goBackFromLogin());

    const goToLogin = () => {
      F_startButtons.hide();
      F_loginMenu.show();
      T_emailLogin.focus();
      this.parent.render();
    };

    const goBackFromLogin = () => {
      // Reset the Labels, and the Content of the Form
      L_loginLabel_email.setContent('{bold}Email{/bold}');
      L_loginLabel_pass.setContent('{bold}Password{/bold}');
      F_loginForm.reset();
      // Switch back to the Start Buttons
      F_loginMenu.hide();
      F_startButtons.show();
      B_loginStart.focus();
      this.parent.render();
    };

    /**
     * SIGNUP MENU
     *  - Email
     *  - Username
     *  - Password
     *  - Password Confirmation
     *  - Signup
     *  - Back
     */

    const F_signupMenu = blessed.box({
      parent: this.screen,
      width: '30%',
      height: 22,
      left: 'center',
      top: '25%',
      hidden: true,
    });

    type SignupForm = { email: string; username: string; password: string; password_confirmation: string };
    const F_signupForm: blessed.Widgets.FormElement<SignupForm> = blessed.form({
      parent: F_signupMenu,
      width: '100%',
      height: '100%',
    });

    const L_signupLabel_email = blessed.text({
      parent: F_signupMenu,
      top: 0,
      content: '{bold}Email{/bold}',
      fg: '#00af00',
      tags: true,
    });

    const T_emailSignup = blessed.textbox({
      parent: F_signupForm,
      border: {
        type: 'line',
      },
      width: '100%',
      height: 3,
      top: 1,
      name: 'email',
      input: true,
      inputOnFocus: true,
    });

    const L_signupLabel_username = blessed.text({
      parent: F_signupMenu,
      top: 5,
      content: '{bold}Username{/bold}',
      fg: '#00af00',
      tags: true,
    });

    const T_usernameSignup = blessed.textbox({
      parent: F_signupForm,
      border: {
        type: 'line',
      },
      width: '100%',
      height: 3,
      top: 6,
      name: 'username',
      input: true,
      inputOnFocus: true,
    });

    const L_signupLabel_pass = blessed.text({
      parent: F_signupMenu,
      top: 10,
      content: '{bold}Password{/bold}',
      fg: '#00af00',
      tags: true,
    });

    const T_passSignup = blessed.textbox({
      parent: F_signupForm,
      border: {
        type: 'line',
      },
      width: '100%',
      height: 3,
      top: 11,
      name: 'password',
      input: true,
      inputOnFocus: true,
      censor: true,
    });

    const L_signupLabel_passconf = blessed.text({
      parent: F_signupMenu,
      top: 15,
      content: '{bold}Confirm Password{/bold}',
      fg: '#00af00',
      tags: true,
    });

    const T_passconfSignup = blessed.textbox({
      parent: F_signupForm,
      border: {
        type: 'line',
      },
      width: '100%',
      height: 3,
      top: 16,
      name: 'password_confirmation',
      input: true,
      inputOnFocus: true,
      censor: true,
    });

    const B_submitSignup = blessed.button({
      parent: F_signupMenu,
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
      top: 20,
      content: 'Signup',
      align: 'center',
      valign: 'middle',
    });

    const B_closeSignup = blessed.button({
      parent: F_signupMenu,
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
      top: 22,
      content: 'Back',
      align: 'center',
      valign: 'middle',
    });

    T_emailSignup.key(['up'], () => {
      T_emailSignup.cancel();
      B_closeSignup.focus();
    });
    T_emailSignup.key(['enter', 'down', 'tab'], () => {
      T_emailSignup.submit();
      T_usernameSignup.focus();
    });
    T_usernameSignup.key(['up'], () => {
      T_usernameSignup.cancel();
      T_emailSignup.focus();
    });
    T_usernameSignup.key(['enter', 'down', 'tab'], () => {
      T_usernameSignup.submit();
      T_passSignup.focus();
    });
    T_passSignup.key(['up'], () => {
      T_passSignup.cancel();
      T_usernameSignup.focus();
    });
    T_passSignup.key(['enter', 'down', 'tab'], () => {
      T_passSignup.submit();
      T_passconfSignup.focus();
    });
    T_passconfSignup.key(['up'], () => {
      T_passconfSignup.cancel();
      T_passSignup.focus();
    });
    T_passconfSignup.key(['enter', 'down', 'tab'], () => {
      T_passconfSignup.submit();
      B_submitSignup.focus();
    });

    B_submitSignup.key('enter', () => void handleSignupRequest());

    const handleSignupRequest = async () => {
      F_signupForm.submit();
      const signupCredentials: SignupForm = F_signupForm.submission;
      const mail = signupCredentials.email;
      const username = signupCredentials.username;
      const pass = signupCredentials.password;
      let NO_FAILURE = true;
      // Reset the Labels, then return the Feedback
      L_signupLabel_email.setContent('{bold}Email{/bold}');
      L_signupLabel_username.setContent('{bold}Username{/bold}');
      L_signupLabel_pass.setContent('{bold}Password{/bold}');
      L_signupLabel_passconf.setContent('{bold}Confirm Password{/bold}');
      // Check for all error-cases, and if anything is wrong, NO_FAILURE is FALSE
      if (mail.replaceAll(/(\s)/g, '').length === 0) {
        L_signupLabel_email.setContent('{bold}Email{/bold} {red-fg}- Please enter a valid email address!{/red-fg}');
        NO_FAILURE = false;
      }
      if (username.replaceAll(/(\s)/g, '').length === 0) {
        L_signupLabel_username.setContent('{bold}Username{/bold} {red-fg}- Please enter a valid username!{/red-fg}');
        NO_FAILURE = false;
      }
      if (pass.replaceAll(/(\s)/g, '').length === 0) {
        L_signupLabel_pass.setContent('{bold}Password{/bold} {red-fg}- Please enter a valid password!{/red-fg}');
        NO_FAILURE = false;
      }
      if (pass !== signupCredentials.password_confirmation) {
        L_signupLabel_passconf.setContent(
          '{bold}Confirm Password{/bold} {red-fg}- Entered passwords do not match!{/red-fg}',
        );
        NO_FAILURE = false;
      }
      if (NO_FAILURE) {
        const resp = await this.connection.signUp(mail, username, pass);
        if (resp.status === 'success') {
          // Continue to Main Screen
          this.destroy();
          uiManager.screen = new MainScreen(this.connection, this.parent, this.manager);
        } else if (resp.status === 'failed' && resp.pretty_error === 'Email already registered') {
          L_signupLabel_email.setContent(
            '{bold}Email{/bold} {red-fg}- This email address is already registered!{/red-fg}',
          );
        } else {
          L_signupLabel_email.setContent('{bold}Email{/bold} {red-fg}- Signup failed unexpectedly!{/red-fg}');
          L_signupLabel_username.setContent('{bold}Username{/bold} {red-fg}- Signup failed unexpectedly!{/red-fg}');
          L_signupLabel_pass.setContent('{bold}Password{/bold} {red-fg}- Signup failed unexpectedly!{/red-fg}');
          L_signupLabel_passconf.setContent(
            '{bold}Confirm Password{/bold} {red-fg}- Signup failed unexpectedly!{/red-fg}',
          );
        }
      }
      this.parent.render();
    };

    B_closeSignup.key('enter', () => goBackFromSignup());

    const goToSignup = () => {
      F_startButtons.hide();
      F_signupMenu.show();
      T_emailSignup.focus();
      this.parent.render();
    };

    const goBackFromSignup = () => {
      // Reset the Labels, and the Content of the Form
      L_signupLabel_email.setContent('{bold}Email{/bold}');
      L_signupLabel_username.setContent('{bold}Username{/bold}');
      L_signupLabel_pass.setContent('{bold}Password{/bold}');
      L_signupLabel_passconf.setContent('{bold}Confirm Password{/bold}');
      F_signupForm.reset();
      // Switch back to the Start Buttons
      F_signupMenu.hide();
      F_startButtons.show();
      B_signupStart.focus();
      this.parent.render();
    };

    // Focus the Login Button and return the Start Screen
    B_loginStart.focus();
    this.parent.render();
  }
}

/**
 * When Logging out, the UI should return to the startScreen
 * Called with each execution of logout or deleteuser
 */
// export function returnFromMainToStart() {
//   restoreMainScreen();
//   mainScreen.hide();
//   startScreen.show();
//   B_loginStart.focus();
//   rootScreen.render();
// }
