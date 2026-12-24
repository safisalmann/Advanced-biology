import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type { AppPage } from './types';
import { auth, resolveRedirectSignIn, testConnection } from './lib/firebase';
import { checkUserIsAdmin } from './lib/firestoreService';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { MedicalSuccessPage } from './components/MedicalSuccessPage';
import { ExamSection } from './components/ExamSection';
import { LoginPage } from './components/LoginPage';
import { AdminPanel } from './components/AdminPanel';
import { OfflineIndicator } from './components/OfflineIndicator';

const SCROLL_SECTIONS = ['events', 'exams', 'batch-time', 'contact'];

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [activeSection, setActiveSection] = useState<string>('top');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  // Startup connection validation & redirect login completion
  useEffect(() => {
    void testConnection();
    void resolveRedirectSignIn();
  }, []);

  // Auth readiness gate
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setCheckingAdmin(true);
        const adminOk = await checkUserIsAdmin();
        setIsAdmin(adminOk);
        setCheckingAdmin(false);
      } else {
        setIsAdmin(false);
        setCheckingAdmin(false);
      }
    });
    return () => unsub();
  }, []);

  // Scroll-spy for Home page sections
  useEffect(() => {
    if (currentPage !== 'home') return;

    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let matched = 'top';
      for (const id of SCROLL_SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          matched = id;
        }
      }
      setActiveSection(matched);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage]);

  const navigatePage = useCallback((page: AppPage) => {
    setCurrentPage(page);
    setActiveSection('top');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      if (currentPage !== 'home') {
        setCurrentPage('home');
        setActiveSection(sectionId);
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        setActiveSection(sectionId);
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [currentPage],
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        currentPage={currentPage}
        activeSection={activeSection}
        onNavigatePage={navigatePage}
        onScrollToSection={scrollToSection}
      />

      <div className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onOpenSuccessPage={() => navigatePage('success')}
            onOpenExamPage={() => navigatePage('exam')}
          />
        )}

        {currentPage === 'success' && (
          <MedicalSuccessPage
            onBackHome={() => navigatePage('home')}
            onGoExams={() => navigatePage('exam')}
          />
        )}

        {currentPage === 'exam' && (
          <ExamSection
            user={user}
            authReady={authReady}
            onBackHome={() => navigatePage('home')}
            onOpenDashboard={() => navigatePage('login')}
          />
        )}

        {currentPage === 'login' && (
          <LoginPage
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            onBackHome={() => navigatePage('home')}
            onOpenExamPage={() => navigatePage('exam')}
            onOpenAdminLogin={() => navigatePage('admin')}
          />
        )}

        {currentPage === 'admin' && (
          <AdminPanel
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            checkingAdmin={checkingAdmin}
            onBackHome={() => navigatePage('home')}
            onOpenStudentLogin={() => navigatePage('login')}
          />
        )}
      </div>

      <Footer onNavigatePage={navigatePage} onScrollToSection={scrollToSection} />
      <OfflineIndicator />
    </div>
  );
}
