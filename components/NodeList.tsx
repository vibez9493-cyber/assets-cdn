import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Monitor } from 'lucide-react';
import { StudentNode } from '../types';

interface NodeListProps {
  nodes: StudentNode[];
  onRefresh: () => void;
  isStealth: boolean;
  isLoading?: boolean;
}

const NodeList: React.FC<NodeListProps> = ({ nodes, onRefresh, isStealth, isLoading = false }) => {
  return (
    <div className="h-full flex flex-col overflow-hidden backdrop-blur-[30px] bg-[#1c1c1e]/60 border-r border-white/10 relative">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
         <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-white/70">Node Indexer</h3>
            <span className="text-[10px] text-neutral-500 font-mono">
               {nodes.length} ACTIVE {nodes.length === 1 ? 'NODE' : 'NODES'}
            </span>
         </div>
         {isStealth && (
             <button 
                onClick={onRefresh}
                disabled={isLoading}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
             >
                <RefreshCw size={14} className={`text-blue-400 ${isLoading ? 'animate-spin' : ''}`} />
             </button>
         )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        <AnimatePresence initial={false}>
            {nodes.length === 0 && !isLoading && (
                <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="p-8 text-center text-neutral-600 text-xs tracking-wide"
                >
                    Waiting for presence signals...
                </motion.div>
            )}
            
            {nodes.map((node) => {
                const isOnline = node.status === 'online';
                return (
                    <motion.div
                        key={node.id}
                        layout
                        initial={{ opacity: 0, x: -20, scale: 0.95 }}
                        animate={{ 
                            opacity: isOnline ? 1 : 0.5, 
                            x: 0, 
                            scale: 1,
                            borderColor: isOnline ? 'rgba(48, 209, 88, 0.3)' : 'rgba(255, 255, 255, 0.05)'
                        }}
                        exit={{ opacity: 0, x: -20, scale: 0.95, transition: { duration: 0.2 } }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className={`group relative overflow-hidden rounded-2xl bg-black/20 hover:bg-black/40 border p-3 flex items-center gap-3 transition-colors cursor-default ${isOnline ? 'shadow-[0_0_15px_rgba(48,209,88,0.1)]' : ''}`}
                    >
                        <div className="relative">
                            <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center border border-white/10">
                                <Monitor size={14} className={isOnline ? "text-white" : "text-neutral-600"} />
                            </div>
                            {isOnline && (
                                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#30d158] rounded-full border-2 border-[#1c1c1e]" />
                            )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                                <span className={`text-sm font-medium truncate max-w-[120px] ${isOnline ? 'text-white/90' : 'text-white/40'}`}>
                                    {node.id}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className={`text-[9px] font-mono uppercase truncate ${isOnline ? 'text-[#30d158]' : 'text-neutral-600'}`}>
                                    {isOnline ? 'ACTIVE' : 'NO_SYNC'}
                                </span>
                            </div>
                        </div>

                        {/* Hover Glow */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    </motion.div>
                );
            })}
        </AnimatePresence>
      </div>
      
      {/* Background Decor */}
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
    </div>
  );
};

export default NodeList;
