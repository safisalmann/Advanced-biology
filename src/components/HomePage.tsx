import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ClipboardCheck,
  Clock,
  ExternalLink,
  Facebook,
  MapPin,
  MessageCircle,
  Phone,
  X,
  Youtube,
} from 'lucide-react';
import type { CoachingEvent } from '../types';
import {
  BATCH_SCHEDULES,
  BRAND_ASSETS,
  COACHING_CONTACT,
  COACHING_EVENTS,
  MENTOR_MESSAGE,
} from '../data/coachingData';
import { SuccessCarousel } from './SuccessCarousel';

interface HomePageProps {
  onOpenSuccessPage: () => void;
  onOpenExamPage: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onOpenSuccessPage,
  onOpenExamPage,
}) => {
  const [activeEvent, setActiveEvent] = useState<CoachingEvent | null>(null);
  const featuredEvent = COACHING_EVENTS[0];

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
                  onClick={onOpenExamPage}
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

      {/* Auto-sliding / Swipeable Medical 2026 Success */}
      <SuccessCarousel onViewAll={onOpenSuccessPage} />

      {/* Events Section: Only Meet The Stars, clicking photo opens full details modal */}
      {featuredEvent && (
        <section id="events" className="py-16 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-emerald-800">আসন্ন আয়োজন ও নোটিশ</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">ইভেন্ট ও সেমিনার</h2>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
              <button
                type="button"
                onClick={() => setActiveEvent(featuredEvent)}
                className="lg:col-span-5 group relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
              >
                <img
                  src={featuredEvent.posterImage || BRAND_ASSETS.eventPoster}
                  alt={`${featuredEvent.title} — বিস্তারিত দেখতে ক্লিক করুন`}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="bg-slate-900/90 px-4 py-3 text-center text-xs sm:text-sm font-semibold text-white">
                  ছবিতে ক্লিক করে ইভেন্টের সম্পূর্ণ বিবরণ দেখুন →
                </div>
              </button>

              <div className="lg:col-span-7">
                <article className="rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-7">
                  <p className="text-xs font-semibold text-emerald-800">
                    {featuredEvent.category} · <span className="tabular-nums">{featuredEvent.dateLabel}</span>
                  </p>
                  <h3 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                    {featuredEvent.title}
                  </h3>
                  {featuredEvent.subtitle && (
                    <p className="mt-1.5 text-sm font-medium text-slate-600">{featuredEvent.subtitle}</p>
                  )}
                  <p className="mt-3 text-sm text-slate-700 leading-relaxed">{featuredEvent.summary}</p>

                  <div className="mt-5 pt-4 border-t border-slate-200/80 flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-700">
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 shrink-0 text-emerald-800" />
                      <span className="tabular-nums">{featuredEvent.timeLabel}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 shrink-0 text-emerald-800" />
                      <span>{featuredEvent.location}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveEvent(featuredEvent)}
                    className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white hover:bg-emerald-900 transition cursor-pointer"
                  >
                    <span>সম্পূর্ণ তথ্য, অতিথি ও চান্সপ্রাপ্তদের তালিকা দেখুন</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </article>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Online MCQ Exam CTA Section (Links to dedicated Single-Page Exam) */}
      <section id="exams" className="py-14 sm:py-16 bg-emerald-950 text-white scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
              <ClipboardCheck className="h-4 w-4" />
              <span>লাইভ মূল্যায়ন পোর্টাল</span>
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">অনলাইন MCQ পরীক্ষা পোর্টাল</h2>
            <p className="mt-2 text-sm text-emerald-100/90 leading-relaxed">
              সকল প্রশ্ন এক পেজে দিয়ে নির্ধারিত সময়ের মধ্যে পরীক্ষা সম্পন্ন করুন। নেগেটিভ মার্কিং, তাৎক্ষণিক স্কোর ব্রেকডাউন ও ব্যাখ্যাসহ উত্তরপত্র দেখার সুবিধা রয়েছে।
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenExamPage}
            className="inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 text-sm font-bold text-slate-950 hover:bg-amber-300 transition cursor-pointer whitespace-nowrap"
          >
            <span>পরীক্ষা পেজে প্রবেশ করুন</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Batch Time Section (Poster removed) */}
      <section id="batch-time" className="py-16 sm:py-20 bg-white border-b border-slate-200/80 scroll-mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-emerald-800">খুলনার সবচেয়ে প্রতিযোগিতাপূর্ণ Biology Batch</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">ব্যাচ সময়সূচি</h2>
          </div>

          <div className="mt-8">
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
                    <th className="px-4 py-3.5">ক্যাম্পাস</th>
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
                      <td className="px-4 py-4 text-slate-600 whitespace-nowrap">{b.room}</td>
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
        </div>
      </section>

      {/* Contact & Social Channels Section */}
      <section id="contact" className="py-16 sm:py-20 bg-slate-50 scroll-mt-16">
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
              <div className="rounded-2xl bg-white border border-slate-200 p-5">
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

              <div className="rounded-2xl bg-white border border-slate-200 p-5">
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

              <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:col-span-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    <Facebook className="h-3.5 w-3.5 text-blue-700" />
                    <span>Advanced Biology পেজ</span>
                  </a>
                  <a
                    href={COACHING_CONTACT.fbMentorUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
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

      {/* Event Details Modal with BOTH Event 1 Posters & Full Transcribed Data */}
      {activeEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6"
          onClick={() => setActiveEvent(null)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur px-5 sm:px-7 py-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-emerald-800">{activeEvent.category}</p>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 truncate">{activeEvent.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                aria-label="বিস্তারিত বন্ধ করুন"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 space-y-8">
              {/* Both Posters */}
              <div className="grid gap-4 sm:grid-cols-2">
                {activeEvent.posterImage && (
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <img
                      src={activeEvent.posterImage}
                      alt={activeEvent.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-contain"
                    />
                  </div>
                )}
                {activeEvent.detailImage && (
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <img
                      src={activeEvent.detailImage}
                      alt="Meet The Stars অতিথি ও চান্সপ্রাপ্ত শিক্ষার্থীদের পোস্টার"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Time & Venue */}
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 sm:p-5 text-sm text-emerald-950">
                <p className="font-semibold">
                  {activeEvent.dateLabel} · {activeEvent.timeLabel} · {activeEvent.location}
                </p>
                {activeEvent.subtitle && <p className="mt-1 text-emerald-900/90">{activeEvent.subtitle}</p>}
              </div>

              {/* MCQ Syllabus & Prizes */}
              {(activeEvent.mcqTopics || activeEvent.prizes) && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {activeEvent.mcqTopics && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                      <h4 className="text-sm font-bold text-slate-900">MCQ পরীক্ষার সিলেবাস</h4>
                      <ul className="mt-3 space-y-2 text-sm text-slate-700">
                        {activeEvent.mcqTopics.map((item) => (
                          <li key={item.batch}>
                            <strong className="text-slate-900">{item.batch}:</strong> {item.syllabus}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {activeEvent.prizes && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                      <h4 className="text-sm font-bold text-slate-900">পুরস্কার ও সম্মাননা</h4>
                      <ul className="mt-3 space-y-1.5 text-sm text-slate-700 tabular-nums">
                        {activeEvent.prizes.map((p) => (
                          <li key={p}>• {p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Guests */}
              {activeEvent.guests && (
                <div>
                  <h4 className="text-base font-bold text-slate-900 mb-3">অতিথি ও মেন্টরবৃন্দ</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeEvent.guests.map((g) => (
                      <div
                        key={g.name}
                        className={`rounded-2xl border p-4 ${
                          g.isChiefGuest
                            ? 'bg-amber-50/70 border-amber-300'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <p className="text-xs font-semibold text-emerald-800">{g.role}</p>
                        <p className="mt-1 text-base font-bold text-slate-900">{g.name}</p>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">{g.credentials}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 18 Dhaka Medical Achievers */}
              {activeEvent.achievers && (
                <div>
                  <h4 className="text-base font-bold text-slate-900 mb-3">
                    ২০২৬-২৭ সেশনে ঢাকা মেডিকেলে চান্সপ্রাপ্ত শিক্ষার্থীদের একাংশ ({activeEvent.achievers.length} জন)
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 tabular-nums">
                    {activeEvent.achievers.map((st) => (
                      <div
                        key={`${st.merit}-${st.name}`}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                      >
                        <p className="text-xs font-bold text-emerald-800">জাতীয় মেধায় {st.merit}</p>
                        <p className="text-sm font-semibold text-slate-900 leading-snug">{st.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Poster Contacts */}
              {activeEvent.contacts && (
                <div className="rounded-2xl bg-slate-900 text-white p-5 text-sm space-y-1 tabular-nums">
                  <p className="font-bold text-amber-300">যোগাযোগ ও ঠিকানা</p>
                  {activeEvent.contacts.map((c) => (
                    <p key={c} className="text-slate-100">{c}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
