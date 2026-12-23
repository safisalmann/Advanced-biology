import React from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  Facebook,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  BATCH_SCHEDULES,
  BRAND_ASSETS,
  COACHING_CONTACT,
  COACHING_EVENTS,
  MENTOR_MESSAGE,
} from '../data/coachingData';
import { SuccessCarousel } from './SuccessCarousel';
import { ExamSection } from './ExamSection';

interface HomePageProps {
  user: User | null;
  authReady: boolean;
  onOpenSuccessPage: () => void;
  onScrollToExams: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  user,
  authReady,
  onOpenSuccessPage,
  onScrollToExams,
}) => {
  return (
    <main className="bg-slate-50">
      {/* Hero with Dr. Saqlayeen Saqib Cutout & Exact Message */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-950 to-emerald-900 text-white border-b border-emerald-900/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
          <div className="grid gap-8 lg:grid-cols-12 items-end">
            <div className="lg:col-span-7 pb-8 lg:pb-14">
              <p className="text-sm font-semibold text-amber-300 tracking-wide">
                {MENTOR_MESSAGE.slogan}
              </p>
              <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.16]">
                ডা: সাকলাইন সাকিবের <span className="text-amber-300">Advanced Biology</span>
              </h1>
              <p className="mt-2 text-sm text-emerald-200">{MENTOR_MESSAGE.role}</p>

              <p className="mt-5 text-sm sm:text-base text-slate-100/95 leading-[1.8] max-w-2xl">
                {MENTOR_MESSAGE.quote}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onScrollToExams}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 text-sm font-bold text-slate-950 hover:bg-amber-300 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
                >
                  <span>অনলাইন MCQ পরীক্ষায় অংশ নিন</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={COACHING_CONTACT.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white hover:bg-white/20 transition whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-300" />
                  <span>WhatsApp যোগাযোগ</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <img
                src={BRAND_ASSETS.mentorCutout}
                alt="ডা: সাকলাইন সাকিব — Advanced Biology পরিচালক"
                referrerPolicy="no-referrer"
                className="w-full max-w-[320px] sm:max-w-[360px] lg:max-w-[400px] h-auto object-contain object-bottom drop-shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-emerald-900 tabular-nums">১১২৯+</p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">বিগত ৮ বছরে চান্সপ্রাপ্ত ডাক্তার</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900">Smart Board</p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">মাল্টিমিডিয়া ইন্টারেক্টিভ ক্লাসরুম</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">১০০</p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">প্রশ্ন পর্যন্ত অনলাইন MCQ পরীক্ষা</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">৩ডি ভিজুয়াল</p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">সহজ ব্যাখ্যা ও স্মার্ট ট্রিক্স</p>
          </div>
        </div>
      </section>

      {/* Auto-sliding / Swipeable Medical 2026 Success right after header/hero */}
      <SuccessCarousel onViewAll={onOpenSuccessPage} />

      {/* Events Section with Real Event Poster */}
      <section id="events" className="py-16 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-emerald-800">আসন্ন আয়োজন ও নোটিশ</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">ইভেন্ট ও সেমিনার</h2>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
              <img
                src={BRAND_ASSETS.eventPoster}
                alt="Meet The Stars — Dr. Saqib's Advanced Biology ইভেন্ট পোস্টার"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain"
              />
            </div>

            <div className="lg:col-span-7 space-y-5">
              {COACHING_EVENTS.map((ev) => (
                <article
                  key={ev.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6"
                >
                  <p className="text-xs font-semibold text-emerald-800">
                    {ev.category} · <span className="tabular-nums">{ev.dateLabel}</span>
                  </p>
                  <h3 className="mt-2 text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                    {ev.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">{ev.summary}</p>
                  <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-800" />
                      <span className="tabular-nums">{ev.timeLabel}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-800" />
                      <span>{ev.location}</span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Online MCQ Exam Section */}
      <ExamSection user={user} authReady={authReady} />

      {/* Batch Time Section with Real Batch Poster */}
      <section id="batch-time" className="py-16 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-emerald-800">খুলনার সবচেয়ে প্রতিযোগিতাপূর্ণ Biology Batch</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">ব্যাচ সময়সূচি</h2>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              {/* Mobile cards */}
              <div className="grid gap-4 md:hidden">
                {BATCH_SCHEDULES.map((b) => (
                  <article key={b.id} className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900">{b.batchName}</h3>
                      <span className="text-xs font-semibold text-emerald-800 shrink-0">{b.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{b.target}</p>
                    <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs text-slate-700 space-y-1 tabular-nums">
                      <p>বার: <strong>{b.days}</strong></p>
                      <p>সময়: <strong>{b.time}</strong> · {b.room}</p>
                    </div>
                  </article>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3.5">ব্যাচ</th>
                      <th className="px-4 py-3.5">সাপ্তাহিক দিন</th>
                      <th className="px-4 py-3.5">সময়</th>
                      <th className="px-4 py-3.5">অবস্থা</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white tabular-nums">
                    {BATCH_SCHEDULES.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-900">{b.batchName}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{b.target}</p>
                        </td>
                        <td className="px-4 py-4 text-slate-700 whitespace-nowrap">{b.days}</td>
                        <td className="px-4 py-4 font-medium text-slate-900 whitespace-nowrap">{b.time}</td>
                        <td className="px-4 py-4 text-emerald-800 font-semibold whitespace-nowrap">{b.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-950 flex flex-wrap items-center justify-between gap-3">
                <span className="tabular-nums">
                  ভর্তি ও তথ্যের জন্য: <strong>{COACHING_CONTACT.phone}</strong> (স্যার) · <strong>{COACHING_CONTACT.officePhone}</strong> (অফিস)
                </span>
                <a
                  href={`tel:${COACHING_CONTACT.phoneRaw}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 text-xs font-semibold text-white hover:bg-emerald-900"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>কল করুন</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
              <img
                src={BRAND_ASSETS.batchPoster}
                alt="HSC'28 Zero Batch সময়সূচি পোস্টার — Advanced Biology"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* About Section with Mentor Portrait & 4 Pillars */}
      <section id="about" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200/80 scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 aspect-[3/4] max-w-md mx-auto">
                <img
                  src={BRAND_ASSETS.mentorPortrait}
                  alt="ডা: সাকলাইন সাকিব (Dr. Saqlayeen Saqib)"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-emerald-800">আমাদের সম্পর্কে · {MENTOR_MESSAGE.slogan}</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                {MENTOR_MESSAGE.name} ({MENTOR_MESSAGE.englishName})
              </h2>
              <p className="mt-1.5 text-sm font-medium text-slate-600">{MENTOR_MESSAGE.role}</p>

              <p className="mt-5 text-sm sm:text-base text-slate-700 leading-[1.8]">
                {MENTOR_MESSAGE.quote}
              </p>

              <div className="mt-7 grid sm:grid-cols-2 gap-4">
                {MENTOR_MESSAGE.pillars.map((pillar, idx) => (
                  <div key={pillar.title} className="rounded-2xl bg-white border border-slate-200 p-4">
                    <p className="text-xs font-semibold text-emerald-800 tabular-nums">০{idx + 1}.</p>
                    <h3 className="mt-1 text-sm font-bold text-slate-900">{pillar.title}</h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{pillar.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Social Channels Section */}
      <section id="contact" className="py-16 sm:py-20 bg-white scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-emerald-800">ভর্তি ও সহায়তা</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">যোগাযোগ ও সোশ্যাল মিডিয়া</h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                ব্যাচ সময়, ভর্তি তথ্য, ক্লাস ভিডিও কিংবা অনলাইন পরীক্ষা সংক্রান্ত যেকোনো তথ্যের জন্য সরাসরি কল করুন, WhatsApp করুন অথবা আমাদের ফেসবুক পেজে যুক্ত থাকুন।
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={COACHING_CONTACT.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={COACHING_CONTACT.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800 transition"
                >
                  <Youtube className="h-4 w-4" />
                  <span>YouTube</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                <MapPin className="h-5 w-5 text-emerald-800" />
                <h3 className="mt-3 text-sm font-bold text-slate-900">ক্যাম্পাস ঠিকানা</h3>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">{COACHING_CONTACT.address}</p>
                <a
                  href={COACHING_CONTACT.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950"
                >
                  <span>গুগল ম্যাপে দেখুন</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                <Phone className="h-5 w-5 text-emerald-800" />
                <h3 className="mt-3 text-sm font-bold text-slate-900">ফোন নম্বর</h3>
                <a
                  href={`tel:${COACHING_CONTACT.phoneRaw}`}
                  className="mt-1 block text-base font-bold text-slate-900 tabular-nums hover:text-emerald-800"
                >
                  {COACHING_CONTACT.phone} <span className="text-xs font-normal text-slate-500">(স্যার)</span>
                </a>
                <a
                  href={`tel:${COACHING_CONTACT.officePhoneRaw}`}
                  className="mt-1 block text-sm font-semibold text-slate-800 tabular-nums hover:text-emerald-800"
                >
                  {COACHING_CONTACT.officePhone} <span className="text-xs font-normal text-slate-500">(অফিস)</span>
                </a>
                <p className="mt-3 text-xs text-slate-500">{COACHING_CONTACT.officeHours}</p>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:col-span-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Facebook className="h-5 w-5 text-blue-700" />
                    <span>Facebook ও WhatsApp কমিউনিটি</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Advanced Biology পেজ (WhatsApp সংযুক্ত), ডা: সাকলাইন সাকিবের প্রোফাইল ও YouTube চ্যানেল।
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <a
                    href={COACHING_CONTACT.fbPageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    <Facebook className="h-3.5 w-3.5 text-blue-700" />
                    <span>Advanced Biology পেজ</span>
                  </a>
                  <a
                    href={COACHING_CONTACT.fbMentorUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    <Facebook className="h-3.5 w-3.5 text-blue-700" />
                    <span>Saqlayeen Saqib</span>
                  </a>
                  <a
                    href={COACHING_CONTACT.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-700" />
                    <span>WhatsApp পেজ মেসেজ</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
