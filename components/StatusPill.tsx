import React from 'react';
import { motion } from 'framer-motion';
import { ProtocolState } from '../types';
import { COLORS } from '../constants';
import { ShieldCheck, Radio, Wifi, ShieldAlert, Zap } from 'lucide-react';

interface StatusPillProps {
  state: ProtocolState;
}

const StatusPill: React.FC<StatusPillProps> = ({ state }) => {
  const getConfig = () => {
    switch (state) {
      case ProtocolState.CONNECTED:
        return {
          color: COLORS.SYSTEM_GREEN,
          text: "Uplink Ready",
          icon: <Wifi size={14} />,
          pulse: false
        };
      case ProtocolState.HANDSHAKE_WAIT:
      case ProtocolState.CONNECTING:
        return {
          color: COLORS.SYSTEM_YELLOW,
          text: "Awaiting Handshake",
          icon: <Radio size={14} />,
          pulse: true
        };
      case ProtocolState.STEALTH_MODE:
        return {
          color: COLORS.SYSTEM_BLUE,
          text: "Vector B Active",
          icon: <Zap size={14} />,
          pulse: false
        };
      case ProtocolState.ERROR:
      default:
        return {
          color: COLORS.SYSTEM_RED,
          text: "Geofence Locked",
          icon: <ShieldAlert size={14} />,
          pulse: false
        };
    }
  };

  const config = getConfig();

  return (
    <motion.div
      animate={state === ProtocolState.ERROR ? { x: [-5, 5, -5, 5, 0] } : {}}
      transition={{ type: "spring", stiffness: 500, damping: 15 }}
      className="inline-flex items-center px-3 py-1 rounded-full border backdrop-blur-md"
      style={{
        backgroundColor: `${config.color}15`, // 15 = roughly 10% opacity hex
        borderColor: `${config.color}30`,
        boxShadow: `0 0 15px ${config.color}20`
      }}
    >
      <motion.div
        animate={config.pulse ? { opacity: [0.5, 1, 0.5] } : { opacity: 1 }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        style={{ color: config.color }}
        className="mr-2"
      >
        {config.icon}
      </motion.div>
      <span 
        style={{ color: config.color }}
        className="text-xs font-medium tracking-wide uppercase"
      >
        {config.text}
      </span>
    </motion.div>
  );
};

export default StatusPill;
