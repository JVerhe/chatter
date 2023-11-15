import { User } from './user.mjs';
import { Message } from './message.mjs';
import { Channel } from './channel.mjs';

export interface DatabaseInterface {
  get users(): User[];

  get messages(): Message[];

  get channels(): Channel[];

  /**
   * Loads the whole Database from the given formatted JSON-files. It returns TRUE if succeeded.
   * The folder should contain 'users.json', 'messages.json' and 'channels.json' files
   * @param path The folder with the corresponding USER, CHANNEL and MESSAGE files
   * @returns TRUE if the Database succesfully loaded, else FALSE
   */
  loadDB(path: string): Promise<boolean>;

  /**
   * Loads the USERS from the given formatted JSON-files into the Database. It returns TRUE if succeeded.
   * @param file The file path for the JSON-formatted USER-data
   * @returns TRUE if the Database succesfully loaded, else FALSE
   */
  loadUsers(file: string): Promise<boolean>;
  /**
   * Loads the MESSAGES from the given formatted JSON-files into the Database. It returns TRUE if succeeded.
   * @param file The file path for the JSON-formatted MESSAGE-data
   * @returns TRUE if the Database succesfully loaded, else FALSE
   */
  loadMessages(file: string): Promise<boolean>;

  /**
   * Loads the CHANNELS from the given formatted JSON-files into the Database. It returns TRUE if succeeded.
   * @param file The file path for the JSON-formatted CHANNEL-data
   * @returns TRUE if the Database succesfully loaded, else FALSE
   */
  loadChannels(file: string): Promise<boolean>;

  /**
   * Saves the whole Database in the corresponding files in JSON-formatting
   * @param userFile The file path for the USER-data
   * @param messageFile The file path for the MESSAGE-data
   * @param channelFile The file path for the CHANNEL-data
   */
  saveDB(userFile: string, messageFile: string, channelFile: string): void;

  /**
   * Saves the USER-data into the file using JSON
   * @param file The file path for the USER-data
   */
  saveUsers(file: string): void;

  /**
   * Saves the MESSAGE-data in the file using JSON
   * @param file The file path for the MESSAGE-data
   */
  saveMessages(file: string): void;

  /**
   * Saves the CHANNEL-data in the file using JSON
   * @param file The file path for the CHANNEL-data
   */
  saveChannels(file: string): void;

  /**
   * Adds a new User to the Database with certrain fields. The email [KEY] should be unique.
   * @param username The username of the User
   * @param email The email of the User [KEY]
   * @param hashedPass The hashed Password of the User
   * @param expirationTime The amount of DAYS before the User should be deleted
   * @returns TRUE if the User was succesfully created, else FALSE
   */
  addUser(username: string, email: string, hashedPass: string, expirationTime: number): Promise<boolean>;

  /**
   * Removes a User from the Database, and all traces of the User
   * @param email The email of the User [KEY]
   * @returns TRUE if the User got deleted succesfully, else FALSE
   */
  removeUser(email: string): Promise<boolean>;

  /**
   * Checks if a certain User is in the Database
   * @param email The email of the User [KEY]
   * @returns TRUE is the User exists in the Database, else FALSE
   */
  userExists(email: string): boolean;

  /**
   * Returns the Hashed Password of a certain User
   * @param email The email of the User [KEY]
   * @returns The hashed Password if the User exists, else UNDEFINED
   */
  getHashedPass(email: string): string | undefined;

  /**
   * Returns a set of the Channel IDs where the User has access to.
   * @param email The email of the User [KEY]
   * @returns The Set of Channel IDs where the User has access to
   */
  getPermissions(email: string): Set<number>;

  /**
   * Returns the Termination Date of a User
   * @param email The email of the User [KEY]
   * @returns The Termination Date of a User, or UNDEFINED
   */
  getTerminationDate(email: string): Date | undefined;

  /**
   * Changes the Termination Date of a User. The User should exist
   * @param email The email of the User [KEY]
   * @param extra_days The amount of days until the next Termination Date
   * @returns TRUE if succesfully changed, else FALSE
   */
  setTerminationDate(email: string, extra_days: number): Promise<boolean>;

  /**
   * Creates a new Channel in the Database. The Channel does not contain any users or messages.
   * @param id The Channel ID [KEY]
   * @param displayname The Display-name of the Channel
   * @returns TRUE if succesfully created, else FALSE
   */
  addChannel(id: number, displayname: string): Promise<boolean>;

  /**
   * Removes a certain channel from the Database
   * @param id The Channel ID [KEY]
   * @returns TRUE if the Channel exists and got deleted, else FALSE
   */
  removeChannel(id: number): Promise<boolean>;

  /**
   * Checks if a certain channel ID exists in the Database
   * @param id The Channel ID [KEY]
   * @returns TRUE if the Channel exists, else FALSE
   */
  channelExists(id: number): boolean;

  /**
   * Grants a certain User access to a Channel. The email and the ID should exist
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE if the User was succesfully granted access to the Channel, else FALSE
   */
  addUserToChannel(email: string, id: number): Promise<boolean>;

  /**
   * Revokes access from a certain User to a Channel.
   * The email and the ID should exist, and the User should have access to the Channel
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE is the access was succesfully revoked from the User, else FALSE
   */
  removeUserFromChannel(email: string, id: number): Promise<boolean>;

  /**
   * Changes the Display name of a certain Channel. The Channel should exist
   * @param id The Channel ID [KEY]
   * @param name The new channel display-name
   * @returns TRUE if succesfully changed, else FALSE
   */
  changeChannelDisplay(id: number, name: string): Promise<boolean>;

  /**
   * Removes all Channels without any Users in the Database
   * @returns The set of Channel IDs of all the removed Channels
   */
  removeEmptyChannels(): Promise<Set<number>>;

  /**
   * Stores a Message in the Database
   * The ID should be Unique, the sender and channel should exist
   * @param id The ID of the Message [KEY]
   * @param senderID The ID of the User who sent the message [KEY]
   * @param channelID The ID of the channel wherein the message was sent [KEY]
   * @param content The content of the message
   * @returns TRUE if succesfully created, else FALSE
   */
  sendMessage(id: number, senderID: string, channelID: number, content: string): Promise<boolean>;

  /**
   * Stores a File in the Database
   * The ID should be Unique, the sender and channel should exist
   * @param id The ID of the Message [KEY]
   * @param senderID The ID of the User who sent the message [KEY]
   * @param channelID The ID of the channel wherein the message was sent [KEY]
   * @param content The path or file-name of the file that was sent
   * @param freqtable The frequency table used for the Huffman encoding
   * @returns TRUE if succesfully created, else FALSE
   */
  sendFile(
    id: number,
    senderID: string,
    channelID: number,
    content: string,
    freqtable: Map<string, number>,
  ): Promise<boolean>;

  /**
   * Deletes all Users whose Termination Date has passed.
   */
  removeExpiredUsers(): Promise<boolean>;
}
