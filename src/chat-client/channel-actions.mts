import WebSocket from 'ws';

export interface ChannelJoin {
  email: string;
  channelId: string;
}

export interface ChannelLeave {
  email: string;
  channelId: string;
}

export interface ChannelCheck {
  email: string;
  ChannelId: string;
}

export interface IsChannelAlive {
  email: string;
  ChannelId: string;
}
// Send request to server to join a channel
function ChannelJoin(request: ChannelJoin) {}

// Send request to server to leave a channel
function ChannelLeave(request: ChannelLeave) {}

// Ask the current active channel to the server
function ChannelCheck(request: ChannelCheck) {}

// Ask if certain channelID is still alive
function IsChannelAlive(request: IsChannelAlive) {}
