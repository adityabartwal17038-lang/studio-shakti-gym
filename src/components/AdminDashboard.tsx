import { useCallback, useEffect, useState } from 'react';
import { User, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  DEFAULT_DIET_TEMPLATES,
  DEFAULT_PLANS,
  DEFAULT_WORKOUT_TEMPLATES,
} from '../data/studioCatalog';
import {
  AttendanceRecord,
  DietPlan,
  InquiryRecord,
  MemberRecord,
  MembershipPlan,
  PaymentRecord,
  WorkoutPlan,
  addDaysIsoDate,
  computeMembershipStatus,
  computeRemainingDays,
  formatCurrency,
  todayIsoDate,
} from '../types/studio';
import { OperationType, auth, db, handleFirestoreError } from '../lib/firebase';
import { AdminMembersTab } from './admin/AdminMembersTab';
import { AdminAttendanceTab } from './admin/AdminAttendanceTab';
import { AdminFinancePlansTab } from './admin/AdminFinancePlansTab';
import { AdminPlannerTab } from './admin/AdminPlannerTab';

interface AdminDashboardProps {
  user: User;
  plans: MembershipPlan[];
  onBackToSite: () => void;
  onSwitchToMember: () => void;
  onPlansUpdated: () => void;
}

export function AdminDashboard({
  user,
  plans,
  onBackToSite,
  onSwitchToMember,
  onPlansUpdated,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<'overview' | 'members' | 'attendance' | 'finance' | 'planner'>('overview');
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [seededAlready, setSeededAlready] = useState(true);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        memSnap,
        paySnap,
        attSnap,
        workSnap,
        dietSnap,
        inqSnap,
        seedSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'members'), limit(100))),
        getDocs(query(collection(db, 'payments'), limit(100))),
        getDocs(query(collection(db, 'attendance'), limit(100))),
        getDocs(query(collection(db, 'workoutPlans'), limit(50))),
        getDocs(query(collection(db, 'dietPlans'), limit(50))),
        getDocs(query(collection(db, 'inquiries'), limit(50))),
        getDoc(doc(db, 'settings', 'studioSeeded')),
      ]);

      setMembers(memSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MemberRecord, 'id'>) })));
      setPayments(paySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) })));
      setAttendance(attSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) })));
      setWorkoutPlans(workSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkoutPlan, 'id'>) })));
      setDietPlans(dietSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DietPlan, 'id'>) })));
      setInquiries(inqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) })));
      setSeededAlready(seedSnap.exists());
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const handleSeedStudioCatalog = async () => {
    if (seededAlready || seeding) return;
    setSeeding(true);
    try {
      // 1. Seed the 4 plans
      for (const p of DEFAULT_PLANS) {
        await setDoc(doc(db, 'plans', p.id), {
          slug: p.slug,
          name: p.name,
          tagline: p.tagline,
          price: p.price,
          currency: p.currency,
          durationDays: p.durationDays,
          durationLabel: p.durationLabel,
          facilities: p.facilities,
          featured: p.featured,
          updatedAt: serverTimestamp(),
        });
      }

      // 2. Seed Workout & Diet templates
      const workoutIds: string[] = [];
      for (const wp of DEFAULT_WORKOUT_TEMPLATES) {
        const ref = await addDoc(collection(db, 'workoutPlans'), {
          ...wp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        workoutIds.push(ref.id);
      }

      const dietIds: string[] = [];
      for (const dp of DEFAULT_DIET_TEMPLATES) {
        const ref = await addDoc(collection(db, 'dietPlans'), {
          ...dp,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        dietIds.push(ref.id);
      }

      // 3. Seed 3 representative members (Active, Expiring Soon, Expired)
      const today = todayIsoDate();
      const sampleMembers = [
        {
          fullName: 'Rhea Kapoor',
          email: 'rhea.kapoor@example.com',
          phone: '+91 98112 34510',
          gender: 'Female' as const,
          goal: 'Body Recomposition & Core Strength',
          planId: 'half_yearly',
          planName: 'Half-Yearly Ascent',
          startDate: addDaysIsoDate(today, -45),
          expiryDate: addDaysIsoDate(today, 135),
          amount: 32000,
        },
        {
          fullName: 'Vikramjit Sen',
          email: 'vikram.sen@example.com',
          phone: '+91 98114 78219',
          gender: 'Male' as const,
          goal: 'Barbell Strength & Aerobic Capacity',
          planId: 'quarterly',
          planName: 'Quarterly Equilibrium',
          startDate: addDaysIsoDate(today, -86),
          expiryDate: addDaysIsoDate(today, 4), // Expiring Soon!
          amount: 17500,
        },
        {
          fullName: 'Devika Nair',
          email: 'devika.nair@example.com',
          phone: '+91 98119 60144',
          gender: 'Female' as const,
          goal: 'Functional Mobility & Endurance',
          planId: 'monthly',
          planName: 'Monthly Sanctuary',
          startDate: addDaysIsoDate(today, -36),
          expiryDate: addDaysIsoDate(today, -6), // Expired!
          amount: 6500,
        },
      ];

      for (let i = 0; i < sampleMembers.length; i++) {
        const sm = sampleMembers[i];
        const mRef = await addDoc(collection(db, 'members'), {
          authUid: '',
          fullName: sm.fullName,
          email: sm.email,
          phone: sm.phone,
          gender: sm.gender,
          address: 'Lodhi Estate, New Delhi',
          emergencyContact: '+91 98110 11000',
          goal: sm.goal,
          photoUrl: '',
          planId: sm.planId,
          planName: sm.planName,
          startDate: sm.startDate,
          expiryDate: sm.expiryDate,
          enrollmentState: 'approved',
          assignedWorkoutId: workoutIds[i % workoutIds.length] || '',
          assignedDietId: dietIds[i % dietIds.length] || '',
          notes: 'Initial club cohort member',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await addDoc(collection(db, 'payments'), {
          memberId: mRef.id,
          memberName: sm.fullName,
          memberPhone: sm.phone,
          memberUid: '',
          memberEmail: sm.email,
          planId: sm.planId,
          planName: sm.planName,
          amount: sm.amount,
          currency: 'INR',
          method: 'UPI',
          status: 'paid',
          paidAt: sm.startDate,
          notes: 'Membership fee settled',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await setDoc(doc(db, 'settings', 'studioSeeded'), {
        initialized: true,
        updatedAt: serverTimestamp(),
      });

      setSeededAlready(true);
      onPlansUpdated();
      await loadAllAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'studioSeeded');
    } finally {
      setSeeding(false);
    }
  };

  // Compute live KPIs
  const activeCount = members.filter((m) => computeMembershipStatus(m.expiryDate) === 'Active').length;
  const expiringSoonMembers = members.filter(
    (m) => computeMembershipStatus(m.expiryDate) === 'Expiring Soon'
  );
  const expiredMembers = members.filter((m) => computeMembershipStatus(m.expiryDate) === 'Expired');

  const paidPayments = payments.filter((p) => p.status === 'paid');
  const totalRevenue = paidPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const currentMonthPrefix = todayIsoDate().slice(0, 7);
  const monthlyRevenue = paidPayments
    .filter((p) => p.paidAt.startsWith(currentMonthPrefix))
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const pendingPaymentsCount = payments.filter((p) => p.status === 'pending' || p.status === 'overdue').length;

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#28352B]">
      {/* Admin Top Header */}
      <header className="bg-[#28352B] text-[#F5F1E8] sticky top-0 z-30 border-b border-[#F5F1E8]/10">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#DAD7CD] hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Studio Website</span>
            </button>
            <span className="text-[#F5F1E8]/25" aria-hidden="true">/</span>
            <span className="font-display text-xl text-white whitespace-nowrap shrink-0">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onSwitchToMember}
              className="rounded-full border border-[#F5F1E8]/25 px-4 py-2 text-xs font-medium text-[#F5F1E8] hover:bg-[#F5F1E8]/10 cursor-pointer whitespace-nowrap shrink-0"
            >
              Member View
            </button>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F1E8] px-4 py-2 text-xs font-medium text-[#28352B] hover:bg-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 lg:px-12 py-10 space-y-8">
        {/* Initialize Studio Catalog prompt if fresh DB */}
        {!loading && !seededAlready && (
          <div className="rounded-2xl bg-[#344E41] text-[#F5F1E8] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#A3B18A] uppercase tracking-wider">
                <Sparkles className="h-4 w-4" />
                <span>Initial Club Setup</span>
              </div>
              <h2 className="font-display text-2xl">
                Initialize STUDIO SHAKTI Plans, Workout &amp; Diet Catalog
              </h2>
              <p className="text-xs text-[#DAD7CD]">
                Populates the 4 live Membership Plans, 4 Workout Templates, 4 Diet Protocols, and 3 sample member records in Firestore.
              </p>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={() => void handleSeedStudioCatalog()}
              className="rounded-full bg-[#F5F1E8] px-6 py-3 text-xs font-medium text-[#28352B] hover:bg-white cursor-pointer whitespace-nowrap shrink-0"
            >
              {seeding ? 'Initializing...' : 'Initialize Studio Data'}
            </button>
          </div>
        )}

        {/* Membership Expiry Notification System */}
        {(expiringSoonMembers.length > 0 || expiredMembers.length > 0) && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 space-y-3 text-amber-950">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" />
                <p className="text-sm font-semibold">
                  Membership Expiry Alerts: {expiringSoonMembers.length} expiring within 7 days ·{' '}
                  {expiredMembers.length} expired
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('members')}
                className="text-xs font-medium underline underline-offset-4 text-amber-900 cursor-pointer"
              >
                Manage Renewals
              </button>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-xs">
              {expiringSoonMembers.slice(0, 4).map((m) => (
                <span key={m.id}>
                  <strong className="font-medium">{m.fullName}</strong> ({m.phone}) —{' '}
                  {computeRemainingDays(m.expiryDate)}d remaining
                </span>
              ))}
              {expiredMembers.slice(0, 4).map((m) => (
                <span key={m.id} className="text-red-800">
                  <strong className="font-medium">{m.fullName}</strong> — Expired {m.expiryDate}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Admin Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-[#DAD7CD] w-fit">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'members', label: `Members (${members.length})`, icon: Users },
              { id: 'attendance', label: 'Entry & Attendance', icon: UserCheck },
              { id: 'finance', label: 'Payments & Plans', icon: CreditCard },
              { id: 'planner', label: 'Workout, Diet & Leads', icon: Dumbbell },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#344E41] text-[#F5F1E8]'
                    : 'text-[#28352B]/75 hover:text-[#28352B]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white border border-[#DAD7CD] p-10 text-sm text-[#28352B]/70">
            Synchronizing STUDIO SHAKTI records...
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <div className="space-y-8">
                {/* KPI Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  <div className="rounded-2xl bg-white border border-[#DAD7CD] p-5">
                    <span className="text-xs text-[#28352B]/65 block">Total Members</span>
                    <span className="font-display text-4xl text-[#28352B] tabular-nums mt-1 block">
                      {members.length}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-white border border-[#DAD7CD] p-5">
                    <span className="text-xs text-emerald-800 block">Active Members</span>
                    <span className="font-display text-4xl text-emerald-900 tabular-nums mt-1 block">
                      {activeCount}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-white border border-[#DAD7CD] p-5">
                    <span className="text-xs text-amber-700 block">Expiring Soon</span>
                    <span className="font-display text-4xl text-amber-800 tabular-nums mt-1 block">
                      {expiringSoonMembers.length}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-white border border-[#DAD7CD] p-5">
                    <span className="text-xs text-red-700 block">Expired</span>
                    <span className="font-display text-4xl text-red-800 tabular-nums mt-1 block">
                      {expiredMembers.length}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-white border border-[#DAD7CD] p-5">
                    <span className="text-xs text-[#28352B]/65 block">Monthly Revenue</span>
                    <span className="font-mono text-2xl font-medium text-[#344E41] tabular-nums mt-2 block">
                      {formatCurrency(monthlyRevenue)}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-white border border-[#DAD7CD] p-5">
                    <span className="text-xs text-[#28352B]/65 block">Total Revenue</span>
                    <span className="font-mono text-2xl font-medium text-[#28352B] tabular-nums mt-2 block">
                      {formatCurrency(totalRevenue)}
                    </span>
                  </div>
                </div>

                {/* Recent Registrations & Payment Overview */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-6 rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-7 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-2xl text-[#28352B]">Recent Registrations</h2>
                      <button
                        type="button"
                        onClick={() => setTab('members')}
                        className="text-xs font-medium text-[#344E41] underline underline-offset-4 cursor-pointer"
                      >
                        View All
                      </button>
                    </div>
                    {members.length === 0 ? (
                      <p className="text-sm text-[#28352B]/65">No registered members yet.</p>
                    ) : (
                      <div className="divide-y divide-[#DAD7CD]/60">
                        {members.slice(0, 5).map((m) => (
                          <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                            <div>
                              <p className="font-medium text-sm text-[#28352B]">{m.fullName}</p>
                              <p className="text-[#28352B]/65">
                                {m.planName} · {m.phone}
                              </p>
                            </div>
                            <span className="font-mono text-[#344E41]">{m.startDate}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-6 rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-7 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-display text-2xl text-[#28352B]">Payment Overview</h2>
                        <p className="text-xs text-[#28352B]/65 mt-0.5">
                          {paidPayments.length} settled · {pendingPaymentsCount} pending/overdue
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setTab('finance')}
                        className="text-xs font-medium text-[#344E41] underline underline-offset-4 cursor-pointer"
                      >
                        Manage Ledger
                      </button>
                    </div>

                    {payments.length === 0 ? (
                      <p className="text-sm text-[#28352B]/65">No payments logged yet.</p>
                    ) : (
                      <div className="divide-y divide-[#DAD7CD]/60">
                        {payments.slice(0, 5).map((p) => (
                          <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                            <div>
                              <p className="font-medium text-sm text-[#28352B]">{p.memberName}</p>
                              <p className="text-[#28352B]/65">
                                {p.planName} · {p.method} · {p.paidAt}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="font-mono font-medium block">
                                {formatCurrency(p.amount, p.currency)}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 capitalize ${
                                  p.status === 'paid'
                                    ? 'text-emerald-800'
                                    : p.status === 'overdue'
                                    ? 'text-red-700'
                                    : 'text-amber-700'
                                }`}
                              >
                                {p.status === 'overdue' && <ShieldAlert className="h-3 w-3" />}
                                {p.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === 'members' && (
              <AdminMembersTab
                members={members}
                plans={plans}
                payments={payments}
                attendance={attendance}
                workoutPlans={workoutPlans}
                dietPlans={dietPlans}
                onRefresh={() => void loadAllAdminData()}
              />
            )}

            {tab === 'attendance' && (
              <AdminAttendanceTab
                members={members}
                attendance={attendance}
                adminName={user.displayName || user.email || 'Studio Admin'}
                onRefresh={() => void loadAllAdminData()}
              />
            )}

            {tab === 'finance' && (
              <AdminFinancePlansTab
                members={members}
                plans={plans}
                payments={payments}
                onRefresh={() => {
                  onPlansUpdated();
                  void loadAllAdminData();
                }}
              />
            )}

            {tab === 'planner' && (
              <AdminPlannerTab
                members={members}
                workoutPlans={workoutPlans}
                dietPlans={dietPlans}
                inquiries={inquiries}
                adminName={user.displayName || user.email || 'Studio Admin'}
                onRefresh={() => void loadAllAdminData()}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
