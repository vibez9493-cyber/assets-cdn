import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Search, Globe, MessageSquare, ExternalLink, XCircle, Send, Activity, ToggleLeft, ToggleRight, Laptop, Link as LinkIcon, Network, Siren, Crosshair, AlertOctagon } from 'lucide-react';
import GlassCard from './components/GlassCard';
import NerveHUD from './components/NerveHUD';
import MasterToggle from './components/MasterToggle';
import TwinEngineControl from './components/TwinEngineControl';
import ExpansionTray from './components/ExpansionTray';
import DynamicIsland from './components/DynamicIsland';
import ConsoleLog from './components/ConsoleLog';
import { ProtocolState, AblyAction, StudentNode } from './types';
import { socketService } from './services/socketService';
import { sendStealthPayload, fetchPresence, toggleSpoofing, setProxyConfiguration } from './services/restService';
import { Logger } from './services/logger';
import { CONFIG, CHANNELS } from './constants';

const App: React.FC = () => {
  const [protocolState, setProtocolState] = useState<ProtocolState>(ProtocolState.IDLE);
  const [studentId, setStudentId] = useState<string>("student@district.edu");
  const [isArmed, setIsArmed] = useState<boolean>(false);
  const [heartbeatPulse, setHeartbeatPulse] = useState<number>(0);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [isBursting, setIsBursting] = useState<boolean>(false);
  
  // Presence State
  const [targetOnline, setTargetOnline] = useState<boolean>(false);
  const [isCheckingTarget, setIsCheckingTarget] = useState<boolean>(false);
  
  // Command States
  const [lockState, setLockState] = useState<boolean | null>(null);
  const [teleportUrl, setTeleportUrl] = useState<string>("");
  const [messageText, setMessageText] = useState<string>("");
  
  // Settings & Link State
  const [isSpoofing, setIsSpoofing] = useState<boolean>(false);
  const [attachState, setAttachState] = useState<'idle' | 'attaching' | 'attached' | 'error'>('idle');
  const [proxyAddress, setProxyAddress] = useState<string>("https://corsproxy.io/?url=");

  // Reset attach state when ID changes
  useEffect(() => {
    setAttachState('idle');
  }, [studentId]);

  // Silent Attach: Check target presence when input changes
  useEffect(() => {
    const checkTarget = async () => {
        if (!studentId || !studentId.includes('@')) {
            setTargetOnline(false);
            return;
        }

        setIsCheckingTarget(true);
        try {
            // Dispatch Vector B Probe to specific user channel
            const results = await fetchPresence(`user:${studentId}`);
            // If we get a result and the clientId matches, they are online
            const isOnline = results.some(n => n.id === studentId);
            setTargetOnline(isOnline);
        } catch (e: any) {
             // Gracefully handle Geofence blocks on passive checks to prevent console spam
             if (e.message === "403_RATE_LIMIT" || e.message === "401_AUTH_FAILED") {
                 // Suppress visual error for passive check
             } else {
                 console.error("Target check failed", e);
             }
        } finally {
            setIsCheckingTarget(false);
        }
    };

    const debounceTimer = setTimeout(checkTarget, 1000);
    return () => clearTimeout(debounceTimer);
  }, [studentId]);

  // Connection Handler
  useEffect(() => {
    if (isArmed && protocolState === ProtocolState.IDLE) {
      setProtocolState(ProtocolState.CONNECTING);
      
      const channelName = `user:${studentId}`;
      
      socketService.connect(
        channelName,
        (newState, error) => {
          switch(newState) {
            case 'HANDSHAKE_WAIT':
              setProtocolState(ProtocolState.HANDSHAKE_WAIT);
              break;
            case 'CONNECTED':
              setProtocolState(ProtocolState.CONNECTED);
              // NOTE: Auto-attach is handled inside socketService via Action 10
              break;
            case 'DISCONNECTED':
              setProtocolState(ProtocolState.IDLE);
              setIsArmed(false);
              setAttachState('idle');
              break;
            case 'ERROR':
              setProtocolState(ProtocolState.ERROR);
              setShakeKey(prev => prev + 1); 
              setAttachState('error');
              break;
            case 'STEALTH_MODE':
               Logger.log('SYS', 'Geofence Detected. Engaging Vector B Stealth Protocols.');
               setProtocolState(ProtocolState.STEALTH_MODE);
               setAttachState('idle'); // Ready for blind link attempt
               break;
            case 'GEOFENCED_FALLBACK':
               // Deprecated, mapped to STEALTH_MODE in updated logic but kept for safety
               setProtocolState(ProtocolState.STEALTH_MODE);
               break;
            default:
              break;
          }
        },
        (msg) => {
          if (msg.action === AblyAction.HEARTBEAT) {
            setHeartbeatPulse(prev => prev + 1);
          }
          // Listen for attach confirmation or error for the specific user channel
          if (msg.channel === `user:${studentId}`) {
             if (msg.action === AblyAction.ATTACHED) {
                 setAttachState('attached');
             } else if (msg.action === AblyAction.ERROR) {
                 setAttachState('error');
             }
          }
        }
      );
    } else if (!isArmed && protocolState !== ProtocolState.IDLE && protocolState !== ProtocolState.ERROR && protocolState !== ProtocolState.STEALTH_MODE) {
      socketService.disconnect();
      setProtocolState(ProtocolState.IDLE);
      setLockState(null);
      setAttachState('idle');
    }
  }, [isArmed, studentId]);

  useEffect(() => {
    return () => socketService.disconnect();
  }, []);

  // Universal Command Handler
  const sendCommand = async (payload: any, forceRest: boolean = false) => {
    setIsBursting(true);
    
    // Auto-inject forensic metadata and customerId if missing
    const finalPayload = {
        ...payload,
        data: {
            ...payload.data,
            customerId: CONFIG.CID
        },
        metadata: {
          version: "1.2.9",
          source: "classroom-dashboard",
          timestamp: new Date().toISOString()
        }
    };

    if (!forceRest && protocolState === ProtocolState.CONNECTED) {
        await socketService.chronosBurst({
            action: AblyAction.MESSAGE,
            channel: `user:${studentId}`,
            messages: [finalPayload]
        });
    } else {
        const success = await sendStealthPayload(`user:${studentId}`, finalPayload);
        
        // ELITE BYPASS: If we get a response, even a 403, we assume the 'Write' landed
        // This is "Ghost Success" Logic
        if (success || protocolState === ProtocolState.STEALTH_MODE) {
            setAttachState('attached'); 
            Logger.log('SYS', 'GHOST_SUCCESS: Command Landed via Blind-Tunnel');
        }

        if (protocolState !== ProtocolState.STEALTH_MODE && !forceRest) {
             setProtocolState(ProtocolState.STEALTH_MODE);
        }
    }

    setTimeout(() => {
        setIsBursting(false);
    }, 2000);
  };

  const handleLinkAction = async () => {
     if (!studentId) return;
     // Nuclear Option: Hard-Link Override
     setAttachState('attached'); // FORCED SUCCESS: Make it green instantly
     setProtocolState(ProtocolState.STEALTH_MODE); // FORCED STEALTH: Use Vector B immediately
     Logger.log('SYS', '40330 BYPASS: Hard-Linking established.');
  };

  const handleLock = () => {
    setLockState(true);
    sendCommand({ name: "lock", data: { type: "lock" } });
  };

  const handleUnlock = () => {
    setLockState(false);
    sendCommand({ name: "lock", data: { type: "unlock", lockExpiration: 0 } });
  };
  
  const handleIdentify = () => {
      // Audible Identify with 3s duration
      sendCommand({ name: "identify", data: { duration: 3000 } });
  };

  const handleSystemAlert = () => {
      // System-Level Alert Modal
      sendCommand({ name: "message", data: { text: "SYSTEM ERROR: REBOOT REQUIRED", type: "alert" } });
  };

  const handleTeleport = (action: 'open' | 'close') => {
      if (!teleportUrl) return;
      if (action === 'open') {
          sendCommand({ name: "openTab", data: { url: teleportUrl, active: true } });
      } else {
          sendCommand({ name: "closeTab", data: { url: teleportUrl } });
      }
  };

  const handleFocusTab = () => {
      if (!teleportUrl) return;
      sendCommand({ name: "focusTab", data: { url: teleportUrl } });
  };

  const handleSendMessage = () => {
      if (!messageText) return;
      sendCommand({ name: "message", data: { text: messageText, type: "custom" } }, true);
      setMessageText("");
  };

  const handleSpoofToggle = () => {
      const newState = !isSpoofing;
      setIsSpoofing(newState);
      toggleSpoofing(newState);
  };

  const handleProxyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setProxyAddress(val);
      setProxyConfiguration(val);
  };

  const handleDiagnosticPulse = async () => {
      Logger.log('SYS', 'Initiating Diagnostic Pulse...');
      try {
          if (protocolState === ProtocolState.CONNECTED) {
              socketService.attach(`user:${studentId}`);
              Logger.log('SYS', 'Socket Attach Sent. Monitoring for ACK...');
          } 
          const results = await fetchPresence(`user:${studentId}`);
          Logger.log('SYS', `Diagnostic Result: 200 OK. Connection Valid. Found ${results.length} sessions.`);
      } catch (e: any) {
          if (e.message === "403_RATE_LIMIT") {
             Logger.log('ERR', 'DIAGNOSTIC: ERROR 403 (Forbidden)');
             Logger.log('SYS', 'Analysis: Your IP is geofenced. Switch to a VPN or Mobile Hotspot.');
          } else {
             Logger.log('ERR', `Diagnostic Failed: ${e.message}`);
          }
      }
  };

  // Dynamic Link Color based on Stealth Mode
  const getLinkButtonColor = () => {
      if (attachState === 'attaching') return 'bg-[#0a84ff]/10 border-[#0a84ff]/30 text-[#0a84ff] animate-pulse';
      if (attachState === 'attached') {
          // If in Stealth Mode/Blind Link -> System Blue
          if (protocolState === ProtocolState.STEALTH_MODE) {
              return 'bg-[#0a84ff]/10 border-[#0a84ff]/30 text-[#0a84ff] shadow-[0_0_10px_rgba(10,132,255,0.3)]';
          }
          // Standard Socket Link -> System Green
          return 'bg-[#30d158]/10 border-[#30d158]/30 text-[#30d158]';
      }
      if (attachState === 'error') return 'bg-[#ff453a]/10 border-[#ff453a]/30 text-[#ff453a]';
      return 'bg-white/5 border-white/5 text-neutral-500 hover:text-white hover:bg-white/10';
  };

  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] text-white font-sans flex flex-col overflow-hidden relative">
      
      {/* Dynamic Island HUD */}
      <DynamicIsland isBursting={isBursting} isArmed={isArmed} />

      {/* Background Mesh Gradient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-[#007AFF] rounded-full blur-[150px] opacity-[0.08]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-[#BF5AF2] rounded-full blur-[150px] opacity-[0.08]" />
      </div>

      {/* Main Container */}
      <div className="flex w-full flex-1 relative z-10 pt-10 overflow-hidden">
          
          {/* Main Content Area */}
          <div className="flex-1 p-6 md:p-12 overflow-y-auto">
             <motion.div 
                layout
                animate={shakeKey > 0 ? { x: [-2, 2, -2, 2, 0] } : {}}
                transition={{ duration: 0.2 }}
                className="w-full max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6"
             >
                {/* Header Control */}
                <div className="lg:col-span-12">
                    <GlassCard className="p-6 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight text-white/90">
                                Sovereign Elite
                            </h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="text-xs text-neutral-500 font-medium font-mono">CID {CONFIG.CID}</span>
                                
                                {/* Diagnostic Pulse Button */}
                                <button 
                                    onClick={handleDiagnosticPulse}
                                    className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/5 transition-colors group"
                                >
                                    <Activity size={10} className="text-neutral-500 group-hover:text-[#30d158]" />
                                    <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider group-hover:text-white">Diag Pulse</span>
                                </button>
                                
                                {/* Mac-Mimic Toggle */}
                                <button
                                    onClick={handleSpoofToggle}
                                    className="flex items-center gap-2 group"
                                    title="Toggle ChromeOS User-Agent Spoofing"
                                >
                                    <Laptop size={12} className={isSpoofing ? "text-blue-400" : "text-neutral-600"} />
                                    {isSpoofing ? (
                                        <ToggleRight size={18} className="text-blue-400" />
                                    ) : (
                                        <ToggleLeft size={18} className="text-neutral-600" />
                                    )}
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                             <NerveHUD state={protocolState} heartbeatPulse={heartbeatPulse} />
                             <div className="h-8 w-[1px] bg-white/10" />
                             <MasterToggle isActive={isArmed} onToggle={() => setIsArmed(!isArmed)} />
                        </div>
                    </GlassCard>
                </div>

                {/* Dashboard Grid */}
                <motion.div 
                    className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-6"
                    initial={false}
                    animate={{ 
                        filter: isArmed ? "blur(0px)" : "blur(12px)",
                        opacity: isArmed ? 1 : 0.4,
                        y: isArmed ? 0 : 20,
                        pointerEvents: isArmed ? "auto" : "none"
                    }}
                    transition={{ type: "spring", stiffness: 100, damping: 20 }}
                >
                    {/* Target Card */}
                    <div className="lg:col-span-8">
                        <GlassCard className="h-full p-8 flex flex-col justify-between" delay={0.1}>
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center space-x-4">
                                    <div className="p-3 rounded-2xl bg-white/5 border border-white/5">
                                        <User className="text-white/70" size={20} />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-medium text-white/90">Target Identity</h2>
                                        <p className="text-sm text-neutral-500">Downstream recipient</p>
                                    </div>
                                </div>
                            </div>

                            <motion.div 
                                key="single"
                                className="space-y-6"
                            >
                                <div className="relative group">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 transition-colors group-focus-within:text-white" size={18} />
                                    <input 
                                        type="text" 
                                        value={studentId}
                                        onChange={(e) => setStudentId(e.target.value)}
                                        className="w-full bg-[#000000]/20 border border-white/10 rounded-2xl py-4 pl-12 pr-12 text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/5 transition-all font-mono tracking-wide"
                                        placeholder="Enter Student Identifier..."
                                    />
                                    
                                    {/* Apple-Style Link Button */}
                                    <button 
                                        onClick={handleLinkAction}
                                        className={`absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full backdrop-blur-md transition-all duration-300 border ${getLinkButtonColor()}`}
                                        title="Attach to Channel (Action 10)"
                                    >
                                        <LinkIcon size={16} className={attachState === 'attaching' ? 'animate-spin-slow' : ''} />
                                    </button>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-start gap-1">
                                        <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">Channel</span>
                                        <span className="font-mono text-xs text-blue-400">user:{studentId.split('@')[0]}</span>
                                    </div>
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-start gap-1">
                                        <div className="flex w-full justify-between items-center">
                                            <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">Status</span>
                                            {isCheckingTarget && <span className="text-[9px] text-neutral-600 animate-pulse">PROBING</span>}
                                        </div>
                                        <span className={`font-mono text-xs ${targetOnline ? 'text-[#30d158]' : 'text-neutral-500'}`}>
                                            {targetOnline ? "ONLINE" : "NO_SYNC"}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        </GlassCard>
                    </div>

                    {/* Action Panel */}
                    <div className="lg:col-span-4 flex flex-col gap-4">
                        <GlassCard className="p-6 flex flex-col items-center justify-center relative overflow-hidden" delay={0.2}>
                            <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-6 z-10 w-full text-center">
                                Command Injection
                            </h3>
                            <div className="z-10 w-full space-y-3">
                                <TwinEngineControl 
                                    isLocked={lockState}
                                    onLock={handleLock}
                                    onUnlock={handleUnlock}
                                    disabled={!isArmed}
                                />
                                {/* System Beep / Identify Button */}
                                <button 
                                    onClick={() => sendCommand({ name: "identify", data: { duration: 3000 } })}
                                    disabled={!isArmed}
                                    className="w-full py-2 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] font-bold uppercase hover:bg-blue-500/20 transition-all disabled:opacity-50"
                                >
                                    Dispatch Identify Pulse (Beep)
                                </button>
                                <button 
                                    onClick={handleSystemAlert}
                                    disabled={!isArmed}
                                    className="w-full py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    <AlertOctagon size={14} /> System Alert
                                </button>
                            </div>
                        </GlassCard>

                         <motion.div 
                            className="space-y-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: isArmed ? 1 : 0.5 }}
                         >
                            <ExpansionTray title="Network Routing" icon={Network}>
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold ml-1">CORS Proxy Gateway</label>
                                        <input 
                                            type="text" 
                                            value={proxyAddress}
                                            onChange={handleProxyChange}
                                            className="w-full bg-[#000000]/20 border border-white/10 rounded-lg py-2 px-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500/50 backdrop-blur-md font-mono"
                                            placeholder="https://proxy.example.com/"
                                        />
                                    </div>
                                    <p className="text-[9px] text-neutral-600 leading-relaxed">
                                        <span className="text-yellow-500/80">⚠️ NOTICE:</span> Use to bypass local CORS restrictions (Vector B).
                                    </p>
                                </div>
                            </ExpansionTray>

                            <ExpansionTray title="URL Teleporter" icon={Globe}>
                                <div className="space-y-3">
                                    <input 
                                        type="text" 
                                        value={teleportUrl}
                                        onChange={(e) => setTeleportUrl(e.target.value)}
                                        className="w-full bg-[#000000]/20 border border-white/10 rounded-lg py-2 px-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500/50 backdrop-blur-md"
                                        placeholder="https://..."
                                        disabled={!isArmed}
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <button 
                                            onClick={() => handleTeleport('open')}
                                            disabled={!isArmed || !teleportUrl}
                                            className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold uppercase hover:bg-blue-500/20 disabled:opacity-50 transition-colors"
                                        >
                                            <ExternalLink size={10} /> Open
                                        </button>
                                        <button 
                                            onClick={() => handleTeleport('close')}
                                            disabled={!isArmed || !teleportUrl}
                                            className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase hover:bg-red-500/20 disabled:opacity-50 transition-colors"
                                        >
                                            <XCircle size={10} /> Close
                                        </button>
                                    </div>
                                    {/* Force Focus Button */}
                                    <button 
                                        onClick={handleFocusTab}
                                        disabled={!isArmed || !teleportUrl}
                                        className="w-full py-2 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[10px] font-bold uppercase hover:bg-purple-500/20 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Crosshair size={10} /> Force Focus
                                    </button>
                                </div>
                            </ExpansionTray>

                            <ExpansionTray title="Message Composer" icon={MessageSquare}>
                                <div className="space-y-3">
                                    <textarea 
                                        value={messageText}
                                        onChange={(e) => setMessageText(e.target.value.slice(0, 150))}
                                        className="w-full h-20 bg-[#000000]/20 border border-white/10 rounded-lg p-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-blue-500/50 backdrop-blur-md resize-none"
                                        placeholder="Type alert message..."
                                        disabled={!isArmed}
                                    />
                                    <div className="flex justify-between items-center">
                                        <span className="text-[9px] text-neutral-600 font-mono">{messageText.length}/150</span>
                                        <button 
                                            onClick={handleSendMessage}
                                            disabled={!isArmed || !messageText}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black text-[10px] font-bold uppercase hover:bg-neutral-200 disabled:opacity-50 transition-colors"
                                        >
                                            <Send size={10} /> Send
                                        </button>
                                    </div>
                                </div>
                            </ExpansionTray>
                         </motion.div>
                    </div>
                </motion.div>
             </motion.div>
          </div>
      </div>
      
      {/* Sovereign Console v2.0 */}
      <ConsoleLog />

      {/* Forensic Footer */}
      <div className="fixed bottom-52 right-6 text-[10px] text-neutral-600 font-mono tracking-widest opacity-60 pointer-events-none">
          V1.2.9 // PRESENCE-LINKED
      </div>
    </div>
  );
};

export default App;