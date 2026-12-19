import { useCallback, useState } from 'react';
import type { ChatMode, PageId } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ChatPage } from './pages/ChatPage';
import { ModelsPage } from './pages/ModelsPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { DevelopersPage } from './pages/DevelopersPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

export default function App() {
  const [page, setPage] = useState<PageId>('home');
  const [chatMode, setChatMode] = useState<ChatMode>('general');

  const navigate = useCallback((nextPage: PageId, nextChatMode?: ChatMode) => {
    if (nextChatMode) {
      setChatMode(nextChatMode);
    }
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#060A14] text-slate-100">
      <Header currentPage={page} onNavigate={navigate} />

      <main className="flex-1">
        {page === 'home' && <HomePage onNavigate={navigate} />}
        {page === 'chat' && <ChatPage initialMode={chatMode} />}
        {page === 'models' && <ModelsPage onNavigate={navigate} />}
        {page === 'roadmap' && <RoadmapPage />}
        {page === 'developers' && <DevelopersPage />}
        {page === 'about' && <AboutPage onNavigate={navigate} />}
        {page === 'contact' && <ContactPage />}
      </main>

      {page !== 'chat' && <Footer onNavigate={navigate} />}
    </div>
  );
}
