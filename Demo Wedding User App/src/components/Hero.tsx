import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Camera, Heart } from 'lucide-react';

interface HeroProps {
  onAddPhotos: () => void;
  onViewGallery: () => void;
}

export function Hero({ onAddPhotos, onViewGallery }: HeroProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  
  // Parallax transforms - using rock garden technique
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const overlayY = useTransform(scrollYProgress, [0, 1], ['0%', '15%']);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        setMousePosition({ x, y });
      }
    };

    const hero = heroRef.current;
    if (hero) {
      hero.addEventListener('mousemove', handleMouseMove);
      return () => hero.removeEventListener('mousemove', handleMouseMove);
    }
  }, []);

  // Subtle parallax based on mouse position (rock garden style)
  const parallaxX = (mousePosition.x - 0.5) * 20;
  const parallaxY = (mousePosition.y - 0.5) * 20;

  return (
    <div 
      ref={heroRef}
      className="relative h-screen min-h-[600px] w-full overflow-hidden"
    >
      {/* Background image with parallax */}
      <motion.div
        className="absolute inset-0 w-full h-[120%]"
        style={{ 
          y: backgroundY,
          transform: `translate(${parallaxX}px, ${parallaxY}px) scale(1.1)`,
          transition: 'transform 0.5s ease-out'
        }}
      >
        <div 
          className="w-full h-full bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1621797005674-48e0150206da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb21hbnRpYyUyMGNvdXBsZSUyMHdlZGRpbmclMjBzdW5zZXR8ZW58MXx8fHwxNzcyNzczNjE3fDA&ixlib=rb-4.1.0&q=80&w=1080)',
          }}
        />
      </motion.div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#FFF8F0]/90" />

      {/* Content overlay with parallax */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-end pb-16 md:pb-24"
        style={{ y: overlayY }}
      >
        {/* Decorative corner ornament */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="absolute top-8 left-4 md:left-8 w-16 h-16 md:w-20 md:h-20"
        >
          <svg viewBox="0 0 100 100" className="text-rose-300/40">
            <path
              d="M50 10 Q60 20 70 10 Q80 20 70 30 Q60 40 50 30 Q40 40 30 30 Q20 20 30 10 Q40 20 50 10"
              fill="currentColor"
            />
          </svg>
        </motion.div>

        <div className="max-w-[390px] md:max-w-2xl px-6 text-center space-y-6">
          {/* Title with 3D effect on hover */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            whileHover={{ 
              scale: 1.02,
              rotateX: 5,
              transition: { duration: 0.3 }
            }}
            style={{ 
              perspective: '1000px',
              transformStyle: 'preserve-3d'
            }}
          >
            <h1 className="text-5xl md:text-7xl mb-2 text-white drop-shadow-lg">
              Emma & James
            </h1>
          </motion.div>

          {/* Date and venue */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-2 backdrop-blur-sm bg-white/10 rounded-2xl p-6 border border-white/20"
          >
            <p className="text-xl md:text-2xl text-white/95">
              June 15, 2026
            </p>
            <p className="text-base md:text-lg text-white/80">
              Garden Terrace, Sunset Valley
            </p>
            <p className="text-sm md:text-base text-white/70">
              4:00 PM · Ceremony & Reception
            </p>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
          >
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={onAddPhotos}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-rose-500 text-white rounded-full shadow-lg hover:bg-rose-600 transition-colors"
            >
              <Camera className="w-5 h-5" />
              <span className="font-medium">Add Photos</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={onViewGallery}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-white/90 backdrop-blur text-rose-900 rounded-full shadow-lg hover:bg-white transition-colors"
            >
              <Heart className="w-5 h-5" />
              <span className="font-medium">View Gallery</span>
            </motion.button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
