import React from 'react';
import { motion } from 'framer-motion';

interface MasterToggleProps {
  isActive: boolean;
  onToggle: () => void;
}

const MasterToggle: React.FC<MasterToggleProps> = ({ isActive, onToggle }) => {
  return (
    <div 
      className="flex items-center cursor-pointer group"
      onClick={onToggle}
    >
      <div className={`relative w-14 h-8 rounded-full transition-colors duration-500 ease-spring ${isActive ? 'bg-[#30d158]/20 border-[#30d158]/50' : 'bg-neutral-800 border-neutral-700'} border`}>
        <motion.div
          layout
          transition={{
            type: "spring",
            stiffness: 600,
            damping: 30
          }}
          className={`absolute top-[3px] left-[3px] w-[24px] h-[24px] rounded-full shadow-md ${isActive ? 'bg-[#30d158]' : 'bg-neutral-500'}`}
          style={{
             x: isActive ? 24 : 0
          }}
        />
      </div>
    </div>
  );
};

export default MasterToggle;