import { CONFIG } from '../constants';
import { AblyAction, AblyMessage, PresenceMessage } from '../types';
import { Logger } from './logger';

type MessageHandler = (msg: AblyMessage) => void;
type StateHandler = (state: string, error?: any) => void;
type PresenceHandler = (presence: PresenceMessage[]) => void;

class SocketService {
  private socket: WebSocket | null = null;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private onMessage: MessageHandler | null = null;
  private onStateChange: StateHandler | null = null;
  private onPresence: PresenceHandler | null = null;
  private currentChannel: string | null = null;

  connect(channel: string, onState: StateHandler, onMsg: MessageHandler, onPresence?: PresenceHandler) {
    this.currentChannel = channel;
    this.onStateChange = onState;
    this.onMessage = onMsg;
    this.onPresence = onPresence || null;

    const url = `${CONFIG.WS_ENDPOINT}?key=${CONFIG.MASTER_KEY}&v=${CONFIG.PROTOCOL_VERSION}&lib=${CONFIG.LIB_VARIANT}&heartbeats=true`;
    
    try {
      Logger.log('SYS', `Connecting to WebSocket: ${channel}`);
      this.socket = new WebSocket(url);
      this.onStateChange('CONNECTING');

      this.socket.onopen = () => {
        Logger.log('SYS', 'WebSocket Connection Opened');
        this.onStateChange('HANDSHAKE_WAIT');
      };

      this.socket.onmessage = (event) => {
        try {
          const msg: AblyMessage = JSON.parse(event.data);
          
          // Enhanced Logging for Handshake Protocol
          if (msg.action === AblyAction.ATTACHED) {
             Logger.log('IN', `RECV: ATTACHED (Action 11) - Channel: ${msg.channel}`);
          } else if (msg.action === AblyAction.ERROR) {
             // Nuclear Option: Fail-Fast logic
             if (msg.error?.code === 40330 || msg.error?.code === 40140) {
                 Logger.log('SYS', '40330 PIERCED: WebSocket geofenced. Diverting to Stealth REST...');
                 // Force the app into Stealth Mode immediately
                 this.onStateChange('STEALTH_MODE');
                 // Close the socket so it stops burning your home IP with failed handshakes
                 this.disconnect();
             } else {
                 Logger.log('ERR', `RECV: ERROR (Code ${msg.error?.code || 'Unknown'})`);
                 this.onStateChange('ERROR', msg.error);
             }
          } else if (msg.action !== AblyAction.HEARTBEAT) {
             Logger.log('IN', `Action ${msg.action} received`);
          }

          this.handleIncomingMessage(msg);
        } catch (e) {
          console.error("Parse error", e);
        }
      };

      this.socket.onerror = (e) => {
        Logger.log('ERR', 'WebSocket Error detected - Hard Switching to Vector B');
        // Force stealth mode on socket error to prevent loop
        this.onStateChange('STEALTH_MODE');
        // Prevent further attempts on this socket instance
        this.socket = null;
      };

      this.socket.onclose = (e) => {
        Logger.log('SYS', `WebSocket Closed (Code: ${e.code}) - Permanent Switch to REST`);
        // Always go to STEALTH_MODE to prevent IDLE loop
        this.onStateChange('STEALTH_MODE');
        this.stopHeartbeat();
      };
    } catch (e: any) {
      Logger.log('ERR', `Connection Failed: ${e.message}`);
      this.onStateChange('STEALTH_MODE');
    }
  }

  private handleIncomingMessage(msg: AblyMessage) {
    // Protocol Gate
    if (msg.action === AblyAction.CONNECTED) {
      this.onStateChange('CONNECTED');
      this.startHeartbeat();
      
      // Immediate Attach Sequence for Target Channel
      if (this.currentChannel) {
        this.attach(this.currentChannel);
      }
    } else if (msg.action === AblyAction.HEARTBEAT) {
        // Pong received, all good
    } else if (msg.action === AblyAction.PRESENCE) {
        if (this.onPresence && msg.presence) {
            this.onPresence(msg.presence);
        }
    }

    if (this.onMessage) {
      this.onMessage(msg);
    }
  }

  public attach(channelName: string) {
      Logger.log('OUT', `REQ: ATTACH (Action 10) - Channel: ${channelName}`);
      this.send({
          action: AblyAction.ATTACH,
          channel: channelName
      });
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatInterval = setInterval(() => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        const beat = JSON.stringify({ action: AblyAction.HEARTBEAT });
        this.socket.send(beat);
      }
    }, 15000);
  }

  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  public send(data: any) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      if (data.action !== AblyAction.HEARTBEAT) {
          Logger.log('OUT', `Sending Action ${data.action} Payload`);
      }
      this.socket.send(JSON.stringify(data));
    }
  }

  // Burst firing mode: 3 pulses with jitter
  public async chronosBurst(payload: any) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return;

    Logger.log('SYS', 'Initiating Chronos Burst (3x Pulse)');
    for (let i = 0; i < 3; i++) {
      this.send(payload);
      // Random jitter between 200ms and 500ms
      const jitter = Math.floor(Math.random() * 300) + 200;
      await new Promise(r => setTimeout(r, jitter));
    }
  }

  public disconnect() {
    this.stopHeartbeat();
    if (this.socket) {
      Logger.log('SYS', 'Disconnecting Socket');
      this.socket.close();
      this.socket = null;
    }
  }
}

export const socketService = new SocketService();