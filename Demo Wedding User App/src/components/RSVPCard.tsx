import { motion } from 'motion/react';
import { Calendar } from 'lucide-react';

interface RSVPCardProps {
  onRSVP: () => void;
}

export function RSVPCard({ onRSVP }: RSVPCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="w-full py-16 px-4"
    >
      <div className="max-w-2xl mx-auto">
        <motion.div
          whileHover={{ 
            scale: 1.02,
            rotateX: 2,
            transition: { duration: 0.3 }
          }}
          style={{ 
            perspective: '1000px',
            transformStyle: 'preserve-3d'
          }}
          className="relative bg-gradient-to-br from-rose-50 to-pink-50 rounded-3xl p-8 md:p-12 shadow-xl border border-rose-100 overflow-hidden"
        >
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-rose-200/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-200/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

          <div className="relative z-10 text-center space-y-6">
            {/* Icon */}
            <motion.div
              animate={{ 
                rotate: [0, 5, -5, 0],
              }}
              transition={{ 
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className="inline-block"
            >
              <div className="w-16 h-16 mx-auto bg-rose-500 rounded-full flex items-center justify-center shadow-lg">
                <Calendar className="w-8 h-8 text-white" />
              </div>
            </motion.div>

            {/* Content */}
            <div className="space-y-3">
              <h3 className="text-3xl md:text-4xl text-rose-900">
                Join Our Celebration
              </h3>
              <p className="text-base md:text-lg text-gray-700 max-w-md mx-auto">
                We would be honored by your presence at our wedding. 
                Please let us know if you can join us!
              </p>
            </div>

            {/* CTA Button */}
            <motion.button
              whileHover={{ scale: 1.05, y: -3 }}
              whileTap={{ scale: 0.95 }}
              onClick={onRSVP}
              className="px-10 py-4 bg-rose-500 text-white rounded-full shadow-lg hover:bg-rose-600 transition-colors font-medium text-lg"
            >
              Wedding RSVP
            </motion.button>

            {/* Divider with ornament */}
            <div className="pt-4 flex items-center justify-center gap-3">
              <div className="h-px w-16 bg-rose-300" />
              <div className="w-3 h-3 bg-rose-400 rounded-full" />
              <div className="h-px w-16 bg-rose-300" />
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
