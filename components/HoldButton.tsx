import React, { useState, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Fingerprint } from 'lucide-react';
import { COLORS } from '../constants';

interface HoldButtonProps {
  onTrigger: () => void;
  label: string;
  disabled?: boolean;
  hasError?: boolean;
}

const HoldButton: React.FC<HoldButtonProps> = ({ onTrigger, label, disabled = false, hasError = false }) => {
  const [isHolding, setIsHolding] = useState(false);
  const progressControls = useAnimation();
  const holdTimeout = useRef<NodeJS.Timeout | null>(null);
  
  const HOLD_DURATION = 1500; // 1.5s hold time

  const startHold = () => {
    if (disabled) return;
    setIsHolding(true);
    progressControls.start({
      strokeDashoffset: 0,
      transition: { duration: HOLD_DURATION / 1000, ease: "linear" }
    });

    holdTimeout.current = setTimeout(() => {
      onTrigger();
      stopHold(true);
    }, HOLD_DURATION);
  };

  const stopHold = (completed: boolean = false) => {
    setIsHolding(false);
    if (holdTimeout.current) {
      clearTimeout(holdTimeout.current);
      holdTimeout.current = null;
    }
    
    if (!completed) {
      progressControls.start({
        strokeDashoffset: 251, // Circumference
        transition: { duration: 0.2, ease: "easeOut" }
      });
    } else {
        setTimeout(() => {
            progressControls.set({ strokeDashoffset: 251 });
        }, 500);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center">
      <motion.div 
        className={`relative w-24 h-24 flex items-center justify-center rounded-full cursor-pointer select-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        onMouseDown={startHold}
        onMouseUp={() => stopHold()}
        onMouseLeave={() => stopHold()}
        onTouchStart={startHold}
        onTouchEnd={() => stopHold()}
        whileTap={!disabled ? { scale: 0.96 } : {}}
        transition={{ type: "spring", damping: 25, stiffness: 300, mass: 0.5 }}
      >
        {/* Track */}
        <svg className="absolute inset-0 w-full h-full rotate-[-90deg]" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="#333"
            strokeWidth="2"
            fill="transparent"
          />
          {/* Progress Ring - White per spec */}
          <motion.circle
            cx="50"
            cy="50"
            r="40"
            stroke="#FFFFFF"
            strokeWidth="2"
            fill="transparent"
            strokeDasharray="251"
            strokeDashoffset="251" // Start hidden
            strokeLinecap="round"
            initial={{ strokeDashoffset: 251 }}
            animate={progressControls}
          />
        </svg>
        
        {/* Inner Button */}
        <div 
          className={`
            w-16 h-16 rounded-full flex items-center justify-center shadow-lg border border-white/5 
            transition-colors duration-300
            ${hasError ? 'bg-[#FF453A]/20' : isHolding ? 'bg-[#2C2C2E]' : 'bg-[#1C1C1E]'}
          `}
          style={{
             boxShadow: hasError ? '0 0 20px rgba(255, 69, 58, 0.4)' : isHolding ? '0 0 20px rgba(0, 122, 255, 0.2)' : 'none'
          }}
        >
           <Fingerprint 
             className={`w-8 h-8 transition-colors duration-300 ${hasError ? 'text-[#FF453A]' : isHolding ? 'text-white' : 'text-neutral-500'}`} 
           />
        </div>
      </motion.div>
      <span className="mt-4 text-xs font-semibold text-neutral-500 tracking-widest uppercase">{label}</span>
    </div>
  );
};

export default HoldButton;