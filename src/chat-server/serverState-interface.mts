//author: Tom Schraepen, Robbe Titeca

import type { Snowflake } from '../protocol/common.mjs';

export interface ServerStateInterface {
  //
  //   ██████    ██████    ██      ██   ██      ██  ██████████
  // ██        ██      ██  ██      ██   ████    ██      ██
  // ██        ██      ██  ██      ██   ██  ██  ██      ██
  // ██        ██      ██  ██      ██   ██    ████      ██
  //   ██████    ██████      ██████     ██      ██      ██
  //

  /**
   * Returns a set of all Channel IDs OR undefined if the function fails
   */
  getAllChannels(): Promise<Set<Snowflake> | undefined>;

  /**
   * Returns the amount of USERS OR undefined if the function fails
   */
  getUsersCount(): Promise<number | undefined>;

  /**
   * Returns the amount of all MESSAGES OR undefined if the function fails
   */
  getMessagesCount(): Promise<number | undefined>;

  /**
   * Returns the amount of TEXT-MESSAGES OR undefined if the function fails
   */
  getTextMessagesCount(): Promise<number | undefined>;

  /**
   * Returns the amount of FILE-MESSAGES OR undefined if the function fails
   */
  getFileMessagesCount(): Promise<number | undefined>;

  /**
   * Returns the amount of CHANNELS OR undefined if the function fails
   */
  getChannelsCount(): Promise<number | undefined>;

  /**
   * This function TICK allows the Database to update its current data
   * This function removes the outdated users
   */
  tick(): Promise<void>;

  //  ██    ██ ███████ ███████ ██████
  //  ██    ██ ██      ██      ██   ██
  //  ██    ██ ███████ █████   ██████
  //  ██    ██      ██ ██      ██   ██
  //   ██████  ███████ ███████ ██   ██

  /**
   * Adds a new User to the Database with certrain fields. The email should be unique, but a SNOWFLAKE ID will be used as key.
   * @param username The username of the USER
   * @param email The email of the USER
   * @param hashedPass The hashed Password of the USER
   * @param expirationTime The amount of DAYS before the USER should be deleted
   * @returns The newly created USER ID, as a SNOWFLAKE ID OR undefined if the function fails
   */
  addUser(username: string, email: string, hashedPass: string, expirationTime: number): Promise<Snowflake | undefined>;

  /**
   * Removes a USER from the Database, all traces of the USER included
   * This will remove the User from all Channels and all Messages
   * If this creates an empty Channels, it will remove it !
   * @param userID The USER ID of the USER [KEY]
   * @param purge The option to keep the sent messages in the database, with sender name 'deleted-sender' (TRUE for deleting all)
   * @returns TRUE if the User got deleted succesfully, else FALSE
   */
  removeUser(userID: Snowflake, purge?: boolean): Promise<boolean>;

  /**
   * Checks if a certain USER is in the Database
   * @param userID The USER ID of the USER [KEY]
   * @returns TRUE is the USER exists in the Database, else FALSE OR undefined if the function fails
   */
  userExists(userID: Snowflake): Promise<boolean | undefined>;

  /**
   * Get the user ID, given the email of the user
   * @param email The email of the USER (unique)
   * @returns The USER ID of the user OR undefined if the function fails
   */
  getUserByEmail(email: string): Promise<Snowflake | undefined>;

  /**
   * Returns the Username of a USER, 'deleted-user' if the user doesn't exist anymore
   * @param userID The USER ID of the USER [KEY]
   * @returns The username of the USER, or 'deleted-user' OR undefined if the function fails
   */
  getUsername(userID: Snowflake): Promise<string | undefined>;

  /**
   * Returns the Hashed Password of a certain USER
   * @param userID The USER ID of the USER [KEY]
   * @returns The hashed Password if the USER exists OR undefined if the function fails
   */
  getHashedPass(userID: Snowflake): Promise<string | undefined>;

