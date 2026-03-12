import { motion } from 'motion/react';

interface BlessingChipProps {
  name: string;
  message: string;
  delay?: number;
}

export function BlessingChip({ name, message, delay = 0 }: BlessingChipProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ 
        opacity: [0, 1, 1, 0],
        y: [20, 0, -100, -150]
      }}
      transition={{
        duration: 8,
        delay,
        repeat: Infinity,
        repeatDelay: 2,
        ease: 'easeInOut'
      }}
      className="absolute pointer-events-none"
      style={{
        left: `${Math.random() * 80 + 10}%`,
        bottom: '10%',
      }}
    >
      <motion.div
        whileHover={{ scale: 1.05 }}
        className="backdrop-blur-md bg-white/80 border border-white/40 rounded-full px-6 py-3 shadow-lg max-w-xs"
      >
        <p className="text-sm font-medium text-rose-900">{name}</p>
        <p className="text-xs text-gray-600 mt-1">{message}</p>
      </motion.div>
    </motion.div>
  );
}
