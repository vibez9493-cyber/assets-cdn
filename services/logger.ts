
type LogListener = (log: string) => void;
let listener: LogListener | null = null;

export const Logger = {
  log: (type: 'OUT' | 'IN' | 'SYS' | 'ERR', message: string) => {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const ms = String(now.getMilliseconds()).padStart(3, '0');
    const timestamp = `${time}.${ms}`;
    const formatted = `[${timestamp}] [${type}] ${message}`;
    
    // Sovereign Haptic Feedback
    if (typeof navigator !== 'undefined' && "vibrate" in navigator) {
        if (type === 'ERR') {
            // Triple "Hard" pulse for Geofence/403 blocks
            navigator.vibrate([100, 50, 100]);
        } else if (type === 'OUT') {
            // Soft "Tick" for command dispatch
            navigator.vibrate(20);
        } else if (type === 'IN' && (message.includes('Success') || message.includes('OK') || message.includes('ATTACHED'))) {
             // Subtle confirm
             navigator.vibrate(10);
        }
    }

    if (listener) {
        listener(formatted);
    }
    // Also log to browser console for debugging
    console.log(formatted);
  },
  subscribe: (fn: LogListener) => {
    listener = fn;
    return () => { listener = null; };
  }
};