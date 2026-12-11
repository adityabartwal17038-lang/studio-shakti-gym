import { RevealBlock, TiltCard } from './MotionPrimitives';
import { STUDIO_IMAGES, STUDIO_TRAINERS } from '../data/studioCatalog';

const PHILOSOPHY_PILLARS = [
  {
    index: '01',
    title: 'Biomechanical Precision',
    body: 'Every program begins with joint mobility, posture screening, and calibrated progressive overload tailored to your frame.',
  },
  {
    index: '02',
    title: 'Restorative Architecture',
    body: 'Natural limestone, diffused daylight, and acoustic sage paneling lower cortisol before your first warm-up set.',
  },
  {
    index: '03',
    title: 'Uncrowded Sanctuary',
    body: 'Capped membership intake guarantees immediate access to calibrated competition barbells, racks, and turf bays.',
  },
  {
    index: '04',
    title: 'Integrated Nutrition',
    body: 'Training and whole-food nutrition protocols live inside one unified member portal guided by your coach.',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="bg-[#F5F1E8] text-[#28352B] py-24 lg:py-32 border-t border-[#DAD7CD]">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12 space-y-24">
        {/* Editorial Intro Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <RevealBlock className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <p className="text-xs tracking-[0.2em] uppercase text-[#344E41] font-medium">
                01 · About Studio Shakti
              </p>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.02] text-[#28352B] text-balance">
                A sanctuary where calm focus builds{' '}
                <span className="italic font-normal text-[#344E41]">unshakeable strength.</span>
              </h2>
              <p className="text-base text-[#28352B]/80 leading-relaxed max-w-xl">
                Born from the belief that serious athletic conditioning belongs in spaces of beauty
                and quiet intention, STUDIO SHAKTI replaces harsh fluorescent gyms with sunlit
                travertine halls, natural greenery, and world-class coaching.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#DAD7CD]">
              <div>
                <h3 className="font-display text-2xl text-[#28352B] mb-2">Our Mission</h3>
                <p className="text-sm text-[#28352B]/75 leading-relaxed">
                  To deliver evidence-based strength, conditioning, and nutrition coaching in a
                  restorative environment that respects both longevity and peak human performance.
                </p>
              </div>
              <div>
                <h3 className="font-display text-2xl text-[#28352B] mb-2">Our Vision</h3>
                <p className="text-sm text-[#28352B]/75 leading-relaxed">
                  To set the benchmark for luxury wellness clubs across India—where physical power
                  and mental stillness reinforce one another daily.
                </p>
              </div>
            </div>
          </RevealBlock>

          <RevealBlock delay={0.1} className="lg:col-span-6">
            <div className="group relative h-full min-h-[420px] overflow-hidden rounded-2xl bg-[#DAD7CD]">
              <img
                src={STUDIO_IMAGES.courtyard}
                alt="Studio Shakti limestone courtyard and olive recovery lounge"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#28352B]/75 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-[#F5F1E8]">
                <p className="text-xs tracking-[0.18em] uppercase text-[#DAD7CD] mb-1">
                  Atmosphere &amp; Facilities
                </p>
                <p className="font-display text-2xl">
                  14,000 sq ft of limestone strength galleries, botanical cardio bays &amp; recovery lounge
                </p>
              </div>
            </div>
          </RevealBlock>
        </div>

        {/* Why Choose Studio Shakti */}
        <div className="space-y-10">
          <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DAD7CD] pb-6">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#344E41] font-medium mb-2">
                Our Fitness Philosophy
              </p>
              <h3 className="font-display text-3xl sm:text-4xl text-[#28352B]">
                Why discerning athletes choose Studio Shakti
              </h3>
            </div>
            <p className="text-sm text-[#28352B]/70 max-w-md">
              Zero gimmicks, zero visual clutter—every square foot is engineered for measurable
              progress and sensory calm.
            </p>
          </RevealBlock>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PHILOSOPHY_PILLARS.map((pillar, idx) => (
              <RevealBlock key={pillar.index} delay={idx * 0.05}>
                <div className="h-full rounded-2xl bg-white border border-[#DAD7CD] p-7 flex flex-col justify-between transition-colors hover:border-[#A3B18A]">
                  <div>
                    <span className="font-mono text-xs text-[#344E41] tabular-nums">
                      {pillar.index}
                    </span>
                    <h4 className="font-display text-2xl text-[#28352B] mt-3 mb-3">
                      {pillar.title}
                    </h4>
                    <p className="text-sm text-[#28352B]/75 leading-relaxed">{pillar.body}</p>
                  </div>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>

        {/* Professional Trainers */}
        <div className="space-y-10">
          <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#344E41] font-medium mb-2">
                Master Coaching Faculty
              </p>
              <h3 className="font-display text-3xl sm:text-4xl text-[#28352B]">
                Guided by certified performance specialists
              </h3>
            </div>
          </RevealBlock>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STUDIO_TRAINERS.map((trainer, idx) => (
              <RevealBlock key={trainer.id} delay={idx * 0.08}>
                <TiltCard className="group h-full rounded-2xl bg-white border border-[#DAD7CD] overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#DAD7CD]">
                    {trainer.image ? (
                      <img
                        src={trainer.image}
                        alt={trainer.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-[#A3B18A]/30 to-[#344E41]/20" />
                    )}
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#344E41] mb-2">
                        <span>{trainer.experience}</span>
                        <span aria-hidden="true">·</span>
                        <span>{trainer.credentials}</span>
                      </div>
                      <h4 className="font-display text-2xl text-[#28352B]">{trainer.name}</h4>
                      <p className="text-xs font-medium text-[#344E41] mt-0.5">{trainer.role}</p>
                      <p className="text-sm text-[#28352B]/75 mt-3 leading-relaxed">
                        {trainer.bio}
                      </p>
                    </div>
                    <p className="text-xs text-[#28352B]/65 pt-3 border-t border-[#DAD7CD]/70">
                      Focus: {trainer.specialty}
                    </p>
                  </div>
                </TiltCard>
              </RevealBlock>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
