import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface ExpansionTrayProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  color?: string;
}

const ExpansionTray: React.FC<ExpansionTrayProps> = ({ title, icon: Icon, children, color = "text-neutral-500" }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-[#1c1c1e]/40 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md"
    >
        <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2 bg-white/[0.02]">
            <Icon size={12} className={color} />
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">{title}</span>
        </div>
        <div className="p-4">
            {children}
        </div>
    </motion.div>
  );
};

export default ExpansionTray;