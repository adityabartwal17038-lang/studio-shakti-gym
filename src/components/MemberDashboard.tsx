import React, { useEffect, useState } from 'react';
import { User, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  LogOut,
  ShieldAlert,
  Upload,
  UserCheck,
  Utensils,
} from 'lucide-react';
import {
  AttendanceRecord,
  DietPlan,
  MemberRecord,
  PaymentRecord,
  WorkoutPlan,
  computeMembershipStatus,
  computeRemainingDays,
  formatCurrency,
} from '../types/studio';
import {
  OperationType,
  auth,
  compressImageToDataUrl,
  db,
  handleFirestoreError,
} from '../lib/firebase';

interface MemberDashboardProps {
  user: User;
  member: MemberRecord | null;
  isAdmin: boolean;
  onBackToSite: () => void;
  onSwitchToAdmin: () => void;
  onOpenEnroll: () => void;
  onMemberUpdated: () => void;
}

export function MemberDashboard({
  user,
  member,
  isAdmin,
  onBackToSite,
  onSwitchToAdmin,
  onOpenEnroll,
  onMemberUpdated,
}: MemberDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'workouts' | 'diet' | 'payments' | 'profile'>('overview');
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string>(member?.photoUrl || user.photoURL || '');
  const [loading, setLoading] = useState(true);

  // Editable basic profile form
  const [fullName, setFullName] = useState(member?.fullName || '');
  const [phone, setPhone] = useState(member?.phone || '');
  const [address, setAddress] = useState(member?.address || '');
  const [emergencyContact, setEmergencyContact] = useState(member?.emergencyContact || '');
  const [goal, setGoal] = useState(member?.goal || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');

  useEffect(() => {
    if (member) {
      setFullName(member.fullName);
      setPhone(member.phone);
      setAddress(member.address);
      setEmergencyContact(member.emergencyContact);
      setGoal(member.goal);
      setAvatarUrl(member.photoUrl || user.photoURL || '');
    }
  }, [member, user.photoURL]);

  useEffect(() => {
    let active = true;
    async function loadMemberData() {
      setLoading(true);
      try {
        const [workoutsSnap, dietsSnap] = await Promise.all([
          getDocs(query(collection(db, 'workoutPlans'), limit(40))),
          getDocs(query(collection(db, 'dietPlans'), limit(40))),
        ]);

        if (!active) return;

        setWorkoutPlans(
          workoutsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkoutPlan, 'id'>) }))
        );
        setDietPlans(
          dietsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DietPlan, 'id'>) }))
        );

        if (member) {
          // Load isolated avatar if present
          try {
            const avatarSnap = await getDoc(doc(db, 'memberAvatars', member.id));
            if (active && avatarSnap.exists()) {
              const d = avatarSnap.data() as { dataUrl?: string };
              if (d.dataUrl) setAvatarUrl(d.dataUrl);
            }
          } catch {
            // Optional avatar doc
          }

          // Load payments owned by this member
          const payQuery =
            member.authUid === user.uid
              ? query(collection(db, 'payments'), where('memberUid', '==', user.uid), limit(40))
              : query(
                  collection(db, 'payments'),
                  where('memberEmail', '==', (user.email || '').toLowerCase()),
                  limit(40)
                );
          const paySnap = await getDocs(payQuery);
          if (active) {
            setPayments(
              paySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }))
            );
          }

          // Load attendance records owned by this member
          const attQuery =
            member.authUid === user.uid
              ? query(collection(db, 'attendance'), where('memberUid', '==', user.uid), limit(40))
              : query(
                  collection(db, 'attendance'),
                  where('memberEmail', '==', (user.email || '').toLowerCase()),
                  limit(40)
                );
          const attSnap = await getDocs(attQuery);
          if (active) {
            setAttendance(
              attSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }))
            );
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'member_portal_data');
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadMemberData();
    return () => {
      active = false;
    };
  }, [member, user.uid, user.email]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!member) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileNotice('');
    setSavingProfile(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      await setDoc(doc(db, 'memberAvatars', member.id), {
        memberId: member.id,
        ownerUid: user.uid,
        dataUrl,
        updatedAt: serverTimestamp(),
      });
      setAvatarUrl(dataUrl);
      setProfileNotice('Profile photograph updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `memberAvatars/${member.id}`);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    setProfileNotice('');
    setSavingProfile(true);
    try {
      const updates: Record<string, unknown> = {
        fullName: fullName.trim().slice(0, 120),
        phone: phone.trim().slice(0, 24),
        address: address.trim().slice(0, 240),
        emergencyContact: emergencyContact.trim().slice(0, 120),
        goal: goal.trim().slice(0, 160),
        photoUrl: (member.photoUrl || '').slice(0, 500),
        updatedAt: serverTimestamp(),
      };
      if (!member.authUid) {
        updates.authUid = user.uid;
      }
      await updateDoc(doc(db, 'members', member.id), updates);
      setProfileNotice('Profile saved.');
      onMemberUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `members/${member.id}`);
    } finally {
      setSavingProfile(false);
    }
  };

  const status = member ? computeMembershipStatus(member.expiryDate) : 'Expired';
  const remainingDays = member ? computeRemainingDays(member.expiryDate) : 0;
  const assignedWorkout = workoutPlans.find((w) => w.id === member?.assignedWorkoutId) || null;
  const assignedDiet = dietPlans.find((d) => d.id === member?.assignedDietId) || null;

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#28352B]">
      {/* Portal Top Header */}
      <header className="bg-white border-b border-[#DAD7CD] sticky top-0 z-30">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#344E41] hover:text-[#28352B] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Studio Website</span>
            </button>
            <span className="text-[#DAD7CD]" aria-hidden="true">/</span>
            <span className="font-display text-xl text-[#28352B] whitespace-nowrap shrink-0">
              Member Portal
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={onSwitchToAdmin}
                className="rounded-full bg-[#344E41] px-4 py-2 text-xs font-medium text-[#F5F1E8] hover:bg-[#28352B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Admin Console
              </button>
            )}
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DAD7CD] bg-white px-4 py-2 text-xs font-medium text-[#28352B] hover:bg-[#F5F1E8] cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 lg:px-12 py-10 space-y-8">
        {!member ? (
          <div className="rounded-2xl bg-white border border-[#DAD7CD] p-8 sm:p-12 max-w-2xl">
            <p className="text-xs tracking-[0.18em] uppercase text-[#344E41] font-medium">
              Welcome, {user.displayName || user.email}
            </p>
            <h1 className="font-display text-4xl text-[#28352B] mt-2">
              Your membership profile is not linked yet
            </h1>
            <p className="text-sm text-[#28352B]/75 mt-3 leading-relaxed">
              Enroll in a STUDIO SHAKTI membership tier below to unlock your personal dashboard,
              workout assignments, and nutrition plans. If you joined at reception, ask the studio
              desk to add your email ({user.email}) to your profile.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenEnroll}
                className="rounded-full bg-[#344E41] px-6 py-3 text-sm font-medium text-[#F5F1E8] hover:bg-[#28352B] cursor-pointer"
              >
                Enroll in a Membership Plan
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Expiry Notification Banner */}
            {(status === 'Expiring Soon' || status === 'Expired') && (
              <div
                className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  status === 'Expired'
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-start gap-3">
                  {status === 'Expired' ? (
                    <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-red-700" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-amber-700" />
                  )}
                  <div>
                    <p className="text-sm font-semibold">
                      {status === 'Expired'
                        ? `Membership Expired (${Math.abs(remainingDays)} days overdue)`
                        : `Membership Expiring Soon (${remainingDays} day${remainingDays === 1 ? '' : 's'} remaining)`}
                    </p>
                    <p className="text-xs opacity-85 mt-0.5">
                      Please contact reception or renew your plan to maintain uninterrupted studio entry.
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-medium shrink-0">
                  Expiry: {member.expiryDate}
                </span>
              </div>
            )}

            {/* Member Summary Header */}
            <div className="rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="h-20 w-20 rounded-2xl overflow-hidden bg-[#DAD7CD] border border-[#DAD7CD] shrink-0 flex items-center justify-center">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={member.fullName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-3xl text-[#344E41]">
                      {member.fullName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#344E41] mb-1">
                    <span>{member.planName}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {member.enrollmentState === 'pending'
                        ? 'Pending Desk Verification'
                        : 'Verified Member'}
                    </span>
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl text-[#28352B]">
                    {member.fullName}
                  </h1>
                  <p className="text-xs text-[#28352B]/70 mt-1">
                    {member.email} · {member.phone}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#DAD7CD]">
                <div>
                  <span className="text-xs text-[#28352B]/60 block">Status</span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold mt-1 ${
                      status === 'Active'
                        ? 'text-emerald-800'
                        : status === 'Expiring Soon'
                        ? 'text-amber-700'
                        : 'text-red-700'
                    }`}
                  >
                    {status === 'Active' ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <AlertTriangle className="h-4 w-4" />
                    )}
                    {status}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#28352B]/60 block">Remaining</span>
                  <span className="font-mono text-lg font-medium text-[#28352B] tabular-nums mt-0.5 block">
                    {remainingDays >= 0 ? `${remainingDays} days` : '0 days'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#28352B]/60 block">Start Date</span>
                  <span className="font-mono text-sm text-[#28352B] tabular-nums mt-1 block">
                    {member.startDate}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#28352B]/60 block">Expiry Date</span>
                  <span className="font-mono text-sm text-[#28352B] tabular-nums mt-1 block">
                    {member.expiryDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-[#DAD7CD] w-fit">
              {(
                [
                  { id: 'overview', label: 'Overview', icon: Calendar },
                  { id: 'workouts', label: 'Workout Plans', icon: Dumbbell },
                  { id: 'diet', label: 'Diet Plans', icon: Utensils },
                  { id: 'payments', label: 'Payment History', icon: CreditCard },
                  { id: 'profile', label: 'Edit Profile', icon: UserCheck },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#344E41] text-[#F5F1E8]'
                        : 'text-[#28352B]/75 hover:text-[#28352B]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="rounded-2xl bg-white border border-[#DAD7CD] p-8 text-sm text-[#28352B]/70">
                Loading your studio records...
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6 rounded-2xl bg-white border border-[#DAD7CD] p-7 space-y-4">
                      <h2 className="font-display text-2xl text-[#28352B]">Assigned Workout</h2>
                      {assignedWorkout ? (
                        <div className="space-y-3">
                          <p className="text-xs text-[#344E41]">
                            {assignedWorkout.category} · {assignedWorkout.durationWeeks} weeks ·{' '}
                            {assignedWorkout.sessionsPerWeek} sessions/week
                          </p>
                          <h3 className="font-display text-2xl text-[#28352B]">
                            {assignedWorkout.title}
                          </h3>
                          <p className="text-sm text-[#28352B]/75">{assignedWorkout.description}</p>
                          <pre className="whitespace-pre-wrap rounded-xl bg-[#F5F1E8] p-4 text-xs text-[#28352B] font-sans leading-relaxed">
                            {assignedWorkout.scheduleSummary}
                          </pre>
                        </div>
                      ) : (
                        <p className="text-sm text-[#28352B]/70">
                          Your coach has not assigned a personalized workout yet. Browse studio
                          templates in the Workout Plans tab.
                        </p>
                      )}
                    </div>

                    <div className="lg:col-span-6 rounded-2xl bg-white border border-[#DAD7CD] p-7 space-y-4">
                      <h2 className="font-display text-2xl text-[#28352B]">Assigned Nutrition</h2>
                      {assignedDiet ? (
                        <div className="space-y-3">
                          <p className="text-xs text-[#344E41]">
                            {assignedDiet.category} ·{' '}
                            <span className="font-mono">{assignedDiet.dailyCalories} kcal</span>
                          </p>
                          <h3 className="font-display text-2xl text-[#28352B]">
                            {assignedDiet.title}
                          </h3>
                          <div className="grid grid-cols-3 gap-3 text-center rounded-xl bg-[#F5F1E8] p-3 text-xs">
                            <div>
                              <span className="text-[#28352B]/60 block">Protein</span>
                              <span className="font-mono font-medium">{assignedDiet.proteinGrams}g</span>
                            </div>
                            <div>
                              <span className="text-[#28352B]/60 block">Carbs</span>
                              <span className="font-mono font-medium">{assignedDiet.carbsGrams}g</span>
                            </div>
                            <div>
                              <span className="text-[#28352B]/60 block">Fats</span>
                              <span className="font-mono font-medium">{assignedDiet.fatsGrams}g</span>
                            </div>
                          </div>
                          <pre className="whitespace-pre-wrap rounded-xl bg-[#F5F1E8] p-4 text-xs text-[#28352B] font-sans leading-relaxed">
                            {assignedDiet.mealPlanSummary}
                          </pre>
                        </div>
                      ) : (
                        <p className="text-sm text-[#28352B]/70">
                          Your nutrition protocol is awaiting assignment. Explore club templates in
                          the Diet Plans tab.
                        </p>
                      )}
                    </div>

                    <div className="lg:col-span-12 rounded-2xl bg-white border border-[#DAD7CD] p-7 space-y-4">
                      <h2 className="font-display text-2xl text-[#28352B]">Recent Club Visits</h2>
                      {attendance.length === 0 ? (
                        <p className="text-sm text-[#28352B]/70">
                          No check-ins recorded yet. Present your name or phone at reception upon arrival.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm">
                            <thead>
                              <tr className="border-b border-[#DAD7CD] text-xs text-[#28352B]/65">
                                <th className="py-2.5 pr-4 font-medium">Date</th>
                                <th className="py-2.5 pr-4 font-medium">Status at Entry</th>
                                <th className="py-2.5 pr-4 font-medium">Check-Out</th>
                                <th className="py-2.5 font-medium">Verified By</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#DAD7CD]/60">
                              {attendance.map((att) => (
                                <tr key={att.id}>
                                  <td className="py-3 pr-4 font-mono text-xs tabular-nums">{att.dateKey}</td>
                                  <td className="py-3 pr-4 text-xs">{att.membershipStatusAtEntry}</td>
                                  <td className="py-3 pr-4 font-mono text-xs">
                                    {att.isCheckedIn ? 'Currently Checked In' : att.checkOutTime || 'Completed'}
                                  </td>
                                  <td className="py-3 text-xs text-[#28352B]/75">{att.verifiedBy}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'workouts' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {workoutPlans.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-[#DAD7CD] p-7 text-sm text-[#28352B]/70">
                        No studio workout plans published yet.
                      </div>
                    ) : (
                      workoutPlans.map((wp) => {
                        const isAssigned = wp.id === member.assignedWorkoutId;
                        return (
                          <div
                            key={wp.id}
                            className={`rounded-2xl border p-7 space-y-3 ${
                              isAssigned
                                ? 'bg-white border-[#344E41]'
                                : 'bg-white border-[#DAD7CD]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs text-[#344E41]">
                              <span>
                                {wp.category} · {wp.durationWeeks} weeks · {wp.sessionsPerWeek}x/week
                              </span>
                              {isAssigned && <span className="font-semibold">Assigned to You</span>}
                            </div>
                            <h3 className="font-display text-2xl text-[#28352B]">{wp.title}</h3>
                            <p className="text-sm text-[#28352B]/75">{wp.description}</p>
                            <pre className="whitespace-pre-wrap rounded-xl bg-[#F5F1E8] p-4 text-xs text-[#28352B] font-sans leading-relaxed">
                              {wp.scheduleSummary}
                            </pre>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {activeTab === 'diet' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {dietPlans.length === 0 ? (
                      <div className="rounded-2xl bg-white border border-[#DAD7CD] p-7 text-sm text-[#28352B]/70">
                        No nutrition protocols published yet.
                      </div>
                    ) : (
                      dietPlans.map((dp) => {
                        const isAssigned = dp.id === member.assignedDietId;
                        return (
                          <div
                            key={dp.id}
                            className={`rounded-2xl border p-7 space-y-3 ${
                              isAssigned
                                ? 'bg-white border-[#344E41]'
                                : 'bg-white border-[#DAD7CD]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs text-[#344E41]">
                              <span>
                                {dp.category} · {dp.dailyCalories} kcal/day
                              </span>
                              {isAssigned && <span className="font-semibold">Assigned to You</span>}
                            </div>
                            <h3 className="font-display text-2xl text-[#28352B]">{dp.title}</h3>
                            <p className="text-sm text-[#28352B]/75">{dp.description}</p>
                            <div className="flex items-center gap-4 font-mono text-xs text-[#344E41]">
                              <span>P: {dp.proteinGrams}g</span>
                              <span>C: {dp.carbsGrams}g</span>
                              <span>F: {dp.fatsGrams}g</span>
                            </div>
                            <pre className="whitespace-pre-wrap rounded-xl bg-[#F5F1E8] p-4 text-xs text-[#28352B] font-sans leading-relaxed">
                              {dp.mealPlanSummary}
                            </pre>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {activeTab === 'payments' && (
                  <div className="rounded-2xl bg-white border border-[#DAD7CD] p-7 space-y-4">
                    <h2 className="font-display text-2xl text-[#28352B]">Payment History</h2>
                    {payments.length === 0 ? (
                      <p className="text-sm text-[#28352B]/70">No payments logged under your account yet.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="border-b border-[#DAD7CD] text-xs text-[#28352B]/65">
                              <th className="py-2.5 pr-4 font-medium">Date</th>
                              <th className="py-2.5 pr-4 font-medium">Plan</th>
                              <th className="py-2.5 pr-4 font-medium">Method</th>
                              <th className="py-2.5 pr-4 font-medium">Status</th>
                              <th className="py-2.5 text-right font-medium">Amount</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#DAD7CD]/60">
                            {payments.map((pay) => (
                              <tr key={pay.id}>
                                <td className="py-3 pr-4 font-mono text-xs tabular-nums">{pay.paidAt}</td>
                                <td className="py-3 pr-4">{pay.planName}</td>
                                <td className="py-3 pr-4 text-xs">{pay.method}</td>
                                <td className="py-3 pr-4 text-xs capitalize font-medium">{pay.status}</td>
                                <td className="py-3 text-right font-mono tabular-nums">
                                  {formatCurrency(pay.amount, pay.currency)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div className="rounded-2xl bg-white border border-[#DAD7CD] p-7 max-w-2xl space-y-6">
                    <div>
                      <h2 className="font-display text-2xl text-[#28352B]">Update Basic Information</h2>
                      <p className="text-xs text-[#28352B]/70 mt-1">
                        Membership dates and plan assignments are managed by STUDIO SHAKTI administration.
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <label className="inline-flex items-center gap-2 rounded-full border border-[#DAD7CD] bg-[#F5F1E8] px-4 py-2 text-xs font-medium text-[#28352B] hover:border-[#344E41] cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Profile Photograph</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Full Name</label>
                          <input
                            type="text"
                            required
                            maxLength={120}
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/40 px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Phone Number</label>
                          <input
                            type="tel"
                            required
                            maxLength={24}
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/40 px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Training Goal</label>
                        <input
                          type="text"
                          maxLength={160}
                          value={goal}
                          onChange={(e) => setGoal(e.target.value)}
                          className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/40 px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Address</label>
                        <input
                          type="text"
                          maxLength={240}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/40 px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Emergency Contact</label>
                        <input
                          type="text"
                          maxLength={120}
                          value={emergencyContact}
                          onChange={(e) => setEmergencyContact(e.target.value)}
                          className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/40 px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                        />
                      </div>

                      {profileNotice && (
                        <p className="text-xs font-medium text-[#344E41]">{profileNotice}</p>
                      )}

                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="rounded-full bg-[#344E41] px-6 py-3 text-sm font-medium text-[#F5F1E8] hover:bg-[#28352B] transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {savingProfile ? 'Saving...' : 'Save Profile Changes'}
                      </button>
                    </form>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
