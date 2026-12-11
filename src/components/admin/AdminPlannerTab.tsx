import React, { useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { Plus, Trash2, UserCheck, X } from 'lucide-react';
import {
  DietCategory,
  DietPlan,
  InquiryRecord,
  MemberRecord,
  WorkoutCategory,
  WorkoutPlan,
} from '../../types/studio';
import { OperationType, db, handleFirestoreError } from '../../lib/firebase';

interface AdminPlannerTabProps {
  members: MemberRecord[];
  workoutPlans: WorkoutPlan[];
  dietPlans: DietPlan[];
  inquiries: InquiryRecord[];
  adminName: string;
  onRefresh: () => void;
}

const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Weight Loss',
  'Muscle Building',
  'Strength Training',
];

const DIET_CATEGORIES: DietCategory[] = [
  'Weight Gain',
  'Weight Loss',
  'Muscle Building',
  'Balanced Nutrition',
];

export function AdminPlannerTab({
  members,
  workoutPlans,
  dietPlans,
  inquiries,
  adminName,
  onRefresh,
}: AdminPlannerTabProps) {
  const [section, setSection] = useState<'assign' | 'workouts' | 'diets' | 'inquiries'>('assign');

  // Assign to Member
  const [targetMemberId, setTargetMemberId] = useState(members[0]?.id || '');
  const [assignWorkoutId, setAssignWorkoutId] = useState(workoutPlans[0]?.id || '');
  const [assignDietId, setAssignDietId] = useState(dietPlans[0]?.id || '');
  const [assignSaving, setAssignSaving] = useState(false);
  const [assignNotice, setAssignNotice] = useState('');

  // Create Workout Modal
  const [wModal, setWModal] = useState(false);
  const [wTitle, setWTitle] = useState('');
  const [wCategory, setWCategory] = useState<WorkoutCategory>('Strength Training');
  const [wWeeks, setWWeeks] = useState('8');
  const [wSessions, setWSessions] = useState('4');
  const [wDesc, setWDesc] = useState('');
  const [wSchedule, setWSchedule] = useState('');

  // Create Diet Modal
  const [dModal, setDModal] = useState(false);
  const [dTitle, setDTitle] = useState('');
  const [dCategory, setDCategory] = useState<DietCategory>('Muscle Building');
  const [dCal, setDCal] = useState('2400');
  const [dProt, setDProt] = useState('160');
  const [dCarb, setDCarb] = useState('250');
  const [dFat, setDFat] = useState('75');
  const [dDesc, setDDesc] = useState('');
  const [dMeals, setDMeals] = useState('');

  const handleAssignToMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const m = members.find((item) => item.id === targetMemberId);
    if (!m) return;
    setAssignSaving(true);
    setAssignNotice('');
    try {
      await updateDoc(doc(db, 'members', m.id), {
        assignedWorkoutId: assignWorkoutId,
        assignedDietId: assignDietId,
        updatedAt: serverTimestamp(),
      });
      setAssignNotice(`Personalized workout & diet assigned to ${m.fullName}.`);
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `members/${m.id}`);
    } finally {
      setAssignSaving(false);
    }
  };

  const handleCreateWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'workoutPlans'), {
        title: wTitle.trim().slice(0, 120),
        category: wCategory,
        durationWeeks: Math.max(1, Number(wWeeks) || 8),
        sessionsPerWeek: Math.max(1, Math.min(7, Number(wSessions) || 4)),
        description: wDesc.trim().slice(0, 400),
        scheduleSummary: wSchedule.trim().slice(0, 1500),
        createdBy: adminName.slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setWModal(false);
      setWTitle('');
      setWDesc('');
      setWSchedule('');
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'workoutPlans');
    }
  };

  const handleCreateDiet = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'dietPlans'), {
        title: dTitle.trim().slice(0, 120),
        category: dCategory,
        dailyCalories: Math.max(800, Number(dCal) || 2200),
        proteinGrams: Math.max(20, Number(dProt) || 150),
        carbsGrams: Math.max(10, Number(dCarb) || 220),
        fatsGrams: Math.max(10, Number(dFat) || 70),
        description: dDesc.trim().slice(0, 400),
        mealPlanSummary: dMeals.trim().slice(0, 1500),
        createdBy: adminName.slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setDModal(false);
      setDTitle('');
      setDDesc('');
      setDMeals('');
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'dietPlans');
    }
  };

  const handleInquiryStatus = async (
    inq: InquiryRecord,
    status: InquiryRecord['status']
  ) => {
    try {
      await updateDoc(doc(db, 'inquiries', inq.id), { status });
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${inq.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-[#DAD7CD] w-fit">
        {(
          [
            { id: 'assign', label: 'Assign to Member' },
            { id: 'workouts', label: `Workout Templates (${workoutPlans.length})` },
            { id: 'diets', label: `Diet Protocols (${dietPlans.length})` },
            { id: 'inquiries', label: `Contact Inquiries (${inquiries.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              section === tab.id
                ? 'bg-[#344E41] text-[#F5F1E8]'
                : 'text-[#28352B]/75 hover:text-[#28352B]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {section === 'assign' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-2xl text-[#28352B]">
                Assign Personalized Plans
              </h2>
              <p className="text-xs text-[#28352B]/70 mt-1">
                Select any member to assign their active training split and nutrition protocol.
              </p>
            </div>

            {members.length === 0 ? (
              <p className="text-sm text-[#28352B]/65">Add members first to assign plans.</p>
            ) : (
              <form onSubmit={handleAssignToMember} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Member</label>
                  <select
                    value={targetMemberId}
                    onChange={(e) => setTargetMemberId(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/50 px-3.5 py-2.5 text-sm"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.phone})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Workout Plan</label>
                  <select
                    value={assignWorkoutId}
                    onChange={(e) => setAssignWorkoutId(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/50 px-3.5 py-2.5 text-sm"
                  >
                    <option value="">None</option>
                    {workoutPlans.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.title} · {w.category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Diet Plan</label>
                  <select
                    value={assignDietId}
                    onChange={(e) => setAssignDietId(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/50 px-3.5 py-2.5 text-sm"
                  >
                    <option value="">None</option>
                    {dietPlans.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} · {d.category}
                      </option>
                    ))}
                  </select>
                </div>

                {assignNotice && (
                  <p className="text-xs font-medium text-[#344E41]">{assignNotice}</p>
                )}

                <button
                  type="submit"
                  disabled={assignSaving}
                  className="inline-flex items-center justify-center gap-2 w-full rounded-full bg-[#344E41] py-3 text-xs font-medium text-[#F5F1E8] hover:bg-[#28352B] cursor-pointer"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>{assignSaving ? 'Assigning...' : 'Assign Plans to Member'}</span>
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-7 space-y-4">
            <h3 className="font-display text-2xl text-[#28352B]">Current Member Assignments</h3>
            <div className="divide-y divide-[#DAD7CD]/60">
              {members.map((m) => {
                const w = workoutPlans.find((item) => item.id === m.assignedWorkoutId);
                const d = dietPlans.find((item) => item.id === m.assignedDietId);
                return (
                  <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <p className="font-medium text-sm text-[#28352B]">{m.fullName}</p>
                      <p className="text-[#28352B]/65">{m.goal}</p>
                    </div>
                    <div className="text-left sm:text-right space-y-0.5">
                      <p className="text-[#344E41]">
                        Workout: <span className="font-medium">{w ? w.title : 'Unassigned'}</span>
                      </p>
                      <p className="text-[#28352B]/75">
                        Diet: <span className="font-medium">{d ? d.title : 'Unassigned'}</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {section === 'workouts' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-[#28352B]">Workout Programs</h2>
            <button
              type="button"
              onClick={() => setWModal(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#344E41] px-5 py-2.5 text-xs font-medium text-[#F5F1E8] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Workout Plan</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {workoutPlans.map((wp) => (
              <div key={wp.id} className="rounded-2xl bg-white border border-[#DAD7CD] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#344E41] font-medium">
                    {wp.category} · {wp.durationWeeks}w · {wp.sessionsPerWeek}x/wk
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDoc(doc(db, 'workoutPlans', wp.id));
                      onRefresh();
                    }}
                    className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="font-display text-2xl">{wp.title}</h3>
                <p className="text-xs text-[#28352B]/75">{wp.description}</p>
                <pre className="whitespace-pre-wrap rounded-xl bg-[#F5F1E8] p-4 text-xs font-sans">
                  {wp.scheduleSummary}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'diets' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-[#28352B]">Diet &amp; Nutrition Protocols</h2>
            <button
              type="button"
              onClick={() => setDModal(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#344E41] px-5 py-2.5 text-xs font-medium text-[#F5F1E8] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Diet Plan</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dietPlans.map((dp) => (
              <div key={dp.id} className="rounded-2xl bg-white border border-[#DAD7CD] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#344E41] font-medium">
                    {dp.category} · {dp.dailyCalories} kcal
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDoc(doc(db, 'dietPlans', dp.id));
                      onRefresh();
                    }}
                    className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="font-display text-2xl">{dp.title}</h3>
                <div className="flex gap-4 font-mono text-xs text-[#344E41]">
                  <span>P: {dp.proteinGrams}g</span>
                  <span>C: {dp.carbsGrams}g</span>
                  <span>F: {dp.fatsGrams}g</span>
                </div>
                <p className="text-xs text-[#28352B]/75">{dp.description}</p>
                <pre className="whitespace-pre-wrap rounded-xl bg-[#F5F1E8] p-4 text-xs font-sans">
                  {dp.mealPlanSummary}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'inquiries' && (
        <div className="rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-2xl text-[#28352B]">Prospective Member Inquiries</h2>
          {inquiries.length === 0 ? (
            <p className="text-sm text-[#28352B]/65">No contact form submissions yet.</p>
          ) : (
            <div className="divide-y divide-[#DAD7CD]/60">
              {inquiries.map((inq) => (
                <div key={inq.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-medium text-sm text-[#28352B]">
                      {inq.name} · <span className="text-[#344E41]">{inq.interest}</span>
                    </p>
                    <p className="text-xs font-mono text-[#28352B]/70">
                      {inq.phone} · {inq.email}
                    </p>
                    <p className="text-xs text-[#28352B]/80 pt-1">{inq.message}</p>
                  </div>
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      void handleInquiryStatus(inq, e.target.value as InquiryRecord['status'])
                    }
                    className="rounded-lg border border-[#DAD7CD] bg-[#F5F1E8]/60 px-3 py-1.5 text-xs capitalize w-fit"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Workout Modal */}
      {wModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/65 backdrop-blur-sm p-4"
          onClick={() => setWModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-2xl bg-[#F5F1E8] border border-[#DAD7CD] p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DAD7CD] pb-3">
              <h3 className="font-display text-2xl">New Workout Plan</h3>
              <button type="button" onClick={() => setWModal(false)} className="p-1.5 rounded-full bg-white cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateWorkout} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Program Title"
                value={wTitle}
                onChange={(e) => setWTitle(e.target.value)}
                className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <select
                  value={wCategory}
                  onChange={(e) => setWCategory(e.target.value as WorkoutCategory)}
                  className="rounded-xl border border-[#DAD7CD] bg-white px-3 py-2 text-xs"
                >
                  {WORKOUT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={52}
                  value={wWeeks}
                  onChange={(e) => setWWeeks(e.target.value)}
                  placeholder="Weeks"
                  className="rounded-xl border border-[#DAD7CD] bg-white px-3 py-2 text-xs font-mono"
                />
                <input
                  type="number"
                  min={1}
                  max={7}
                  value={wSessions}
                  onChange={(e) => setWSessions(e.target.value)}
                  placeholder="Sessions/wk"
                  className="rounded-xl border border-[#DAD7CD] bg-white px-3 py-2 text-xs font-mono"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Short overview"
                value={wDesc}
                onChange={(e) => setWDesc(e.target.value)}
                className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="Day-by-day exercise split & sets/reps"
                value={wSchedule}
                onChange={(e) => setWSchedule(e.target.value)}
                className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#344E41] py-3 text-xs font-medium text-[#F5F1E8] cursor-pointer"
              >
                Save Workout Template
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create Diet Modal */}
      {dModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/65 backdrop-blur-sm p-4"
          onClick={() => setDModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-2xl bg-[#F5F1E8] border border-[#DAD7CD] p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DAD7CD] pb-3">
              <h3 className="font-display text-2xl">New Diet Plan</h3>
              <button type="button" onClick={() => setDModal(false)} className="p-1.5 rounded-full bg-white cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateDiet} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Diet Protocol Title"
                value={dTitle}
                onChange={(e) => setDTitle(e.target.value)}
                className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
              />
              <select
                value={dCategory}
                onChange={(e) => setDCategory(e.target.value as DietCategory)}
                className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
              >
                {DIET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-4 gap-2">
                <input
                  type="number"
                  min={800}
                  value={dCal}
                  onChange={(e) => setDCal(e.target.value)}
                  placeholder="kcal"
                  className="rounded-xl border border-[#DAD7CD] bg-white px-3 py-2 text-xs font-mono"
                />
                <input
                  type="number"
                  min={20}
                  value={dProt}
                  onChange={(e) => setDProt(e.target.value)}
                  placeholder="Prot (g)"
                  className="rounded-xl border border-[#DAD7CD] bg-white px-3 py-2 text-xs font-mono"
                />
                <input
                  type="number"
                  min={10}
                  value={dCarb}
                  onChange={(e) => setDCarb(e.target.value)}
                  placeholder="Carb (g)"
                  className="rounded-xl border border-[#DAD7CD] bg-white px-3 py-2 text-xs font-mono"
                />
                <input
                  type="number"
                  min={10}
                  value={dFat}
                  onChange={(e) => setDFat(e.target.value)}
                  placeholder="Fat (g)"
                  className="rounded-xl border border-[#DAD7CD] bg-white px-3 py-2 text-xs font-mono"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Short nutrition summary"
                value={dDesc}
                onChange={(e) => setDDesc(e.target.value)}
                className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="Meal timing & food structure"
                value={dMeals}
                onChange={(e) => setDMeals(e.target.value)}
                className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[#344E41] py-3 text-xs font-medium text-[#F5F1E8] cursor-pointer"
              >
                Save Diet Protocol
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
