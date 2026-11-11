import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { StoryModal } from './components/StoryModal';
import { CatalogView } from './components/CatalogView';
import { ProductPage } from './components/ProductPage';
import { PhotoMosaicStudio } from './components/PhotoMosaicStudio';
import { ARLiveModule } from './components/ARLiveModule';
import { NewsSection } from './components/NewsSection';
import { FAQSection } from './components/FAQSection';
import { UserProfileModal } from './components/UserProfileModal';
import { CartCheckoutModal } from './components/CartCheckoutModal';
import { AuthModal } from './components/AuthModal';
import { GiftCardsModal } from './components/GiftCardsModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';

const MainContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fc] text-[#0f172a]">
      {/* Sticky Header with Categories Dropdown and Long Search Bar */}
      <Header />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'catalog' && <CatalogView />}
        {activeTab === 'product' && <ProductPage />}
        {activeTab === 'mosaic_studio' && <PhotoMosaicStudio />}
        {activeTab === 'ar_live' && <ARLiveModule />}
        {activeTab === 'news' && <NewsSection />}
        {activeTab === 'faq' && <FAQSection />}
        {(activeTab === 'profile' ||
          activeTab === 'orders' ||
          activeTab === 'favorites' ||
          activeTab === 'wishlist') && <UserProfileModal />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Mobile Bottom Navigation (Responsive mobile app experience) */}
      <MobileBottomNav />

      {/* Modals & Dialogs (Cart is now a right slide-over drawer) */}
      <StoryModal />
      <CartCheckoutModal />
      <AuthModal />
      <GiftCardsModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
