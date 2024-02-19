//author: Tom Schraepen, Robbe Titeca

import { User } from './user.mjs';
import { FileMessage, Message, TextMessage } from './message.mjs';
import { Channel } from './channel.mjs';
import { boolean } from 'zod';

export interface DatabaseInterface {
  /**
   * Returns a copy of all USER-objects
   */
  getUsersArray(): Promise<User[]>;

  /**
   * Returns a copy of all MESSAGE-objects
   */
  getMessagesArray(): Promise<Message[]>;

  /**
   * Returns a copy of all TEXT-MESSAGE-objects
   */
  getTextMessagesArray(): Promise<TextMessage[]>;

  /**
   * Returns a copy of all FILE-MESSAGE-objects
   */
  getFileMessagesArray(): Promise<FileMessage[]>;

  /**
   * Returns a copy of all CHANNEL-objects
   */
  getChannelsArray(): Promise<Channel[]>;

  /**
   * Returns the amount of USER-objects
   */
  getUsersCount(): Promise<number>;

  /**
   * Returns the amount of MESSAGE-objects
   */
  getMessagesCount(): Promise<number>;

  /**
   * Returns the amount of TEXT-MESSAGE-objects
   */
  getTextMessagesCount(): Promise<number>;

  /**
   * Returns the amount of FILE-MESSAGES-objects
   */
  getFileMessagesCount(): Promise<number>;

  /**
   * Returns the amount of CHANNEL-objects
   */
  getChannelsCount(): Promise<number>;

  /**
   * This function TICK allows the Database to update its current data
   * It calls removeExpiredUsers() and removeEmptyChannels()
   * Call these functions explicitly if you want to receive the deleted emails and IDs
   */
  tick(): Promise<void>;

  //  ██       ██████   █████  ██████
  //  ██      ██    ██ ██   ██ ██   ██
  //  ██      ██    ██ ███████ ██   ██
  //  ██      ██    ██ ██   ██ ██   ██
  //  ███████  ██████  ██   ██ ██████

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

  //  ███████  █████  ██    ██ ███████
  //  ██      ██   ██ ██    ██ ██
  //  ███████ ███████ ██    ██ █████
  //       ██ ██   ██  ██  ██  ██
  //  ███████ ██   ██   ████   ███████

  /**
   * Saves the whole Database in the corresponding files in JSON-formatting
   * @param path The folder with the corresponding USER, CHANNEL and MESSAGE files
   */
  saveDB(path: string): Promise<void>;

  /**
   * Saves the USER-data into the file using JSON
   * @param file The file path for the USER-data
   */
  saveUsers(file: string): Promise<void>;

  /**
   * Saves the MESSAGE-data in the file using JSON
   * @param file The file path for the MESSAGE-data
   */
  saveMessages(file: string): Promise<void>;

  /**
   * Saves the CHANNEL-data in the file using JSON
   * @param file The file path for the CHANNEL-data
   */
  saveChannels(file: string): Promise<void>;

  //  ██    ██ ███████ ███████ ██████
  //  ██    ██ ██      ██      ██   ██
  //  ██    ██ ███████ █████   ██████
  //  ██    ██      ██ ██      ██   ██
  //   ██████  ███████ ███████ ██   ██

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
   * This will remove the User from all Channels and all Messages
   * If this creates an empty Channels, it will remove it !
   * @param email The email of the User [KEY]
   * @returns TRUE if the User got deleted succesfully, else FALSE
   */
  removeUser(email: string): Promise<boolean>;

  /**
   * Checks if a certain User is in the Database
   * @param email The email of the User [KEY]
   * @returns TRUE is the User exists in the Database, else FALSE
   */
  userExists(email: string): Promise<boolean>;

  /**
   * Returns a copy of the User-object with the given email, or UNDEFINED
   * @param email The email of the User [KEY]
   * @returns The User-object, or UNDEFINED if the email is not used
   */
  getUser(email: string): Promise<User | undefined>;

  /**
   * Returns the Username of a User, or UNDEFINED, or Deleted User
   * @param email The email of the User [KEY]
   * @returns The username of the User, or  Deleted User or UNDEFINED if the User does not exist
   */
  getUsername(email: string): Promise<string | undefined>;

  /**
   * Returns the Hashed Password of a certain User
   * @param email The email of the User [KEY]
   * @returns The hashed Password if the User exists, else UNDEFINED
   */
  getHashedPass(email: string): Promise<string | undefined>;

  /**
   * Returns a set of the Channel IDs where the User has access to.
   * @param email The email of the User [KEY]
   * @returns The Set of Channel IDs where the User has access to, or UNDEFINED is User does not exist
   */
  getPermissions(email: string): Promise<Set<number> | undefined>;

  /**
   * Checks if the User has permission to be in the Channel
   * The User and Channel should exist.
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE is the User has permission to the Channel, else FALSE (User non-existant, Channel non-existant or Insufficient permission)
   */
  hasPermission(email: string, id: number): Promise<boolean>;

