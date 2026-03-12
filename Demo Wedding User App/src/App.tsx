import { useState, useEffect } from 'react';
import { Hero } from './components/Hero';
import { StorySection } from './components/StorySection';
import { BlessingsLayer } from './components/BlessingsLayer';
import { BottomDock } from './components/BottomDock';
import { GalleryCard } from './components/GalleryCard';
import { RSVPCard } from './components/RSVPCard';
import { toast, Toaster } from 'sonner@2.0.3';
import { motion } from 'motion/react';

const galleryImages = [
  { url: 'https://images.unsplash.com/photo-1771164042734-7014dde73881?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVnYW50JTIwd2VkZGluZyUyMGZsb3dlcnMlMjBjbG9zZSUyMHVwfGVufDF8fHx8MTc3Mjc3MzYxN3ww&ixlib=rb-4.1.0&q=80&w=1080', isNew: true },
  { url: 'https://images.unsplash.com/photo-1602969975150-24262038bbcb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWRkaW5nJTIwcmluZ3MlMjBoYW5kcyUyMGxvdmV8ZW58MXx8fHwxNzcyNzczNjE4fDA&ixlib=rb-4.1.0&q=80&w=1080', isNew: false },
  { url: 'https://images.unsplash.com/photo-1760669348993-54637f59b59e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb21hbnRpYyUyMGRpbm5lciUyMHRhYmxlJTIwY2FuZGxlc3xlbnwxfHx8fDE3NzI3NzM2MTh8MA&ixlib=rb-4.1.0&q=80&w=1080', isNew: true },
  { url: 'https://images.unsplash.com/photo-1696271026740-4c0c1a367f03?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWRkaW5nJTIwY2VyZW1vbnklMjBvdXRkb29yJTIwbmF0dXJlfGVufDF8fHx8MTc3Mjc3MzYxOXww&ixlib=rb-4.1.0&q=80&w=1080', isNew: false },
  { url: 'https://images.unsplash.com/photo-1765615201173-0ea7dcadc4bb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3VwbGUlMjBkYW5jaW5nJTIwd2VkZGluZyUyMGNlbGVicmF0aW9ufGVufDF8fHx8MTc3Mjc3MzYxOXww&ixlib=rb-4.1.0&q=80&w=1080', isNew: false },
  { url: 'https://images.unsplash.com/photo-1603983856087-c175061451de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWRkaW5nJTIwYm91cXVldCUyMHJvc2VzJTIwZWxlZ2FudHxlbnwxfHx8fDE3NzI3NzM2MjB8MA&ixlib=rb-4.1.0&q=80&w=1080', isNew: true },
  { url: 'https://images.unsplash.com/photo-1765084379367-096c126cb3ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb21hbnRpYyUyMHBhdGh3YXklMjBnYXJkZW4lMjBmbG93ZXJzfGVufDF8fHx8MTc3Mjc3MzYyMHww&ixlib=rb-4.1.0&q=80&w=1080', isNew: false },
  { url: 'https://images.unsplash.com/photo-1621797005674-48e0150206da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb21hbnRpYyUyMGNvdXBsZSUyMHdlZGRpbmclMjBzdW5zZXR8ZW58MXx8fHwxNzcyNzczNjE3fDA&ixlib=rb-4.1.0&q=80&w=1080', isNew: false },
];

export default function App() {
  const [likeCount, setLikeCount] = useState(127);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setHasScrolled(window.scrollY > 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAddPhotos = () => {
    toast.success('Photo upload coming soon! 📸');
  };

  const handleViewGallery = () => {
    document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLike = () => {
    setLikeCount(prev => prev + 1);
    toast.success('Thank you! 💕', { duration: 2000 });
  };

  const handleRSVP = () => {
    toast.success('RSVP form coming soon! 💌');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF8F0] via-[#FFF5F0] to-[#FFE8E8]">
      <Toaster position="top-center" richColors />
      
      {/* Smooth scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: hasScrolled ? 0 : 1 }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 pointer-events-none"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-6 h-10 border-2 border-rose-300 rounded-full flex items-start justify-center p-2"
        >
          <div className="w-1.5 h-2 bg-rose-400 rounded-full" />
        </motion.div>
      </motion.div>

      {/* Hero Section */}
      <Hero onAddPhotos={handleAddPhotos} onViewGallery={handleViewGallery} />

      {/* Story Sections */}
      <div className="relative">
        <StorySection
          title="Our Story"
          content="From the moment we met at a small coffee shop on a rainy afternoon, we knew there was something special. Three years later, surrounded by friends and family, we are ready to begin our forever together. This is not just a celebration of our love, but a gathering of all the people who have supported us along the way."
          imageUrl="https://images.unsplash.com/photo-1602969975150-24262038bbcb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWRkaW5nJTIwcmluZ3MlMjBoYW5kcyUyMGxvdmV8ZW58MXx8fHwxNzcyNzczNjE4fDA&ixlib=rb-4.1.0&q=80&w=1080"
        />

        <StorySection
          title="The Proposal"
          content="Under the stars at our favorite beach, James surprised Emma with a picnic and a promise of forever. With the sound of waves in the background and our favorite song playing, he got down on one knee. It was the most magical moment of our lives, and we cannot wait to share our joy with you."
          imageUrl="https://images.unsplash.com/photo-1696271026740-4c0c1a367f03?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWRkaW5nJTIwY2VyZW1vbnklMjBvdXRkb29yJTIwbmF0dXJlfGVufDF8fHx8MTc3Mjc3MzYxOXww&ixlib=rb-4.1.0&q=80&w=1080"
          reverse
        />

        <StorySection
          title="Join Us"
          content="We invite you to witness the beginning of our new chapter. The ceremony will be held in the beautiful Garden Terrace, followed by an evening of dinner, dancing, and celebration. Your presence is the greatest gift we could ask for, and we look forward to creating unforgettable memories together."
          imageUrl="https://images.unsplash.com/photo-1760669348993-54637f59b59e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb21hbnRpYyUyMGRpbm5lciUyMHRhYmxlJTIwY2FuZGxlc3xlbnwxfHx8fDE3NzI3NzM2MTh8MA&ixlib=rb-4.1.0&q=80&w=1080"
        />
      </div>

      {/* Live Blessings Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-5xl text-rose-900 mb-4">
              Blessings & Well Wishes
            </h2>
            <p className="text-lg text-gray-600">
              Share your love and blessings with us
            </p>
          </motion.div>
        </div>
        
        {/* Floating blessings with rock garden-style animation */}
        <BlessingsLayer />
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl text-rose-900 mb-4">
              Photo Gallery
            </h2>
            <p className="text-lg text-gray-600">
              Moments captured, memories cherished
            </p>
          </motion.div>

          {/* Masonry-style grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {galleryImages.map((image, index) => (
              <GalleryCard
                key={index}
                imageUrl={image.url}
                isNew={image.isNew}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>

      {/* RSVP Card */}
      <RSVPCard onRSVP={handleRSVP} />

      {/* Footer */}
      <footer className="py-12 px-4 text-center border-t border-rose-100">
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-16 bg-rose-300" />
            <div className="text-2xl">💕</div>
            <div className="h-px w-16 bg-rose-300" />
          </div>
          
          <p className="text-gray-600">
            Emma & James · June 15, 2026
          </p>
          <p className="text-sm text-gray-500">
            Made with love and lots of planning
          </p>
        </div>
      </footer>

      {/* Bottom Dock - Fixed interaction bar */}
      <BottomDock likeCount={likeCount} onLike={handleLike} />

      {/* Add some spacing at the bottom for the dock */}
      <div className="h-24" />
    </div>
  );
}