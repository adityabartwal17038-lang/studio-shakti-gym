import { Check } from 'lucide-react';
import { MembershipPlan, formatCurrency } from '../types/studio';
import { MagneticButton, RevealBlock, TiltCard } from './MotionPrimitives';

interface PlansSectionProps {
  plans: MembershipPlan[];
  onJoinPlan: (plan: MembershipPlan) => void;
}

export function PlansSection({ plans, onJoinPlan }: PlansSectionProps) {
  return (
    <section id="plans" className="bg-[#28352B] text-[#F5F1E8] py-24 lg:py-32">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12 space-y-14">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#F5F1E8]/15 pb-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs tracking-[0.2em] uppercase text-[#A3B18A] font-medium">
              04 · Club Memberships
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-white text-balance">
              Intentional tiers designed around{' '}
              <span className="italic font-normal text-[#A3B18A]">lasting discipline.</span>
            </h2>
          </div>
          <p className="text-sm text-[#DAD7CD] max-w-sm">
            Every tier includes full-sanctuary access, personalized portal tracking, and
            live-updated studio privileges.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {plans.map((plan, idx) => (
            <RevealBlock key={plan.id} delay={idx * 0.06}>
              <TiltCard
                className={`h-full rounded-2xl p-7 flex flex-col justify-between transition-colors ${
                  plan.featured
                    ? 'bg-[#344E41] border border-[#A3B18A] text-[#F5F1E8]'
                    : 'bg-[#F5F1E8] border border-[#DAD7CD] text-[#28352B]'
                }`}
              >
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-2">
                      <span className={plan.featured ? 'text-[#A3B18A]' : 'text-[#344E41]'}>
                        {plan.durationLabel}
                      </span>
                      {plan.featured && (
                        <span className="font-medium text-[#F5F1E8] tracking-wider uppercase">
                          Most Chosen
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-3xl">{plan.name}</h3>
                    <p
                      className={`text-xs mt-1.5 leading-relaxed ${
                        plan.featured ? 'text-[#DAD7CD]' : 'text-[#28352B]/70'
                      }`}
                    >
                      {plan.tagline}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-current/15">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-4xl font-semibold tabular-nums">
                        {formatCurrency(plan.price, plan.currency)}
                      </span>
                      <span
                        className={`text-xs ${
                          plan.featured ? 'text-[#DAD7CD]' : 'text-[#28352B]/65'
                        }`}
                      >
                        / {plan.durationDays} days
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-3 text-sm">
                    {plan.facilities.map((facility, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check
                          className={`h-4 w-4 mt-0.5 shrink-0 ${
                            plan.featured ? 'text-[#A3B18A]' : 'text-[#344E41]'
                          }`}
                        />
                        <span
                          className={
                            plan.featured ? 'text-[#F5F1E8]/90' : 'text-[#28352B]/85'
                          }
                        >
                          {facility}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8">
                  <MagneticButton
                    onClick={() => onJoinPlan(plan)}
                    className={`w-full rounded-full py-3.5 px-5 text-sm font-medium transition-colors ${
                      plan.featured
                        ? 'bg-[#F5F1E8] text-[#28352B] hover:bg-white'
                        : 'bg-[#344E41] text-[#F5F1E8] hover:bg-[#28352B]'
                    }`}
                  >
                    Join Now
                  </MagneticButton>
                </div>
              </TiltCard>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
