import React from 'react';
import { Facebook, MessageCircle, Youtube } from 'lucide-react';
import type { AppPage } from '../types';
import { BRAND_ASSETS, COACHING_CONTACT } from '../data/coachingData';

interface FooterProps {
  onNavigatePage: (page: AppPage) => void;
  onScrollToSection: (sectionId: string) => void;
}

const POWERED_BY_TECH = [
  {
    name: 'HTML',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path fill="#E34F26" d="M3 2l1.6 18L12 22l7.4-2L21 2H3z" />
        <path fill="#EF652A" d="M12 3.7v16.6l6-1.6L19.3 3.7H12z" />
        <path fill="#FFFFFF" d="M12 11.4H8.8l-.2-2.2H12V7H6.2l.6 6.6H12v-2.2zm0 5.4l-2.6-.7-.2-1.8H7l.3 3.5L12 19.1v-2.3z" />
        <path fill="#EBEBEB" d="M12 11.4v2.2h2.9l-.3 2.5-2.6.7v2.3l4.7-1.3.6-6.4H12zm0-4.4v2.2h5.5l.2-2.2H12z" />
      </svg>
    ),
  },
  {
    name: 'CSS',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path fill="#1572B6" d="M3 2l1.6 18L12 22l7.4-2L21 2H3z" />
        <path fill="#33A9DC" d="M12 3.7v16.6l6-1.6L19.3 3.7H12z" />
        <path fill="#FFFFFF" d="M12 11.4H8.8l-.2-2.2H12V7H6.2l.2 2.2.2 2.2.2 2.2H12v-2.2zm0 5.4l-2.6-.7-.2-1.8H7l.3 3.5L12 19.1v-2.3z" />
        <path fill="#EBEBEB" d="M12 11.4v2.2h2.9l-.3 2.5-2.6.7v2.3l4.7-1.3.6-6.4H12zm0-4.4v2.2h5.5l.2-2.2H12z" />
      </svg>
    ),
  },
  {
    name: 'JavaScript',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="2" fill="#F7DF1E" />
        <path
          fill="#0F172A"
          d="M12.6 16.9c.3.6.7 1.1 1.5 1.1.7 0 1.2-.3 1.2-1.3V11h1.7v5.8c0 1.9-1.1 2.8-2.8 2.8-1.5 0-2.4-.8-2.9-1.8l1.3-.9zm-5.2.1c.3.5.6.9 1.2.9.6 0 1-.3 1-1.1V11h1.7v5.9c0 1.8-1 2.7-2.6 2.7-1.4 0-2.2-.7-2.6-1.6l1.3-1z"
        />
      </svg>
    ),
  },
  {
    name: 'Vercel',
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
        <path fill="#0F172A" d="M12 4l9 16H3L12 4z" />
      </svg>
    ),
  },
  {
    name: 'Git',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          fill="#F05032"
          d="M21.6 11.1L12.9 2.4a1.3 1.3 0 00-1.8 0L9.2 4.3l2.3 2.3a1.5 1.5 0 011.9 1.9l2.2 2.2a1.5 1.5 0 11-.9.9l-2.1-2.1v5.4a1.5 1.5 0 11-1.2 0V9.4a1.5 1.5 0 01-.8-2L8.3 5.1 2.4 11a1.3 1.3 0 000 1.9l8.7 8.7a1.3 1.3 0 001.8 0l8.7-8.7a1.3 1.3 0 000-1.8z"
        />
      </svg>
    ),
  },
  {
    name: 'Firebase',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path fill="#FFA000" d="M5.2 17.5L8.2 4.1c.1-.5.8-.6 1.1-.1l2.7 5-6.8 8.5z" />
        <path fill="#F57C00" d="M5.2 17.5L13.9 9l2.4 4.4-11.1 4.1z" />
        <path fill="#FFCA28" d="M18.8 17.5l-1.9-11.7c-.1-.5-.7-.7-1.1-.3L5.2 17.5l6.4 3.6c.4.2.9.2 1.3 0l5.9-3.6z" />
      </svg>
    ),
  },
];

export const Footer: React.FC<FooterProps> = ({ onNavigatePage, onScrollToSection }) => {
  return (
    <footer className="border-t border-slate-200 bg-white pb-16 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <img
                src={BRAND_ASSETS.logo}
                alt="Advanced Biology"
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-lg object-cover bg-black"
              />
              <div>
                <span className="font-display text-lg font-bold text-slate-900 block leading-tight">
                  {COACHING_CONTACT.brandName}
                </span>
                <span className="text-xs font-medium text-emerald-800">{COACHING_CONTACT.tagline}</span>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-sm">
              {COACHING_CONTACT.mentorName}-এর তত্ত্বাবধানে HSC ও মেডিকেল ভর্তি প্রস্তুতির নির্ভরযোগ্য বায়োলজি কোচিং, খুলনা।
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href={COACHING_CONTACT.fbPageUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Advanced Biology Facebook Page"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-blue-700 hover:bg-blue-50"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={COACHING_CONTACT.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-emerald-700 hover:bg-emerald-50"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={COACHING_CONTACT.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-rose-700 hover:bg-rose-50"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">দ্রুত নেভিগেশন</h3>
            <div className="mt-3 grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-600">
              <button type="button" onClick={() => onNavigatePage('home')} className="text-left hover:text-emerald-800 cursor-pointer">
                হোম
              </button>
              <button type="button" onClick={() => onNavigatePage('success')} className="text-left hover:text-emerald-800 cursor-pointer">
                মেডিকেল ২০২৬ সাফল্য
              </button>
              <button type="button" onClick={() => onScrollToSection('events')} className="text-left hover:text-emerald-800 cursor-pointer">
                ইভেন্ট
              </button>
              <button type="button" onClick={() => onScrollToSection('exams')} className="text-left hover:text-emerald-800 cursor-pointer">
                অনলাইন পরীক্ষা
              </button>
              <button type="button" onClick={() => onScrollToSection('batch-time')} className="text-left hover:text-emerald-800 cursor-pointer">
                ব্যাচ সময়সূচি
              </button>
              <button type="button" onClick={() => onScrollToSection('about')} className="text-left hover:text-emerald-800 cursor-pointer">
                আমাদের সম্পর্কে
              </button>
              <button type="button" onClick={() => onScrollToSection('contact')} className="text-left hover:text-emerald-800 cursor-pointer">
                যোগাযোগ
              </button>
              <button type="button" onClick={() => onNavigatePage('admin')} className="text-left hover:text-emerald-800 cursor-pointer">
                অ্যাডমিন প্যানেল
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">যোগাযোগ</h3>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">{COACHING_CONTACT.address}</p>
            <p className="mt-2 text-sm font-semibold text-slate-900 tabular-nums">
              {COACHING_CONTACT.phone} <span className="text-xs font-normal text-slate-500">(স্যার)</span>
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-700 tabular-nums">
              {COACHING_CONTACT.officePhone} <span className="text-xs font-normal text-slate-500">(অফিস)</span>
            </p>
            <p className="mt-1.5 text-xs text-slate-500">{COACHING_CONTACT.officeHours}</p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-100 pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <p>© ২০২৬ Advanced Biology · খুলনা। সর্বস্বত্ব সংরক্ষিত।</p>
          <p>{COACHING_CONTACT.tagline}</p>
        </div>
      </div>

      {/* Extra small Powered By footer with tech logos */}
      <div className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-slate-500">
          <span className="font-medium text-slate-600">Powered by</span>
          {POWERED_BY_TECH.map((item) => (
            <span key={item.name} className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
              {item.svg}
              <span>{item.name}</span>
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
};
