import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Lock, ShieldCheck, AlertTriangle } from 'lucide-react';

interface DynamicIslandProps {
  isBursting: boolean;
  isArmed: boolean;
  isRateLimited?: boolean;
}

const DynamicIsland: React.FC<DynamicIslandProps> = ({ isBursting, isArmed, isRateLimited }) => {
  return (
    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <motion.div
        layout
        initial={false}
        animate={{
          width: isRateLimited ? 280 : isBursting ? 300 : isArmed ? 140 : 100,
          height: isBursting || isRateLimited ? 50 : 36,
          backgroundColor: isRateLimited ? "rgba(255, 69, 58, 0.15)" : "rgba(28, 28, 30, 0.4)", // Red tint for error
          borderColor: isRateLimited ? "rgba(255, 69, 58, 0.3)" : "rgba(255, 255, 255, 0.05)"
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 30
        }}
        className="backdrop-blur-[20px] rounded-full border shadow-2xl flex items-center justify-center overflow-hidden relative"
      >
        <AnimatePresence mode="wait">
          {isRateLimited ? (
             <motion.div
              key="ratelimit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-3 px-4 w-full justify-center"
            >
              <AlertTriangle size={16} className="text-[#ff453a]" />
              <div className="flex flex-col leading-none">
                  <span className="text-[10px] font-bold text-[#ff453a] tracking-wide">RATE LIMIT</span>
                  <span className="text-[9px] font-mono text-white/70">PAUSING FOR 60s</span>
              </div>
            </motion.div>
          ) : isBursting ? (
            <motion.div
              key="burst"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-3 px-4 w-full justify-between"
            >
              <div className="flex items-center gap-2">
                <div className="relative">
                   <Zap size={16} className="text-[#0a84ff]" fill="#0a84ff" />
                   <motion.div 
                     animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                     transition={{ duration: 0.5, repeat: Infinity }}
                     className="absolute inset-0 bg-[#0a84ff] rounded-full z-[-1]"
                   />
                </div>
                <span className="text-xs font-bold text-white tracking-wide">CHRONOS BURST</span>
              </div>
              <div className="flex gap-0.5 items-end h-3">
                 <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-1 bg-blue-500 rounded-full" />
                 <motion.div animate={{ height: [6, 16, 6] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.1 }} className="w-1 bg-blue-500 rounded-full" />
                 <motion.div animate={{ height: [4, 10, 4] }} transition={{ repeat: Infinity, duration: 0.3, delay: 0.2 }} className="w-1 bg-blue-500 rounded-full" />
              </div>
            </motion.div>
          ) : isArmed ? (
            <motion.div
              key="armed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 px-3"
            >
               <ShieldCheck size={12} className="text-[#30d158]" />
               <span className="text-[10px] font-medium text-neutral-300 tracking-wider">SYSTEM ARMED</span>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 px-3"
            >
               <div className="w-1.5 h-1.5 rounded-full bg-neutral-600" />
               <span className="text-[10px] font-medium text-neutral-500 tracking-wider">IDLE</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Glossy Overlay */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
      </motion.div>
    </div>
  );
};

export default DynamicIsland;