  /**
   * Returns the Last Seen Date of a User
   * @param email The email of the User [KEY]
   * @returns The Last Seen Date of a User, or UNDEFINED
   */
  getLastSeenDate(email: string): Promise<Date | undefined>;

  /**
   * Changes or updates the Last Seen Date of a User
   * @param email The email of the User [KEY]
   * @param date [OPTIONAL] The new Date, or Now by DEFAULT
   * @returns TRUE if succesfully changed, else FALSE
   */
  updateLastSeenDate(email: string, date?: Date): Promise<boolean>;

  /**
   * Returns the Termination Date of a User
   * @param email The email of the User [KEY]
   * @returns The Termination Date of a User, or UNDEFINED
   */
  getTerminationDate(email: string): Promise<Date | undefined>;

  /**
   * Changes the Termination Date of a User. The User should exist
   * @param email The email of the User [KEY]
   * @param extra_days The amount of days until the next Termination Date from now
   * @returns TRUE if succesfully changed, else FALSE
   */
  setTerminationDate(email: string, extra_days: number): Promise<boolean>;

  /**
   * Requests the User's active channel. It returns a number, or NULL, or UNDEFINED
   * @param email The email of the User [KEY]
   * @returns The active Channel is the User exists, UNDEFINED if the User does not exist, or NULL if the User does not have an active Channel
   */
  getActiveChannel(email: string): Promise<number | null | undefined>;

  /**
   * It changes the User's active channel.
   * The User and new active Channel should exist.
   * The new channel should be in the Users ChannelIDs (= Permissions).
   * @param email The email of the User [KEY]
   * @param channel The new active Channel, or NULL if the User does not have an active Channel
   * @returns TRUE if succesfully changed, else FALSE (User non-existant, Channel non-existant or Insufficient permission)
   */
  setActiveChannel(email: string, channel: number | null): Promise<boolean>;

  /**
   * Deletes all Users whose Termination Date has passed.
   * @returns The set of all the emails [KEY] of all the deleted Users
   */
  verifyUsers(): Promise<Set<string>>;

  //   ██████ ██   ██  █████  ███    ██ ███    ██ ███████ ██
  //  ██      ██   ██ ██   ██ ████   ██ ████   ██ ██      ██
  //  ██      ███████ ███████ ██ ██  ██ ██ ██  ██ █████   ██
  //  ██      ██   ██ ██   ██ ██  ██ ██ ██  ██ ██ ██      ██
  //   ██████ ██   ██ ██   ██ ██   ████ ██   ████ ███████ ███████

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
  channelExists(id: number): Promise<boolean>;

  /**
   * Returns a copy of the Channel-object with the given ID, or UNDEFINED
   * @param id The Channel ID [KEY]
   * @returns The Channel-object, or UNDEFINED if the ID is not used
   */
  getChannel(id: number): Promise<Channel | undefined>;

  /**
   * Returns the display-name of the given Channel
   * @param id The Channel ID [KEY]
   * @returns The display-name, or UNDEFINED is the Channel does not exist
   */
  getChannelDisplay(id: number): Promise<string | undefined>;

  /**
   * Returns the moderators of the given Channel
   * @param id The Channel ID
   * @returns The Set of moderators, or UNDEFINED if the Channel does not exists
   */
  getChannelModerators(id: number): Promise<Set<string> | undefined>;
  /**
   * Returns the moderators of the given Channel
   * @param id The ChannelID
   * @returns The Set of banned users of the given channel, or UNDEFINED if the channel does not exists
   */
  getChannelBannedUsers(id: number): Promise<Set<string> | undefined>;

  /**
   * Grants a certain User access to a Channel. The email and the ID should exist
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE if the User was succesfully granted access to the Channel, else FALSE
   */
  addUserToChannel(email: string, id: number): Promise<boolean>;

  /**
   * Makes a certain user a moderator of the channel. The email and the ID should exist.
   * The email should be a user of the channel
   * @param email The email of the user that should become moderator
   * @param id The Channel ID [KEY]
   * @returns TRUE if the User was succesfully promoted to moderator, else false
   */
  addModeratorToChannel(email: string, id: number): Promise<boolean>;
  /**
   * Adds a user to the set of users banned from the channel
   * @param email The email of the user that should become banned from the channel
   * @param id The Channel ID
   * @returns TRUE if the User was succesfully added to the banned users
   */
  addBannedUserToChannel(email: string, id: number): Promise<boolean>;

