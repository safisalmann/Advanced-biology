import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { MEDICAL_2026_STUDENTS } from '../data/coachingData';

interface SuccessCarouselProps {
  onViewAll: () => void;
  compactHeader?: boolean;
}

export const SuccessCarousel: React.FC<SuccessCarouselProps> = ({
  onViewAll,
  compactHeader = false,
}) => {
  const slides = MEDICAL_2026_STUDENTS.filter((s) => s.featured && s.image);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const pointerStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerStartX.current = e.clientX;
    setPaused(true);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (pointerStartX.current !== null) {
      const delta = e.clientX - pointerStartX.current;
      if (delta > 45) goPrev();
      else if (delta < -45) goNext();
    }
    pointerStartX.current = null;
    setPaused(false);
  };

  return (
    <section
      aria-label="মেডিকেল ২০২৬ সাফল্য"
      className="py-12 sm:py-16 bg-white border-b border-slate-200/70"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-emerald-800">DMC Scholar · Advanced Biology</p>
            <h2 className={`${compactHeader ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'} font-bold text-slate-900 mt-1`}>
              মেডিকেল ২০২৬ সাফল্যের মুহূর্ত
            </h2>
          </div>
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>সকল সাফল্যের ছবি দেখুন ({MEDICAL_2026_STUDENTS.length})</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div
          className="relative overflow-hidden rounded-3xl bg-slate-950 select-none touch-pan-y"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStartX.current = null;
            setPaused(false);
          }}
        >
          <div
            className="flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          >
            {slides.map((student) => (
              <article key={student.id} className="relative min-w-full">
                <div className="grid lg:grid-cols-12 items-stretch bg-slate-950">
                  <div className="relative lg:col-span-7 h-[360px] sm:h-[440px] lg:h-[480px] bg-slate-900 flex items-center justify-center overflow-hidden">
                    <img
                      src={student.image}
                      alt={`${student.name} — ${student.college}`}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8 lg:p-10 text-white bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
                    <div>
                      <p className="text-xs font-medium text-emerald-300">
                        {student.meritPosition}
                      </p>
                      <h3 className="mt-2.5 text-xl sm:text-2xl lg:text-3xl font-bold leading-snug">
                        {student.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-300">{student.college}</p>
                      <p className="mt-5 text-sm sm:text-base text-slate-200 leading-relaxed">
                        {student.quote}
                      </p>
                    </div>
                    <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                      <span>{student.batch}</span>
                      <span className="tabular-nums font-medium text-emerald-300">
                        {activeIndex + 1} / {slides.length}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Prev / Next Controls */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="আগের ছবি"
            className="absolute left-3 top-[160px] sm:top-[200px] lg:top-1/2 lg:-translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-900 hover:bg-white shadow-md transition cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="পরের ছবি"
            className="absolute right-3 top-[160px] sm:top-[200px] lg:top-1/2 lg:-translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-slate-900 hover:bg-white shadow-md transition cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Slide indicators */}
        <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`স্লাইড ${idx + 1}: ${s.name}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex ? 'w-8 bg-emerald-800' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
