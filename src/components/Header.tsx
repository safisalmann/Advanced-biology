import React, { useState } from 'react';
import {
  Award,
  ClipboardCheck,
  Home,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { AppPage } from '../types';
import { BRAND_ASSETS } from '../data/coachingData';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  currentPage: AppPage;
  activeSection: string;
  onNavigatePage: (page: AppPage) => void;
  onScrollToSection: (sectionId: string) => void;
}

const SECTION_LINKS: Array<{ id: string; label: string }> = [
  { id: 'events', label: 'ইভেন্ট' },
  { id: 'batch-time', label: 'ব্যাচ সময়' },
  { id: 'contact', label: 'যোগাযোগ' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  activeSection,
  onNavigatePage,
  onScrollToSection,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNavPage = (page: AppPage) => {
    setDrawerOpen(false);
    onNavigatePage(page);
  };

  const handleScroll = (sectionId: string) => {
    setDrawerOpen(false);
    onScrollToSection(sectionId);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 lg:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavPage('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-lg"
          >
            <img
              src={BRAND_ASSETS.logo}
              alt="Advanced Biology লোগো"
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-lg object-cover bg-black shrink-0"
            />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              Advanced Biology
            </span>
          </button>

          {/* Desktop navigation */}
          <nav aria-label="প্রধান নেভিগেশন" className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleNavPage('home')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                currentPage === 'home' && activeSection === 'top'
                  ? 'border-emerald-800 text-emerald-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              হোম
            </button>
            <button
              type="button"
              onClick={() => handleNavPage('success')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                currentPage === 'success'
                  ? 'border-emerald-800 text-emerald-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              মেডিকেল ২০২৬
            </button>
            <button
              type="button"
              onClick={() => handleNavPage('exam')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                currentPage === 'exam'
                  ? 'border-emerald-800 text-emerald-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              পরীক্ষা
            </button>
            {SECTION_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleScroll(link.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  currentPage === 'home' && activeSection === link.id
                    ? 'border-emerald-800 text-emerald-900'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>
            <button
              type="button"
              onClick={() => handleNavPage('login')}
              className={`hidden lg:inline-flex min-h-[38px] items-center justify-center rounded-xl px-4 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === 'login' || currentPage === 'admin'
                  ? 'bg-slate-900 text-white'
                  : 'bg-emerald-800 text-white hover:bg-emerald-900'
              }`}
            >
              লগইন
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="মেনু খুলুন"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over navigation sheet */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
              <span className="font-display text-base font-bold text-slate-900">Advanced Biology</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="মেনু বন্ধ করুন"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleNavPage('home')}
                  className={`flex w-full min-h-[46px] items-center rounded-xl px-3.5 text-sm font-medium cursor-pointer ${
                    currentPage === 'home' ? 'bg-emerald-50 text-emerald-900' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  হোম
                </button>
                <button
                  type="button"
                  onClick={() => handleNavPage('success')}
                  className={`flex w-full min-h-[46px] items-center rounded-xl px-3.5 text-sm font-medium cursor-pointer ${
                    currentPage === 'success' ? 'bg-emerald-50 text-emerald-900' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  মেডিকেল ২০২৬ সাফল্য
                </button>
                <button
                  type="button"
                  onClick={() => handleNavPage('exam')}
                  className={`flex w-full min-h-[46px] items-center rounded-xl px-3.5 text-sm font-medium cursor-pointer ${
                    currentPage === 'exam' ? 'bg-emerald-50 text-emerald-900' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  অনলাইন পরীক্ষা
                </button>
              </div>

              <div className="my-4 border-t border-slate-100" />
              <p className="px-3.5 pb-2 text-xs font-medium text-slate-400">হোম পেজের সেকশনসমূহ</p>
              <div className="space-y-1">
                {SECTION_LINKS.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleScroll(link.id)}
                    className="flex w-full min-h-[46px] items-center rounded-xl px-3.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
              </div>

              <div className="my-4 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => handleNavPage('login')}
                className={`flex w-full min-h-[46px] items-center rounded-xl px-3.5 text-sm font-medium cursor-pointer ${
                  currentPage === 'login' || currentPage === 'admin'
                    ? 'bg-slate-900 text-white'
                    : 'bg-emerald-800 text-white hover:bg-emerald-900'
                }`}
              >
                লগইন
              </button>

              <div className="mt-4 px-1 sm:hidden">
                <PWAInstallButton />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile fixed bottom tab bar (thumb zone) */}
      <nav
        aria-label="মোবাইল নেভিগেশন"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => handleNavPage('home')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 cursor-pointer ${
              currentPage === 'home' && activeSection !== 'exams'
                ? 'text-emerald-800'
                : 'text-slate-500'
            }`}
          >
            <Home className="h-5 w-5" strokeWidth={currentPage === 'home' && activeSection !== 'exams' ? 2.4 : 1.8} />
            <span className="text-[11px] font-medium whitespace-nowrap">হোম</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavPage('exam')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 cursor-pointer ${
              currentPage === 'exam' ? 'text-emerald-800' : 'text-slate-500'
            }`}
          >
            <ClipboardCheck className="h-5 w-5" strokeWidth={currentPage === 'exam' ? 2.4 : 1.8} />
            <span className="text-[11px] font-medium whitespace-nowrap">পরীক্ষা</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavPage('success')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 cursor-pointer ${
              currentPage === 'success' ? 'text-emerald-800' : 'text-slate-500'
            }`}
          >
            <Award className="h-5 w-5" strokeWidth={currentPage === 'success' ? 2.4 : 1.8} />
            <span className="text-[11px] font-medium whitespace-nowrap">সাফল্য</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavPage('login')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 cursor-pointer ${
              currentPage === 'login' || currentPage === 'admin' ? 'text-emerald-800' : 'text-slate-500'
            }`}
          >
            <ShieldCheck className="h-5 w-5" strokeWidth={currentPage === 'login' || currentPage === 'admin' ? 2.4 : 1.8} />
            <span className="text-[11px] font-medium whitespace-nowrap">লগইন</span>
          </button>
        </div>
      </nav>
    </>
  );
};
