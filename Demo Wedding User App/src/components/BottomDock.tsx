import { useState } from 'react';
import { motion } from 'motion/react';
import { Send, Heart } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface BottomDockProps {
  likeCount: number;
  onLike: () => void;
}

export function BottomDock({ likeCount, onLike }: BottomDockProps) {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim()) {
      toast.success('Blessing sent! ✨');
      setMessage('');
    }
  };

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, delay: 1 }}
      className="fixed bottom-0 left-0 right-0 z-50"
    >
      {/* Gradient fade background */}
      <div className="absolute inset-0 bg-gradient-to-t from-white via-white/95 to-transparent pointer-events-none h-32 -translate-y-full" />
      
      <div className="bg-white/95 backdrop-blur-xl border-t border-rose-100 shadow-2xl">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            {/* Input field */}
            <div className="flex-1 relative">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Send your blessing…"
                className="w-full px-5 py-3 rounded-full border border-rose-200 focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-200 bg-white/80 text-gray-800 placeholder:text-gray-400"
              />
            </div>

            {/* Send button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleSend}
              className="w-12 h-12 flex items-center justify-center rounded-full bg-rose-500 text-white shadow-lg hover:bg-rose-600 transition-colors"
            >
              <Send className="w-5 h-5" />
            </motion.button>

            {/* Like button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onLike}
              className="relative w-12 h-12 flex items-center justify-center rounded-full bg-white border-2 border-rose-300 text-rose-500 hover:bg-rose-50 transition-colors"
            >
              <Heart className="w-5 h-5" fill="currentColor" />
              {likeCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center">
                  {likeCount}
                </span>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
