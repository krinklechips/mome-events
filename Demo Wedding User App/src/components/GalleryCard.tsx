import { motion } from 'motion/react';
import { useState } from 'react';

interface GalleryCardProps {
  imageUrl: string;
  isNew?: boolean;
  index: number;
}

export function GalleryCard({ imageUrl, isNew = false, index }: GalleryCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative rounded-2xl overflow-hidden shadow-lg group cursor-pointer"
    >
      {/* Image */}
      <motion.div
        animate={{ scale: isHovered ? 1.1 : 1 }}
        transition={{ duration: 0.4 }}
        className="relative aspect-square"
      >
        <img
          src={imageUrl}
          alt={`Gallery ${index}`}
          className="w-full h-full object-cover"
        />
        
        {/* Hover overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-end justify-center pb-6"
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: isHovered ? 0 : 20, opacity: isHovered ? 1 : 0 }}
            transition={{ delay: 0.1 }}
            className="text-white text-sm font-medium"
          >
            View Photo
          </motion.div>
        </motion.div>
      </motion.div>

      {/* New badge */}
      {isNew && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.3 }}
          className="absolute top-3 right-3 bg-rose-500 text-white text-xs px-3 py-1 rounded-full shadow-lg"
        >
          New
        </motion.div>
      )}

      {/* Decorative corner element */}
      <div className="absolute bottom-3 left-3 w-8 h-8 border-l-2 border-b-2 border-white/40 rounded-bl-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </motion.div>
  );
}
