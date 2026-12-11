import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { GYM_SERVICES, GymService } from '../data/studioCatalog';
import { RevealBlock } from './MotionPrimitives';

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string) => void;
}

const CATEGORIES: Array<'All' | GymService['category']> = [
  'All',
  'Strength',
  'Conditioning',
  'Transformation',
  'Coaching',
];

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | GymService['category']>('All');

  const visibleServices =
    activeCategory === 'All'
      ? GYM_SERVICES
      : GYM_SERVICES.filter((srv) => srv.category === activeCategory);

  return (
    <section id="services" className="bg-[#FFFFFF] text-[#28352B] py-24 lg:py-32 border-t border-[#DAD7CD]">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12 space-y-14">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#344E41] font-medium">
              02 · Club Disciplines
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-[#28352B] text-balance">
              Ten curated pathways to{' '}
              <span className="italic font-normal text-[#344E41]">measurable capability.</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter gym services by category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#F5F1E8] border border-[#DAD7CD]"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#344E41] text-[#F5F1E8] shadow-sm'
                    : 'text-[#28352B]/75 hover:text-[#28352B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleServices.map((service, idx) => (
            <RevealBlock
              key={service.id}
              delay={Math.min(idx * 0.04, 0.25)}
              className={idx === 0 && activeCategory === 'All' ? 'lg:col-span-2' : ''}
            >
              <div className="group h-full rounded-2xl bg-[#F5F1E8]/65 border border-[#DAD7CD] p-7 flex flex-col justify-between transition-all duration-300 hover:bg-[#F5F1E8] hover:border-[#A3B18A]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-[#344E41]">
                      <span className="font-mono tabular-nums">{service.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{service.duration}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      aria-label={`Inquire about ${service.title}`}
                      className="h-9 w-9 rounded-full border border-[#DAD7CD] bg-white flex items-center justify-center text-[#344E41] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[#344E41] group-hover:text-[#F5F1E8] cursor-pointer shrink-0"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="font-display text-3xl text-[#28352B]">{service.title}</h3>
                  <p className="text-sm text-[#28352B]/80 leading-relaxed">{service.summary}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#DAD7CD]/80 flex items-center justify-between gap-4">
                  <p className="text-xs text-[#344E41] font-medium">
                    Outcome: <span className="font-normal text-[#28352B]/75">{service.outcome}</span>
                  </p>
                </div>
              </div>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
