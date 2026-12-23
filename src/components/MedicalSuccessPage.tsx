import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MEDICAL_2026_STUDENTS } from '../data/coachingData';
import { SuccessCarousel } from './SuccessCarousel';

interface MedicalSuccessPageProps {
  onBackHome: () => void;
  onGoExams: () => void;
}

export const MedicalSuccessPage: React.FC<MedicalSuccessPageProps> = ({
  onBackHome,
  onGoExams,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 pb-20 lg:pb-12">
      {/* Page Hero */}
      <section className="bg-emerald-950 text-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm text-emerald-200 hover:text-white transition-colors cursor-pointer mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>হোম পেজে ফিরে যান</span>
          </button>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium text-emerald-300">
                ডা: সাকলাইন সাকিব · DMC Scholar, খুলনা
              </p>
              <h1 className="mt-2 text-3xl sm:text-5xl font-bold leading-tight">
                মেডিকেল ২০২৬ সাফল্য গ্যালারি
              </h1>
              <p className="mt-4 max-w-2xl text-base text-emerald-100/90 leading-relaxed">
                বেসিক কনসেপ্ট, ৩ডি ভিজুয়াল প্রেজেন্টেশন, স্মার্ট বোর্ড ক্লাস এবং নিয়মিত MCQ অনুশীলনের মাধ্যমে Advanced Biology-এর শিক্ষার্থীদের সাফল্যের উজ্জ্বল মুহূর্ত।
              </p>
            </div>
            <div className="lg:col-span-4 grid grid-cols-2 gap-4 pt-4 lg:pt-0 border-t border-white/15 lg:border-t-0">
              <div>
                <p className="text-3xl font-bold tabular-nums">১১২৯+</p>
                <p className="mt-1 text-xs text-emerald-200">বিগত ৮ বছরে ডাক্তার</p>
              </div>
              <div>
                <p className="text-3xl font-bold tabular-nums">{MEDICAL_2026_STUDENTS.length}</p>
                <p className="mt-1 text-xs text-emerald-200">২০২৬ গ্যালারির মুহূর্ত</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Auto-sliding Featured Showcase */}
      <SuccessCarousel
        compactHeader
        onViewAll={() => {
          document.getElementById('achievers-grid')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* All 9 Authentic Photos Grid */}
      <section id="achievers-grid" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <p className="text-xs font-semibold text-emerald-800">Advanced Biology · খুলনা</p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
            সংবর্ধনা ও পুরস্কার বিতরণের সকল ছবি
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MEDICAL_2026_STUDENTS.map((student) => (
            <article
              key={student.id}
              className="flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200"
            >
              <div className="aspect-[4/4] w-full bg-slate-950 overflow-hidden flex items-center justify-center">
                <img
                  src={student.image}
                  alt={`${student.name} — ${student.college}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-medium text-emerald-800">{student.meritPosition}</p>
                <h3 className="mt-1.5 text-lg font-bold text-slate-900">{student.name}</h3>
                <p className="mt-0.5 text-sm text-slate-600">{student.college}</p>
                <p className="mt-3 text-sm text-slate-700 leading-relaxed flex-1">
                  {student.quote}
                </p>
                <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                  {student.batch}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Next step CTA */}
        <div className="mt-14 rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
              আপনার মেডিকেল প্রস্তুতি যাচাই করতে চান?
            </h3>
            <p className="mt-2 text-sm text-slate-600 max-w-xl leading-relaxed">
              আমাদের লাইভ অনলাইন MCQ পরীক্ষায় অংশ নিন, সময়সীমা ও নেগেটিভ মার্কিংসহ নিজেকে প্রস্তুত করুন।
            </p>
          </div>
          <button
            type="button"
            onClick={onGoExams}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 text-sm font-semibold text-white hover:bg-emerald-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>অনলাইন পরীক্ষায় যান</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
