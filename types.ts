
export enum ProtocolState {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  HANDSHAKE_WAIT = 'HANDSHAKE_WAIT', // Waiting for Action 4
  CONNECTED = 'CONNECTED', // Action 4 received, Action 10 sent
  ERROR = 'ERROR', // Action 9 generic
  STEALTH_MODE = 'STEALTH_MODE', // Vector B Active
  GEOFENCED_FALLBACK = 'GEOFENCED_FALLBACK' // 40330 Trigger
}

export enum AblyAction {
  HEARTBEAT = 0,
  ACK = 1,
  NACK = 2,
  CONNECT = 3,
  CONNECTED = 4,
  DISCONNECT = 5,
  DISCONNECTED = 6,
  CLOSE = 7,
  CLOSED = 8,
  ERROR = 9,
  ATTACH = 10,
  ATTACHED = 11,
  DETACH = 12,
  DETACHED = 13,
  PRESENCE = 14,
  MESSAGE = 15,
  SYNC = 16,
  AUTH = 17,
}

export interface LockPayload {
  name: string;
  data: {
    customerId: string;
    type: string;
    lockExpiration: number;
  };
}

export interface PresenceMessage {
  action: number; // 2=enter, 3=leave, 4=update
  clientId: string;
  connectionId: string;
  id: string;
  timestamp: number;
  data?: any;
}

export interface AblyMessage {
  action: AblyAction;
  channel?: string;
  messages?: any[];
  presence?: PresenceMessage[];
  error?: {
    code: number;
    message: string;
  };
  flags?: number;
  count?: number;
  msgSerial?: number;
}

export interface StudentNode {
  id: string; // clientId (email)
  deviceId: string;
  timestamp: number;
  status: 'online' | 'offline' | 'no_sync';
}