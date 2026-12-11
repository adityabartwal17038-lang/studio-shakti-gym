import { useState } from 'react';
import { X } from 'lucide-react';
import { GALLERY_ITEMS, GalleryItem } from '../data/studioCatalog';
import { RevealBlock } from './MotionPrimitives';

const GALLERY_FILTERS: Array<'All' | GalleryItem['category']> = [
  'All',
  'Interior',
  'Equipment',
  'Trainers',
  'Activities',
  'Transformations',
];

export function GallerySection() {
  const [filter, setFilter] = useState<'All' | GalleryItem['category']>('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const visible =
    filter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === filter);

  return (
    <section id="gallery" className="bg-[#FFFFFF] text-[#28352B] py-24 lg:py-32 border-t border-[#DAD7CD]">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12 space-y-12">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#344E41] font-medium">
              05 · Sanctuary Gallery
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-[#28352B] text-balance">
              Light, limestone, and{' '}
              <span className="italic font-normal text-[#344E41]">verified transformations.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#F5F1E8] border border-[#DAD7CD]">
            {GALLERY_FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  filter === cat
                    ? 'bg-[#344E41] text-[#F5F1E8]'
                    : 'text-[#28352B]/75 hover:text-[#28352B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </RevealBlock>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visible.map((item, idx) => (
            <RevealBlock
              key={item.id}
              delay={Math.min(idx * 0.04, 0.25)}
              className={idx === 0 && filter === 'All' ? 'sm:col-span-2 lg:row-span-2' : ''}
            >
              <button
                type="button"
                onClick={() => setLightbox(item)}
                className="group relative h-full w-full text-left rounded-2xl overflow-hidden bg-[#DAD7CD] border border-[#DAD7CD] cursor-pointer block"
              >
                <div className={idx === 0 && filter === 'All' ? 'h-full min-h-[320px] lg:min-h-[520px]' : 'aspect-[4/3]'}>
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#28352B]/85 via-[#28352B]/20 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-[#F5F1E8]">
                  <p className="text-[11px] tracking-[0.16em] uppercase text-[#A3B18A]">
                    {item.category}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl mt-0.5">{item.title}</h3>
                  {item.metric && (
                    <p className="text-xs font-mono text-[#DAD7CD] mt-1">{item.metric}</p>
                  )}
                </div>
              </button>
            </RevealBlock>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/80 backdrop-blur-sm p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full rounded-2xl bg-[#F5F1E8] overflow-hidden border border-[#DAD7CD] shadow-2xl"
          >
            <div className="relative aspect-[16/10] w-full bg-[#DAD7CD]">
              <img
                src={lightbox.image}
                alt={lightbox.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                aria-label="Close gallery preview"
                onClick={() => setLightbox(null)}
                className="absolute top-4 right-4 h-10 w-10 rounded-full bg-[#28352B]/80 text-[#F5F1E8] flex items-center justify-center hover:bg-[#28352B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-2">
              <p className="text-xs tracking-[0.18em] uppercase text-[#344E41]">{lightbox.category}</p>
              <h3 className="font-display text-3xl text-[#28352B]">{lightbox.title}</h3>
              <p className="text-sm text-[#28352B]/80 leading-relaxed">{lightbox.caption}</p>
              {lightbox.metric && (
                <p className="font-mono text-xs text-[#344E41] pt-1">{lightbox.metric}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