  /**
   * Returns a set of the CHANNEL IDs where the USER has access to.
   * @param userID The USER ID of the USER [KEY]
   * @returns The Set of CHANNEL IDs where the USER has access to OR undefined if the function fails
   */
  getPermissions(userID: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Checks if the USER has permission to be in the CHANNEL
   * The USER and CHANNEL should exist.
   * @param userID The USER ID of the USER [KEY]
   * @param channelID The CHANNEL ID [KEY]
   * @returns TRUE is the USER has permission to the CHANNEL, else FALSE OR undefined if the function fails
   */
  hasPermission(userID: Snowflake, channelID: Snowflake): Promise<boolean | undefined>;

  /**
   * Checks whether a USER is a moderator in the CHANNEL
   * @param userID The USER ID of the USER [KEY]
   * @param channelID The CHANNEL ID [KEY] OR undefined if the function fails
   * @returns TRUE if the user is a moderator
   */
  isModerator(userID: Snowflake, channelID: Snowflake): Promise<boolean | undefined>;

  /**
   * Returns all the channels in which the user sent a join request
   * @param userID The USER ID of the USER [KEY]
   * @returns a set with all the CHANNEL IDs in which the user sent a join request
   */
  getJoinRequestsOfUser(userID: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Returns the Last Seen Date of a USER
   * @param userID The USER ID of the USER [KEY]
   * @returns The Last Seen Date of a USER OR undefined if the function fails
   */
  getLastSeenDate(userID: Snowflake): Promise<Date | undefined>;

  /**
   * updates the Last Seen Date of a User
   * @param userID The USER ID of the User [KEY]
   * @param date [OPTIONAL] The new Date, or Now by DEFAULT
   * @returns TRUE if succesfully changed, else FALSE
   */
  updateLastSeenDate(userID: Snowflake, date?: Date): Promise<boolean>;

  /**
   * Updates the notification status of the user.
   * @param userID The USER ID of the USER
   * @param notificationStatus The status of notification: true if the user was notified
   * @returns A boolean value indicating whether or not the update has succeeded.
   */
  setNotification(userID: Snowflake, notificationStatus: boolean): Promise<boolean>;

  /**
   * Returns the Termination Date of a User
   * @param userID The userID of the User [KEY]
   * @returns The Termination Date of a User OR undefined if the function fails
   */
  getTerminationDate(userID: Snowflake): Promise<Date | undefined>;

  /**
   * Changes the Termination Date of a User
   * @param userID The userID of the User [KEY]
   * @param extra_days The amount of days until the next Termination Date from now
   * @returns TRUE if succesfully changed, else FALSE
   */
  setTerminationDate(userID: Snowflake, extra_days: number): Promise<boolean>;

  /**
   * Checks wether a user is notified or not
   * @param userID The userID of the User [KEY]
   * @return TRUE if the user is notified OR undefined if the function fails
   */
  isNotified(userID: Snowflake): Promise<boolean | undefined>;

  /**
   * Gets the channels of a USER. The USER ID [KEY] should be unique.
   * @param userID The USER ID of the USER [KEY]
   * @returns a set of all CHANNEL IDs in which a USER participates OR undefined if the function fails
   */
  getChannelsOf(userID: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Deletes all Users whose Termination Date has passed. This function is called in the tick function as well.
   * @returns The set of all the emails [KEY] of all the deleted Users
   */
  verifyUsers(): Promise<Set<string> | undefined>;

  //   ██████ ██   ██  █████  ███    ██ ███    ██ ███████ ██
  //  ██      ██   ██ ██   ██ ████   ██ ████   ██ ██      ██
  //  ██      ███████ ███████ ██ ██  ██ ██ ██  ██ █████   ██
  //  ██      ██   ██ ██   ██ ██  ██ ██ ██  ██ ██ ██      ██
  //   ██████ ██   ██ ██   ██ ██   ████ ██   ████ ███████ ███████

  /**
   * Creates a new Channel in the Database. The Channel does not contain any users or messages yet.
   * @param channelName The Display-name of the Channel
   * @returns The CHANNEL ID, as a SNOWFLAKE ID OR undefined if the function fails
   */
  addChannel(channelName: string): Promise<Snowflake | undefined>;

  /**
   * Removes a certain channel from the Database
   * @param channelID The Channel ID [KEY]
   * @returns TRUE if the Channel got deleted, else FALSE
   */
  removeChannel(channelID: Snowflake): Promise<boolean>;

  /**
   * Checks if a certain channel ID exists in the Database
   * @param channelID The Channel ID [KEY]
   * @returns TRUE if the Channel exists, else FALSE OR undefined if the function fails
   */
  channelExists(channelID: Snowflake): Promise<boolean | undefined>;

  /**
   * Returns the channel name of the given Channel
   * @param channelID The Channel ID [KEY]
   * @returns The channel name OR undefined if the function fails
   */
  getChannelDisplay(channelID: Snowflake): Promise<string | undefined>;

  /**
   * Changes the Display name of a certain Channel. The Channel should exist
   * @param channelID The Channel ID [KEY]
   * @param channelName The new channel display-name
   * @returns TRUE if succesfully changed, else FALSE
   */
  changeChannelDisplay(channelID: Snowflake, channelName: string): Promise<boolean>;

  /**
   * Returns the amount of Users in the given Channel
   * @param channelID  The Channel ID [KEY]
   * @returns The amount of Users in the Channel OR undefined if the function fails
   */
  getChannelUserCount(channelID: Snowflake): Promise<number | undefined>;

  /**
   * Returns the amount of Messages in the given Channel
   * @param channelID The Channel ID [KEY]
   * @returns The amount of Messages in the Channel OR undefined if the function fails
   */
  getChannelMessageCount(channelID: Snowflake): Promise<number | undefined>;

  /**
   * Returns the moderators of the given Channel
   * @param channelID The Channel ID [KEY]
   * @returns The Set of moderators OR undefined if the function fails
   */
  getChannelModerators(channelID: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Returns the bans in the given Channel
   * @param channelID The ChannelID [KEY]
   * @returns The Set of banned users of the given channel OR undefined if the function fails
   */
  getChannelBannedUsers(channelID: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Returns a set of all the USER IDs who have access to this Channel
   * @param channelID The Channel ID [KEY]
   * @returns The set of privileged Users OR undefined if the function fails
   */
  getChannelParticipants(channelID: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Returns a set of all the USER IDs who have issued a join request to this Channel
   * @param channelID The Channel ID [KEY]
   * @returns The set of joinRequests, or UNDEFINED when failed OR undefined if the function fails
   */
  getChannelJoinRequests(channelID: Snowflake): Promise<Set<Snowflake> | undefined>;

  /**
   * Returns the (last k) messages sent in the selected Channel
   * If k is bigger than the amount of messages, a shorter array shall be returned!
   * @param channelID The Channel ID [KEY]
   * @param amount [OPTIONAL] The K most recent messages, or ALL if not set
   * @returns An array of Messages sent in this Channel, with [0] the most recent, until [k-1] (if set) OR undefined if the function fails
   */
  getChannelMessages(channelID: Snowflake, amount?: number): Promise<Snowflake[] | undefined>;

  /**
   * Checks if a join request from a user exists in a channel
   * @param channelID The CHANNEL ID of the Channel
   * @param userID The USER ID of the user
   * @returns TRUE if it contains the join request, else FALSE OR undefined if the function fails
   */
  hasJoinRequest(userID: Snowflake, channelID: Snowflake): Promise<boolean | undefined>;

  /**
   * Add a Join Request from a user to a channel
   * @param channelID The CHANNEL ID of the Channel
   * @param userID The USER ID of the user
   * @returns A boolean value indicating whether or not the addition has succeeded.
   */
  addUserToJoinRequests(userID: Snowflake, channelID: Snowflake): Promise<boolean>;

  /**
   * Grants a certain User access to a Channel
   * @param userID The USER ID of the User [KEY]
   * @param channelID The Channel ID [KEY]
   * @returns TRUE if the User was succesfully granted access to the Channel, else FALSE
   */
  addUserToChannel(userID: Snowflake, channelID: Snowflake): Promise<boolean>;

  /**
   * Makes a certain user a moderator of the channel. The USER ID and the ID should exist.
   * The USER ID should be a user of the channel
   * @param userID The USER ID of the user that should become moderator
   * @param channelID The Channel ID [KEY]
   * @returns TRUE if the User was succesfully promoted to moderator, else false
   */
  addModeratorToChannel(userID: Snowflake, channelID: Snowflake): Promise<boolean>;

  /**
   * Adds a user to the set of users banned from the channel
   * @param userID The USER ID of the user that should become banned from the channel
   * @param id The Channel ID
   * @returns TRUE if the User was succesfully added to the banned users, else FALSE
   */
  addBannedUserToChannel(userID: Snowflake, channelID: Snowflake): Promise<boolean>;

  /**
   * Revokes access from a certain User to a Channel.
   * The USER ID and the CHANNEL ID should exist, and the User should have access to the Channel
   * If this creates an empty Channels, it will remove it !
   * @param userID The USER ID of the User [KEY]
   * @param channelID The Channel ID [KEY]
   * @returns TRUE is the access was succesfully revoked from the User, else FALSE
   */
  removeUserFromChannel(userID: Snowflake, channelID: Snowflake): Promise<boolean>;
  /**
   * Removes the user with the given USER ID from the set of moderators
   * The USER ID and CHANNEL ID should exist and the user should be a moderator
   * @param userID The USER ID of the User [KEY]
   * @param channelID The Channel ID [KEY]
   * @returns TRUE if the user was successfully removed from moderators, else False
   */
  removeModeratorFromChannel(userID: Snowflake, channelID: Snowflake): Promise<boolean>;
  /**
   * Removes the user with the given USER ID from the set of banned users
   * @param userID The USER ID of the User [KEY]
   * @param channelID The Channel ID [KEY]
   * @returns TRUE if the user was succesfully removed, else FALSE
   */
  removeBannedUserFromChannel(userID: Snowflake, channelID: Snowflake): Promise<boolean>;

  /**
   * Removes the Join Request from both the user and the channel object
   * @param channelID The CHANNEL ID of the Channel
   * @param userID The USER ID of the user
   * @returns A boolean value indicating whether or not the removal has succeeded.
   */
  removeBothJoinRequests(channelID: Snowflake, userID: Snowflake): Promise<boolean>;

  /**
   * Removes the messages of the given user in the given channel
   * @param userID the user whose messages will be removed
   * @param channelID the channel in which the messages will be removed
   * @returns TRUE if succesfully removed messages,else False
   */
  removeMessagesOfUserInChannel(userID: Snowflake, channelID: Snowflake): Promise<boolean>;

  //  ███    ███ ███████ ███████ ███████  █████   ██████  ███████
  //  ████  ████ ██      ██      ██      ██   ██ ██       ██
  //  ██ ████ ██ █████   ███████ ███████ ███████ ██   ███ █████
  //  ██  ██  ██ ██           ██      ██ ██   ██ ██    ██ ██
  //  ██      ██ ███████ ███████ ███████ ██   ██  ██████  ███████

  /**
   * Checks wether a SNOWFLAKE ID relates to a message or not
   * @param messageID The MESSAGE ID of the MESSAGE
   * @returns TRUE if the message exists OR undefined if the function fails
   */
  messageExists(messageID: Snowflake, commit?: boolean): Promise<boolean | undefined>;

  /**
   * Checks wether a SNOWFLAKE ID is a text message or not
   * @param messageID The MESSAGE ID of the MESSAGE
   * @returns TRUE if it is a Text Messsage OR undefined if the function fails
   */
  isTextMessage(messageID: Snowflake): Promise<boolean | undefined>;

  /**
   * Checks wether a SNOWFLAKE ID is a file message or not
   * @param messageID The MESSAGE ID of the MESSAGE
   * @returns TRUE if it is a file Messsage OR undefined if the function fails
   */
  isFileMessage(messageID: Snowflake): Promise<boolean | undefined>;

  /**
   * Stores a Message in the Database
   * The sender and channel should exist. The returned ID is unique
   * @param userID The ID of the User who sent the message [KEY]
   * @param channelID The ID of the channel wherein the message was sent [KEY]
   * @param text The content of the message
   * @returns Returns the ID of the new message OR undefined if the function fails
   */
  sendTextMessage(userID: Snowflake, channelID: Snowflake, text: string): Promise<Snowflake | undefined>;

  /**
   * Stores a File in the Database
   * The sender and channel should exist. The returned ID shall be unique
   * @param userID The ID of the User who sent the message [KEY]
   * @param channelID The ID of the channel wherein the message was sent [KEY]
   * @param content The content of the File in an Uint8Array
   * @param arrayLength The bit-length of the encrypted File, used for decoding
   * @param freqtable The frequency table used for the Huffman encoding
   * @param fileName The original name of the file, given by the User
   * @param path [OPTIONAL] The location where to save the file
   * @returns Returns the ID of the new message OR undefined if the function fails
   */
  sendFileMessage(
    userID: Snowflake,
    channelID: Snowflake,
    content: Uint8Array,
    arrayLength: number,
    freqtable: [string, number][],
    fileName: string,
    path?: string,
  ): Promise<Snowflake | undefined>;

  /**
   * Returns the k message(s) in a channel that were sent relative to a message ID, give a specific search type
   * @param channelID The CHANNEL ID [KEY]
   * @param amount The amount of messages
   * @param searchType The way of searching: before, after or around. If undefined, it will return the most recent messages
   * @param searchID The message that leads to a value so search around. If undefined, it will return the most recent messages
   * @returns A Message-array with length K (or shorter) if a valid Message was found, or an empty array otherwise OR undefined if the function fails
   */
  messageLookup(
    channelID: Snowflake,
    amount: number,
    searchType?: 'before' | 'after' | 'around',
    searchID?: Snowflake,
  ): Promise<Snowflake[] | undefined>;

  /**
   * Returns the Encoded File-content en the Frequency Table used in the Huffman Encoding
   * @param messageID The Message ID of the File Message
   * @returns An Array with the int8-encoded-content, the bit-array-length, the used frequency-table and the file name OR undefined if the function fails
   */
  getFileFromDatabase(messageID: Snowflake): Promise<[Uint8Array, number, [string, number][], string] | undefined>;

  /**
   * Returns the sender of a message
   * @param messageID The MESSAGE ID of the MESSAGE
   * @returns A USER ID of the sender of the message or 0n if the user doesn't exist anymore OR undefined if the function fails
   */
  getSender(messageID: Snowflake): Promise<Snowflake | undefined>;

  /**
   * Returns the content of a message
   * @param messageID The MESSAGE ID of the MESSAGE
   * @returns The content of the message OR undefined if the function fails
   */
  getContent(messageID: Snowflake): Promise<string | undefined>;

  /**
   * Returns the CHANNEL ID of a message as a SNOWFLAKE ID
   * @param messageID The MESSAGE ID of the MESSAGE
   * @returns The CHANNEL ID of the message OR undefined if the function fails
   */
  getChannelOfMessage(messageID: Snowflake): Promise<Snowflake | undefined>;

  /**
   * Returns the timestamp of a message
   * @param messageID The MESSAGE ID of the MESSAGE
   * @returns The time stamp of the message in Date format OR undefined if the function fails
   */
  getTimestamp(messageID: Snowflake): Promise<Date | undefined>;

  /**
   * Returns the filepath of a file message
   * @param messageID The MESSAGE ID of the MESSAGE
   * @returns The filepath of the message as a string OR undefined if the function fails
   */
  getFilepath(messageID: Snowflake): Promise<string | undefined>;

  /**
   * Removes a message
   * @param messageID  The MESSAGE ID of the MESSAGE
   * @returns TRUE if the message is removed correctly
   */
  removeMessage(messageID: Snowflake): Promise<boolean>;
}
