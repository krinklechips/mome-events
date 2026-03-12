import { motion, useInView } from 'motion/react';
import { useRef } from 'react';

interface StorySectionProps {
  title: string;
  content: string;
  imageUrl: string;
  reverse?: boolean;
}

export function StorySection({ title, content, imageUrl, reverse = false }: StorySectionProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className={`w-full py-12 md:py-20 px-4 ${reverse ? 'bg-gradient-to-br from-rose-50/50 to-transparent' : ''}`}
    >
      <div className={`max-w-6xl mx-auto grid md:grid-cols-2 gap-8 md:gap-12 items-center ${reverse ? 'md:grid-flow-dense' : ''}`}>
        {/* Text content */}
        <motion.div
          initial={{ opacity: 0, x: reverse ? 30 : -30 }}
          animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: reverse ? 30 : -30 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className={`space-y-4 ${reverse ? 'md:col-start-2' : ''}`}
        >
          {/* Decorative divider */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-rose-300 to-transparent" />
            <div className="w-2 h-2 bg-rose-400 rounded-full" />
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-rose-300 to-transparent" />
          </div>

          <h2 className="text-3xl md:text-4xl text-rose-900">
            {title}
          </h2>
          
          <p className="text-base md:text-lg text-gray-700 leading-relaxed">
            {content}
          </p>

          {/* Quote decoration */}
          <div className="pt-4 pl-4 border-l-2 border-rose-300">
            <p className="text-rose-600 italic">
              "Every love story is beautiful, but ours is my favorite."
            </p>
          </div>
        </motion.div>

        {/* Image with 3D hover effect */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          whileHover={{ 
            scale: 1.02,
            rotateY: 5,
            rotateX: 2,
            transition: { duration: 0.3 }
          }}
          className={`relative ${reverse ? 'md:col-start-1 md:row-start-1' : ''}`}
          style={{ 
            perspective: '1000px',
            transformStyle: 'preserve-3d'
          }}
        >
          <div className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[4/5]">
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover"
            />
            {/* Decorative overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            
            {/* Corner ornament */}
            <div className="absolute top-4 right-4 w-12 h-12 text-white/60">
              <svg viewBox="0 0 50 50">
                <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="1" />
                <path d="M25 10 L25 40 M10 25 L40 25" stroke="currentColor" strokeWidth="1" />
              </svg>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}