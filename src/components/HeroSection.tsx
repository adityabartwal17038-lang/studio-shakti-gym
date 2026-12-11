import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { STUDIO_IMAGES, STUDIO_LOCATION } from '../data/studioCatalog';
import { CircularExploreBadge, MagneticButton } from './MotionPrimitives';

interface HeroSectionProps {
  onJoinNow: () => void;
  onExplore: () => void;
}

export function HeroSection({ onJoinNow, onExplore }: HeroSectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#28352B] text-[#F5F1E8] flex items-end"
    >
      {/* Parallax Architectural Background */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={STUDIO_IMAGES.hero}
          alt="STUDIO SHAKTI sunlit limestone and sage green luxury fitness sanctuary"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#28352B]/90 via-[#28352B]/40 to-[#28352B]/50"
          aria-hidden="true"
        />
      </motion.div>

      {/* Main Editorial Hero Content */}
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-14 pt-36 lg:px-12 lg:pb-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#DAD7CD]"
            >
              Lodhi Estate · New Delhi · Private Fitness &amp; Wellness Club
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-medium tracking-tight text-[#FFFFFF] leading-[0.95]"
              style={{ fontSize: 'clamp(3.25rem, 7vw, 6rem)' }}
            >
              STUDIO SHAKTI
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-2xl sm:text-4xl text-[#F5F1E8] max-w-2xl leading-snug"
            >
              Strength <span className="italic font-normal text-[#A3B18A]">Within.</span>{' '}
              Power <span className="italic font-normal text-[#A3B18A]">Beyond.</span>
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl text-sm sm:text-base text-[#DAD7CD] leading-relaxed"
            >
              An architectural sanctuary uniting calibrated barbell training, guided functional
              longevity, and bespoke nutrition coaching in serene daylight.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <MagneticButton
                onClick={onJoinNow}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#F5F1E8] px-7 py-3.5 text-sm font-medium text-[#28352B] hover:bg-white shadow-lg"
              >
                <span>Join Now</span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>

              <MagneticButton
                onClick={onExplore}
                className="inline-flex items-center gap-2 rounded-full border border-[#F5F1E8]/45 bg-[#28352B]/35 backdrop-blur-md px-7 py-3.5 text-sm font-medium text-[#F5F1E8] hover:bg-[#F5F1E8]/15"
              >
                <span>Explore Our Gym</span>
              </MagneticButton>
            </motion.div>
          </div>

          {/* Floating Glassmorphism Studio Callout + Circular Rotating Explore Badge */}
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start sm:items-end lg:items-end justify-between gap-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="w-full sm:max-w-xs rounded-2xl border border-[#F5F1E8]/20 bg-[#28352B]/55 backdrop-blur-xl p-5 text-[#F5F1E8]"
            >
              <p className="text-xs tracking-wider uppercase text-[#A3B18A] mb-1.5">
                Sanctuary Hours
              </p>
              <p className="font-display text-2xl leading-tight mb-2">
                {STUDIO_LOCATION.hoursWeekday}
              </p>
              <div className="flex items-center gap-2 text-xs text-[#DAD7CD]">
                <span>Mon–Fri</span>
                <span aria-hidden="true">·</span>
                <span>Sat–Sun {STUDIO_LOCATION.hoursWeekend}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="self-end"
            >
              <CircularExploreBadge onClick={onExplore} />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
