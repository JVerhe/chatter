//author: Tom Schraepen, Robbe Titeca

import { User } from './user.mjs';
import { FileMessage, Message, TextMessage } from './message.mjs';
import { Channel } from './channel.mjs';
import type { Snowflake } from '../protocol/common.mjs';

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
   * Returns a Set of all Channel-SNOWFLAKEs
   */
  getAllChannels(): Promise<Set<Snowflake>>;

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
  addUser(username: string, email: string, hashedPass: string, expirationTime: number): Promise<Snowflake | undefined>;

  /**
   * Removes a User from the Database, and all traces of the User
   * This will remove the User from all Channels and all Messages
   * If this creates an empty Channels, it will remove it !
   * @param email The email of the User [KEY]
   * @returns TRUE if the User got deleted succesfully, else FALSE
   */
  removeUser(user_id: Snowflake): Promise<boolean>;

  /**
   * Checks if a certain User is in the Database
   * @param email The email of the User [KEY]
   * @returns TRUE is the User exists in the Database, else FALSE
   */
  userExists(user_id: Snowflake): Promise<boolean>;

  /**
   * Returns a copy of the User-object with the given email, or UNDEFINED
   * @param email The email of the User [KEY]
   * @returns The User-object, or UNDEFINED if the email is not used
   */
  getUser(user_id: Snowflake): Promise<User | undefined>;

  /**
   * Returns the Snowflake-ID of the User with a matching Email, or 0n
   * @param email The email of the User [KEY]
   * @returns The Snowflake ID with matching email, or 0n if the User does not exist
   */
  getUserByEmail(email: string): Promise<Snowflake>;

  /**
   * Returns the Username of a User, or UNDEFINED, or Deleted User
   * @param email The email of the User [KEY]
   * @returns The username of the User, or  Deleted User or UNDEFINED if the User does not exist
   */
  getUsername(user_id: Snowflake): Promise<string | undefined>;

  /**
   * Returns the Hashed Password of a certain User
   * @param email The email of the User [KEY]
   * @returns The hashed Password if the User exists, else UNDEFINED
   */
  getHashedPass(user_id: Snowflake): Promise<string | undefined>;

  /**
   * Returns a set of the Channel IDs where the User has access to.
   * @param email The email of the User [KEY]
   * @returns The Set of Channel IDs where the User has access to, or UNDEFINED is User does not exist
   */
  getPermissions(user_id: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Checks if the User has permission to be in the Channel
   * The User and Channel should exist.
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE is the User has permission to the Channel, else FALSE (User non-existant, Channel non-existant or Insufficient permission)
   */
  hasPermission(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;

  /**
   * Checks whether the user is a moderator in the channel
   * @param user_id
   * @param channel_id
   */
  isModerator(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;
  /**
   * Returns the Last Seen Date of a User
   * @param email The email of the User [KEY]
   * @returns The Last Seen Date of a User, or UNDEFINED
   */
  getLastSeenDate(user_id: Snowflake): Promise<Date | undefined>;

  /**
   * Changes or updates the Last Seen Date of a User
   * @param email The email of the User [KEY]
   * @param date [OPTIONAL] The new Date, or Now by DEFAULT
   * @returns TRUE if succesfully changed, else FALSE
   */
  updateLastSeenDate(user_id: Snowflake, date?: Date): Promise<boolean>;

  /**
   * Returns the Termination Date of a User
   * @param email The email of the User [KEY]
   * @returns The Termination Date of a User, or UNDEFINED
   */
  getTerminationDate(user_id: Snowflake): Promise<Date | undefined>;

  /**
   * Changes the Termination Date of a User. The User should exist
   * @param email The email of the User [KEY]
   * @param extra_days The amount of days until the next Termination Date from now
   * @returns TRUE if succesfully changed, else FALSE
   */
  setTerminationDate(user_id: Snowflake, extra_days: number): Promise<boolean>;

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
  addChannel(displayname: string): Promise<Snowflake>;

  /**
   * Removes a certain channel from the Database
   * @param id The Channel ID [KEY]
   * @returns TRUE if the Channel exists and got deleted, else FALSE
   */
  removeChannel(id: Snowflake): Promise<boolean>;

  /**
   * Checks if a certain channel ID exists in the Database
   * @param id The Channel ID [KEY]
   * @returns TRUE if the Channel exists, else FALSE
   */
  channelExists(id: Snowflake): Promise<boolean>;

  /**
   * Returns a copy of the Channel-object with the given ID, or UNDEFINED
   * @param id The Channel ID [KEY]
   * @returns The Channel-object, or UNDEFINED if the ID is not used
   */
  getChannel(id: Snowflake): Promise<Channel | undefined>;

  /**
   * Returns the display-name of the given Channel
   * @param id The Channel ID [KEY]
   * @returns The display-name, or UNDEFINED is the Channel does not exist
   */
  getChannelDisplay(id: Snowflake): Promise<string | undefined>;

  /**
   * Returns the amount of Users in the given Channel
   * @param id  The Channel ID [KEY]
   * @returns The amount of Users in the Channel
   */
  getChannelUserCount(id: Snowflake): Promise<number | undefined>;

  /**
   * Returns the amount of Messages in the given Channel
   * @param id The Channel ID [KEY]
   * @returns The amount of Messages in the Channem
   */
  getChannelMessageCount(id: Snowflake): Promise<number | undefined>;

  /**
   * Returns the moderators of the given Channel
   * @param id The Channel ID
   * @returns The Set of moderators, or UNDEFINED if the Channel does not exists
   */
  getChannelModerators(id: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Returns the moderators of the given Channel
   * @param id The ChannelID
   * @returns The Set of banned users of the given channel, or UNDEFINED if the channel does not exists
   */
  getChannelBannedUsers(id: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Grants a certain User access to a Channel. The email and the ID should exist
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE if the User was succesfully granted access to the Channel, else FALSE
   */
  addUserToChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;

  /**
   * Makes a certain user a moderator of the channel. The email and the ID should exist.
   * The email should be a user of the channel
   * @param email The email of the user that should become moderator
   * @param id The Channel ID [KEY]
   * @returns TRUE if the User was succesfully promoted to moderator, else false
   */
  addModeratorToChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;
  /**
   * Adds a user to the set of users banned from the channel
   * @param email The email of the user that should become banned from the channel
   * @param id The Channel ID
   * @returns TRUE if the User was succesfully added to the banned users
   */
  addBannedUserToChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;

  /**
   * Revokes access from a certain User to a Channel.
   * The email and the ID should exist, and the User should have access to the Channel
   * This can change the Active Channel of the User!
   * If this creates an empty Channels, it will remove it !
   * @param email The email of the User [KEY]
   * @param id The Channel ID [KEY]
   * @returns TRUE is the access was succesfully revoked from the User, else FALSE
   */
  removeUserFromChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;
  /**
   * Removes the user with the given email from the set of moderators
   * The email and channel_id should exist and the user should be a moderator
   * @param email
   * @param channel_id
   * @returns TRUE if the user was successfully removed from moderators, else False
   */
  removeModeratorFromChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;
  /**
   *
   * @param email removes the user with the given email from the set of banned users
   * @param channel_id
   * @returns TRUE if the user was succesfully removed, else FALSE
   */
  removeBannedUserFromChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;
  /**
   * Removes the messages of the given user in the given channel
   * @param email the user whose messages will be removed
   * @param channel_id the channel in whitch the messages will be removed
   * @returns TRUE if succesfully removed messages,else False
   */
  removeMessagesOfUserInChannel(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;

  /**
   * Changes the Display name of a certain Channel. The Channel should exist
   * @param id The Channel ID [KEY]
   * @param name The new channel display-name
   * @returns TRUE if succesfully changed, else FALSE
   */
  changeChannelDisplay(id: Snowflake, name: string): Promise<boolean>;

  /**
   * Returns a set of all the emails of Users who have access to this Channel
   * @param id The Channel ID [KEY]
   * @returns The set of privileged Users, or UNDEFINED if the Channel does not exist
   */
  getChannelParticipants(id: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Returns a set of all the IDs of the Users who have issued a joinRequest to this Channel
   * @param id The Channel ID [KEY]
   * @returns The set of joinRequests, or UNDEFINED if the Channel does not exist
   */
  getChannelJoinRequests(id: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Returns the (last k) messages sent in the selected Channel
   * If k is bigger than the amount of messages, a shorter array shall be returned!
   * @param id The Channel ID [KEY]
   * @param k [OPTIONAL] The K most recent messages, or ALL if not set
   * @returns An array of Messages sent in this Channel, with [0] the most recent, until [k-1] (if set), or UNDEFINED if Channel does not exist
   */
  getChannelMessages(id: Snowflake, k?: number): Promise<Message[] | undefined>;

  /**
   * Removes all Channels without any Users in the Database
   * @returns The set of Channel IDs of all the removed Channels
   */
  removeEmptyChannels(): Promise<Set<Snowflake>>;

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
  sendTextMessage(senderID: Snowflake, channelID: Snowflake, text: string): Promise<Snowflake | undefined>;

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
    senderID: Snowflake,
    channelID: Snowflake,
    content: Uint8Array,
    arrayLength: number,
    freqtable: [string, number][],
    fileName: string,
    path?: string,
  ): Promise<Snowflake | undefined>;

  /**
   * Returns a copy of the Message-object with the given ID, or UNDEFINED
   * @param id The ID of the Message [KEY]
   * @returns The Message-object, or UNDEFINED if the ID is not used
   */
  getMessage(id: Snowflake): Promise<Message | undefined>;

  /**
   * Returns the k nearest message(s) that were sent the closest to the given timestamp, in a given channel
   * @param date The Timestamp
   * @param k The amount of messages
   * @param channel Only return messages sent in this Channel [KEY]
   * @returns A Message-array with length K (or shorter) if a valid Message was found, or an empty array otherwise
   */
  messageLookup(
    channel_id: Snowflake,
    amount: number,
    search_type?: 'before' | 'after' | 'around',
    search_id?: Snowflake,
  ): Promise<Message[]>;

  /**
   * Returns the Encoded File-content en the Frequency Table used in the Huffman Encoding
   * @param messageID The Message ID of the File Message
   * @returns An Array with the int8-encoded-content, the bit-array-length, the used frequency-table and the file name, or UNDEFINED is messageID is not a File Message
   */
  getFileFromDatabase(messageID: Snowflake): Promise<[Uint8Array, number, [string, number][], string] | undefined>;

  /**
   * Removes the Join Request from both the user and the channel object
   * @param channelID The ID of the Channel
   * @param email The email of the user
   * @returns A boolean value indicating whether or not the removal has succeeded.
   */
  removeBothJoinRequests(channelID: Snowflake, user_id: Snowflake): Promise<boolean>;

  hasJoinRequest(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;
  addUserToJoinRequests(user_id: Snowflake, channel_id: Snowflake): Promise<boolean>;

  setNotification(user_id: Snowflake, notificationStatus: boolean): Promise<boolean>;
}
