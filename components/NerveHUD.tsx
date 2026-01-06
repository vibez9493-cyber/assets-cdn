import React from 'react';
import { motion } from 'framer-motion';
import { ProtocolState } from '../types';
import { COLORS } from '../constants';

interface NerveHUDProps {
  state: ProtocolState;
  heartbeatPulse: number;
}

const NerveHUD: React.FC<NerveHUDProps> = ({ state, heartbeatPulse }) => {
  const isError = state === ProtocolState.ERROR;
  const isConnected = state === ProtocolState.CONNECTED;
  const isStealth = state === ProtocolState.STEALTH_MODE;

  return (
    <div className="flex items-center gap-4 bg-black/20 rounded-full px-4 py-2 border border-white/5 backdrop-blur-md">
       {/* Uplink Indicator */}
       <div className="flex flex-col items-center gap-1">
          <div className="relative w-2 h-2">
             <div className={`absolute inset-0 rounded-full ${isConnected ? 'bg-[#30d158]' : 'bg-neutral-600'} transition-colors duration-300`} />
             {isConnected && (
                <div className="absolute inset-0 rounded-full bg-[#30d158] blur-[2px] opacity-60" />
             )}
          </div>
          <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest">Uplink</span>
       </div>

       {/* Geofence Indicator */}
       <div className="flex flex-col items-center gap-1">
          <motion.div 
            animate={isError ? { opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] } : { opacity: 0.2 }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="relative w-2 h-2"
          >
             <div className={`absolute inset-0 rounded-full ${isError ? 'bg-[#ff453a]' : 'bg-neutral-600'} transition-colors duration-300`} />
             {isError && <div className="absolute inset-0 rounded-full bg-[#ff453a] blur-[4px]" />}
          </motion.div>
          <span className={`text-[9px] font-bold uppercase tracking-widest transition-colors ${isError ? 'text-[#ff453a]' : 'text-neutral-500'}`}>
            Geo
          </span>
       </div>

       {/* Heartbeat Indicator */}
       <div className="flex flex-col items-center gap-1">
          <div className="relative w-2 h-2 flex items-center justify-center">
             <motion.div 
                key={heartbeatPulse}
                initial={{ opacity: 1, scale: 1.5 }}
                animate={{ opacity: 0.2, scale: 1 }}
                transition={{ duration: 1 }}
                className="w-1.5 h-1.5 rounded-full bg-white"
             />
          </div>
          <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest">Live</span>
       </div>
       
       {isStealth && (
           <div className="pl-2 border-l border-white/10">
               <span className="text-[10px] font-bold text-[#0a84ff] tracking-wider">V-B</span>
           </div>
       )}
    </div>
  );
};

export default NerveHUD;