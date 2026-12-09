import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, CheckCircle2 } from 'lucide-react';
import { StoreDataProvider } from './context/StoreDataContext';
import { CartProvider, useCart } from './context/CartContext';
import { CoffeeIntroAnimation } from './components/CoffeeIntroAnimation';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SensoryQuiz } from './components/SensoryQuiz';
import { ProductCatalog } from './components/ProductCatalog';
import { OriginStorySection } from './components/OriginStorySection';
import { FairsScheduleSection } from './components/FairsScheduleSection';
import { SocialProofSection } from './components/SocialProofSection';
import { PartnerMemoriasBanner } from './components/PartnerMemoriasBanner';
import { MemoriasInviteCard } from './components/MemoriasInviteCard';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/admin/AdminPanel';

const KafeExperience: React.FC = () => {
  const [showIntro, setShowIntro] = useState(() => {
    return window.location.hash !== '#admin';
  });
  const [introKey, setIntroKey] = useState(0);
  const [isAdminOpen, setIsAdminOpen] = useState(() => {
    return window.location.hash === '#admin';
  });
  const { toastMessage, totalItems, openDrawer } = useCart();

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setIsAdminOpen(true);
        setShowIntro(false);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleReplayIntro = () => {
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  };

  const handleOpenAdmin = () => {
    setIsAdminOpen(true);
  };

  const handleCloseAdmin = () => {
    setIsAdminOpen(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  return (
    <div className="min-h-screen bg-[#140D09]">
      <AnimatePresence>
        {showIntro && (
          <CoffeeIntroAnimation
            key={introKey}
            onComplete={() => setShowIntro(false)}
          />
        )}
      </AnimatePresence>

      <Navbar onReplayIntro={handleReplayIntro} />

      <main>
        <HeroSection />
        <SensoryQuiz />
        <ProductCatalog />
        <OriginStorySection />
        <PartnerMemoriasBanner />
        <FairsScheduleSection />
        <SocialProofSection />
      </main>

      <Footer
        onReplayIntro={handleReplayIntro}
        onOpenAdmin={handleOpenAdmin}
      />

      <MemoriasInviteCard introFinished={!showIntro} />

      <CartCheckoutDrawer />

      <AdminPanel isOpen={isAdminOpen} onClose={handleCloseAdmin} />

      {/* Toast flutuante ao adicionar à sacola */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#C98A4B]/40 bg-[#140D09] px-5 py-3 text-xs font-medium text-[#F7F2E8] shadow-2xl"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8CA46B]" />
            <span>{toastMessage}</span>
            {totalItems > 0 && (
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex items-center gap-1 rounded-full bg-[#C98A4B] px-3 py-1 text-[11px] font-bold text-[#140D09]"
              >
                <ShoppingBag className="h-3 w-3" />
                <span>Ver sacola</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export function App() {
  return (
    <StoreDataProvider>
      <CartProvider>
        <KafeExperience />
      </CartProvider>
    </StoreDataProvider>
  );
}

export default App;
