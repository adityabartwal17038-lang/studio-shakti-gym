import { useState } from 'react';
import { X } from 'lucide-react';
import { GYM_EQUIPMENT, EquipmentItem } from '../data/studioCatalog';
import { RevealBlock, TiltCard } from './MotionPrimitives';

function EquipmentBlueprintSvg({ code, name }: { code: string; name: string }) {
  return (
    <div className="relative h-full w-full bg-gradient-to-br from-[#F5F1E8] via-[#DAD7CD]/55 to-[#A3B18A]/25 flex flex-col items-center justify-center p-6">
      <svg
        viewBox="0 0 220 140"
        className="w-44 h-28 text-[#344E41]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <rect x="24" y="18" width="172" height="104" rx="8" strokeOpacity="0.25" strokeDasharray="4 4" />
        <line x1="56" y1="110" x2="56" y2="28" />
        <line x1="164" y1="110" x2="164" y2="28" />
        <line x1="42" y1="110" x2="178" y2="110" strokeWidth="2.5" />
        <line x1="48" y1="54" x2="172" y2="54" strokeWidth="2.2" />
        <rect x="34" y="42" width="10" height="24" rx="2" fill="#A3B18A" fillOpacity="0.35" />
        <rect x="176" y="42" width="10" height="24" rx="2" fill="#A3B18A" fillOpacity="0.35" />
        <path d="M84 110 L96 78 L124 78 L136 110" strokeOpacity="0.7" />
        <circle cx="110" cy="54" r="6" fill="#344E41" fillOpacity="0.2" />
      </svg>
      <div className="mt-2 text-center">
        <span className="font-mono text-[11px] tracking-widest text-[#344E41]">{code}</span>
        <p className="font-display text-lg text-[#28352B] mt-0.5">{name}</p>
      </div>
    </div>
  );
}

export function EquipmentSection() {
  const [selected, setSelected] = useState<EquipmentItem | null>(null);
  const [zoneFilter, setZoneFilter] = useState<string>('All');

  const zones = ['All', 'Free Weights', 'Plate & Cable Suite', 'Cardio Pavilion', 'Functional Atelier'];
  const items =
    zoneFilter === 'All'
      ? GYM_EQUIPMENT
      : GYM_EQUIPMENT.filter((eq) => eq.zone === zoneFilter);

  return (
    <section id="equipment" className="bg-[#F5F1E8] text-[#28352B] py-24 lg:py-32 border-t border-[#DAD7CD]">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12 space-y-12">
        <RevealBlock className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#344E41] font-medium">
              03 · Equipment Architecture
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-[#28352B] text-balance">
              Calibrated steel, walnut &amp;{' '}
              <span className="italic font-normal text-[#344E41]">biomechanical craft.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-[#DAD7CD]">
            {zones.map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoneFilter(z)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  zoneFilter === z
                    ? 'bg-[#344E41] text-[#F5F1E8]'
                    : 'text-[#28352B]/75 hover:text-[#28352B]'
                }`}
              >
                {z}
              </button>
            ))}
          </div>
        </RevealBlock>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item, idx) => (
            <RevealBlock key={item.id} delay={Math.min(idx * 0.04, 0.25)}>
              <TiltCard
                onClick={() => setSelected(item)}
                className="group h-full rounded-2xl bg-white border border-[#DAD7CD] overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#DAD7CD]/40">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={`${item.name} at Studio Shakti`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <EquipmentBlueprintSvg code={item.blueprintCode} name={item.name} />
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#344E41] mb-1.5">
                      <span className="font-mono tabular-nums">{item.blueprintCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.zone}</span>
                    </div>
                    <h3 className="font-display text-2xl text-[#28352B]">{item.name}</h3>
                    <p className="text-sm text-[#28352B]/75 mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#DAD7CD]/70 flex items-center justify-between text-xs text-[#28352B]/70">
                    <span className="truncate">{item.spec}</span>
                    <span className="text-[#344E41] font-medium shrink-0 ml-2">Inspect</span>
                  </div>
                </div>
              </TiltCard>
            </RevealBlock>
          ))}
        </div>
      </div>

      {/* Equipment Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/65 backdrop-blur-sm p-4"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full rounded-2xl bg-[#F5F1E8] border border-[#DAD7CD] overflow-hidden shadow-2xl"
          >
            <div className="relative aspect-[16/10] w-full bg-[#DAD7CD]/40">
              {selected.image ? (
                <img
                  src={selected.image}
                  alt={selected.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <EquipmentBlueprintSvg code={selected.blueprintCode} name={selected.name} />
              )}
              <button
                type="button"
                aria-label="Close equipment modal"
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 h-10 w-10 rounded-full bg-[#28352B]/80 text-[#F5F1E8] flex items-center justify-center hover:bg-[#28352B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-7 space-y-4">
              <div className="flex items-center gap-2 text-xs text-[#344E41]">
                <span className="font-mono">{selected.blueprintCode}</span>
                <span aria-hidden="true">·</span>
                <span>{selected.zone}</span>
              </div>
              <h3 className="font-display text-3xl text-[#28352B]">{selected.name}</h3>
              <p className="text-sm text-[#28352B]/80 leading-relaxed">{selected.description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#DAD7CD] text-xs">
                <div>
                  <span className="text-[#28352B]/60 block mb-0.5">Target Focus</span>
                  <span className="font-medium text-[#28352B]">{selected.muscleFocus}</span>
                </div>
                <div>
                  <span className="text-[#28352B]/60 block mb-0.5">Engineering Spec</span>
                  <span className="font-mono text-[#344E41]">{selected.spec}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
