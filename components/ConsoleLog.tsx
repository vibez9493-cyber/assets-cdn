import React, { useEffect, useRef, useState } from 'react';
import { Logger } from '../services/logger';

const ConsoleLog: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial system ready log
    Logger.log('SYS', 'Sovereign Console v2.0 Initialized...');
    
    const unsubscribe = Logger.subscribe((log) => {
      setLogs(prev => [...prev.slice(-49), log]); // Keep last 50 lines
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="w-full h-48 bg-[#000000] border-t border-white/10 flex flex-col font-mono text-[11px] relative">
       {/* Header */}
       <div className="px-4 py-2 bg-[#0a0a0a] border-b border-white/5 flex items-center justify-between select-none">
          <span className="text-[#30d158] font-bold tracking-widest uppercase">Console v2.0 // STREAM_ACTIVE</span>
          <span className="text-neutral-600">FORENSIC_LOG</span>
       </div>

       {/* Log Stream */}
       <div 
         ref={scrollRef}
         className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar"
       >
          {logs.map((log, i) => (
             <div key={i} className="text-[#30d158] break-all leading-relaxed whitespace-pre-wrap">
                <span className="opacity-50 mr-2">{log.split(']')[0]}]</span>
                <span className={`font-bold mr-2 ${log.includes('[ERR]') ? 'text-red-500' : log.includes('[OUT]') ? 'text-blue-400' : log.includes('[IN]') ? 'text-yellow-400' : 'text-neutral-400'}`}>
                   {log.split(']')[1]}]
                </span>
                <span className={log.includes('[ERR]') ? 'text-red-400' : 'text-[#30d158]'}>
                   {log.split(']').slice(2).join(']')}
                </span>
             </div>
          ))}
          <div className="h-2" />
       </div>
    </div>
  );
};

export default ConsoleLog;