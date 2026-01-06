import React from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.5, 
        delay, 
        type: "spring", 
        stiffness: 100, 
        damping: 20 
      }}
      className={`
        relative overflow-hidden
        backdrop-blur-[20px] 
        bg-[#1c1c1e]/70
        border-[0.5px] border-white/10
        rounded-3xl 
        shadow-2xl 
        shadow-black/60
        ${className}
      `}
    >
      <div className="relative z-10">
        {children}
      </div>
      {/* Subtle liquid sheen gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.05] to-transparent pointer-events-none" />
    </motion.div>
  );
};

export default GlassCard;