  /**
   * Revokes access from a certain User to a Channel.
   * The email and the ID should exist, and the User should have access to the Channel
   * This can change the Active Channel of the User!
   * If this creates an empty Channels, it will remove it !
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE is the access was succesfully revoked from the User, else FALSE
   */
  removeUserFromChannel(email: string, id: number): Promise<boolean>;
  /**
   * Removes the user with the given email from the set of moderators
   * The email and channel_id should exist and the user should be a moderator
   * @param email
   * @param channel_id
   * @returns TRUE if the user was successfully removed from moderators, else False
   */
  removeModeratorFromChannel(email: string, channel_id: number): Promise<boolean>;
  /**
   *
   * @param email removes the user with the given email from the set of banned users
   * @param channel_id
   * @returns TRUE if the user was succesfully removed, else FALSE
   */
  removeBannedUserFromChannel(email: string, channel_id: number): Promise<boolean>;
  /**
   * Removes the messages of the given user in the given channel
   * @param email the user whose messages will be removed
   * @param channel_id the channel in whitch the messages will be removed
   * @returns TRUE if succesfully removed messages,else False
   */
  removeMessagesOfUserInChannel(email: string, channel_id: number): Promise<boolean>;

  /**
   * Changes the Display name of a certain Channel. The Channel should exist
   * @param id The Channel ID [KEY]
   * @param name The new channel display-name
   * @returns TRUE if succesfully changed, else FALSE
   */
  changeChannelDisplay(id: number, name: string): Promise<boolean>;

  /**
   * Returns a set of all the emails of Users who have access to this Channel
   * @param id The Channel ID [KEY]
   * @returns The set of privileged Users, or UNDEFINED if the Channel does not exist
   */
  getChannelParticipants(id: number): Promise<Set<string> | undefined>;

  /**
   * Returns the (last k) messages sent in the selected Channel
   * If k is bigger than the amount of messages, a shorter array shall be returned!
   * @param id The Channel ID [KEY]
   * @param k [OPTIONAL] The K most recent messages, or ALL if not set
   * @returns An array of Messages sent in this Channel, with [0] the most recent, until [k-1] (if set), or UNDEFINED if Channel does not exist
   */
  getChannelMessages(id: number, k?: number): Promise<Message[] | undefined>;

  /**
   * Removes all Channels without any Users in the Database
   * @returns The set of Channel IDs of all the removed Channels
   */
  removeEmptyChannels(): Promise<Set<number>>;

  //  ███    ███ ███████ ███████ ███████  █████   ██████  ███████
  //  ████  ████ ██      ██      ██      ██   ██ ██       ██
  //  ██ ████ ██ █████   ███████ ███████ ███████ ██   ███ █████
  //  ██  ██  ██ ██           ██      ██ ██   ██ ██    ██ ██
  //  ██      ██ ███████ ███████ ███████ ██   ██  ██████  ███████

  /**
   * Stores a Message in the Database
   * The sender and channel should exist. The returned ID shall be unique
   * @param senderID The ID of the User who sent the message [KEY]
   * @param channelID The ID of the channel wherein the message was sent [KEY]
   * @param text The content of the message
   * @returns Returns the ID of the new message, or UNDEFINED if User or Channel did not exist
   */
  sendTextMessage(senderID: string, channelID: number, text: string): Promise<number | undefined>;

  /**
   * Stores a File in the Database
   * The sender and channel should exist. The returned ID shall be unique
   * @param senderID The ID of the User who sent the message [KEY]
   * @param channelID The ID of the channel wherein the message was sent [KEY]
   * @param content The content of the File in an Uint8Array
   * @param arrayLength The bit-length of the encrypted File, used for decoding
   * @param freqtable The frequency table used for the Huffman encoding
   * @param fileName The original name of the file, given by the User
   * @param path [OPTIONAL] The location where to save the file
   * @returns Returns the ID of the new message, or UNDEFINED if User or Channel did not exist
   */
  sendFileMessage(
    senderID: string,
    channelID: number,
    content: Uint8Array,
    arrayLength: number,
    freqtable: [string, number][],
    fileName: string,
    path?: string,
  ): Promise<number | undefined>;

  /**
   * Returns a copy of the Message-object with the given ID, or UNDEFINED
   * @param id The ID of the Message [KEY]
   * @returns The Message-object, or UNDEFINED if the ID is not used
   */
  getMessage(id: number): Promise<Message | undefined>;

  /**
   * Returns the k nearest message(s) that were sent the closest to the given timestamp, in a given channel
   * @param date The Timestamp
   * @param k The amount of messages
   * @param channel Only return messages sent in this Channel [KEY]
   * @returns A Message-array with length K (or shorter) if a valid Message was found, or an empty array otherwise
   */
  messageLookup(date: Date, k: number, channel: number): Promise<Message[]>;

  /**
   * Returns the Encoded File-content en the Frequency Table used in the Huffman Encoding
   * @param messageID The Message ID of the File Message
   * @returns An Array with the int8-encoded-content, the bit-array-length, the used frequency-table and the file name, or UNDEFINED is messageID is not a File Message
   */
  getFileFromDatabase(messageID: number): Promise<[Uint8Array, number, [string, number][], string] | undefined>;

  /**
   * Removes the Join Request from both the user and the channel object
   * @param channelID The ID of the Channel
   * @param email The email of the user
   * @returns A boolean value indicating whether or not the removal has succeeded.
   */
  removeBothJoinRequests(channelID: number, email: string): boolean;
}
