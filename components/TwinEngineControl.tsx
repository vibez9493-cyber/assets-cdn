import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Unlock } from 'lucide-react';

interface TwinEngineControlProps {
  onLock: () => void;
  onUnlock: () => void;
  isLocked: boolean | null; // null = neutral state
  disabled?: boolean;
}

const TwinEngineControl: React.FC<TwinEngineControlProps> = ({ onLock, onUnlock, isLocked, disabled }) => {
  return (
    <div className="relative w-full h-14 bg-[#000000]/40 rounded-2xl p-1 flex items-center border border-white/10 backdrop-blur-xl">
      {/* Sliding Background for visual state */}
      <div className="absolute inset-1 flex gap-1 pointer-events-none">
          <motion.div 
             className="w-1/2 h-full rounded-xl"
             animate={{
                 backgroundColor: isLocked === false ? "rgba(48, 209, 88, 0.2)" : "transparent",
                 opacity: isLocked === false ? 1 : 0
             }}
          />
          <motion.div 
             className="w-1/2 h-full rounded-xl"
             animate={{
                 backgroundColor: isLocked === true ? "rgba(255, 69, 58, 0.2)" : "transparent",
                 opacity: isLocked === true ? 1 : 0
             }}
          />
      </div>

      {/* Unlock Button */}
      <motion.button
        whileTap={!disabled ? { scale: 0.95 } : {}}
        onClick={() => !disabled && onUnlock()}
        className={`relative z-10 w-1/2 h-full rounded-xl flex items-center justify-center gap-2 transition-all ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <Unlock size={18} className={isLocked === false ? "text-[#30d158]" : "text-white/40"} />
        <span className={`text-xs font-bold tracking-widest uppercase ${isLocked === false ? "text-[#30d158]" : "text-white/40"}`}>
            Unlock
        </span>
        {isLocked === false && (
            <motion.div layoutId="active-glow" className="absolute inset-0 bg-[#30d158]/10 rounded-xl border border-[#30d158]/30 shadow-[0_0_15px_rgba(48,209,88,0.2)]" />
        )}
      </motion.button>

      {/* Lock Button */}
      <motion.button
        whileTap={!disabled ? { scale: 0.95 } : {}}
        onClick={() => !disabled && onLock()}
        className={`relative z-10 w-1/2 h-full rounded-xl flex items-center justify-center gap-2 transition-all ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <Lock size={18} className={isLocked === true ? "text-[#ff453a]" : "text-white/40"} />
        <span className={`text-xs font-bold tracking-widest uppercase ${isLocked === true ? "text-[#ff453a]" : "text-white/40"}`}>
            Lock
        </span>
        {isLocked === true && (
            <motion.div layoutId="active-glow" className="absolute inset-0 bg-[#ff453a]/10 rounded-xl border border-[#ff453a]/30 shadow-[0_0_15px_rgba(255,69,58,0.2)]" />
        )}
      </motion.button>
    </div>
  );
};

export default TwinEngineControl;