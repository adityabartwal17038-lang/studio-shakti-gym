import React, { useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Edit3,
  History,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AttendanceRecord,
  DietPlan,
  MemberRecord,
  MembershipPlan,
  MembershipStatus,
  PaymentRecord,
  WorkoutPlan,
  addDaysIsoDate,
  computeMembershipStatus,
  computeRemainingDays,
  formatCurrency,
  todayIsoDate,
} from '../../types/studio';
import {
  OperationType,
  compressImageToDataUrl,
  db,
  handleFirestoreError,
} from '../../lib/firebase';

interface AdminMembersTabProps {
  members: MemberRecord[];
  plans: MembershipPlan[];
  payments: PaymentRecord[];
  attendance: AttendanceRecord[];
  workoutPlans: WorkoutPlan[];
  dietPlans: DietPlan[];
  onRefresh: () => void;
}

export function AdminMembersTab({
  members,
  plans,
  payments,
  attendance,
  workoutPlans,
  dietPlans,
  onRefresh,
}: AdminMembersTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | MembershipStatus>('All');

  // Add / Edit Member Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberRecord | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Non-binary' | 'Prefer not to say'>('Prefer not to say');
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [goal, setGoal] = useState('Strength & Wellness');
  const [planId, setPlanId] = useState(plans[0]?.id || 'monthly');
  const [startDate, setStartDate] = useState(todayIsoDate());
  const [expiryDate, setExpiryDate] = useState(addDaysIsoDate(todayIsoDate(), 30));
  const [enrollmentState, setEnrollmentState] = useState<'approved' | 'pending'>('approved');
  const [assignedWorkoutId, setAssignedWorkoutId] = useState('');
  const [assignedDietId, setAssignedDietId] = useState('');
  const [notes, setNotes] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [pendingAvatarDataUrl, setPendingAvatarDataUrl] = useState('');
  const [saving, setSaving] = useState(false);

  // Member History Drawer
  const [historyMember, setHistoryMember] = useState<MemberRecord | null>(null);

  // Renew Membership Modal
  const [renewMember, setRenewMember] = useState<MemberRecord | null>(null);
  const [renewPlanId, setRenewPlanId] = useState(plans[0]?.id || 'monthly');
  const [renewMethod, setRenewMethod] = useState<'UPI' | 'Card' | 'Bank Transfer' | 'Cash'>('UPI');
  const [renewSaving, setRenewSaving] = useState(false);

  const openAddModal = () => {
    const defaultPlan = plans[0];
    const today = todayIsoDate();
    setEditingMember(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setGender('Prefer not to say');
    setAddress('');
    setEmergencyContact('');
    setGoal('Strength & Wellness');
    setPlanId(defaultPlan?.id || 'monthly');
    setStartDate(today);
    setExpiryDate(addDaysIsoDate(today, defaultPlan?.durationDays || 30));
    setEnrollmentState('approved');
    setAssignedWorkoutId('');
    setAssignedDietId('');
    setNotes('');
    setAvatarPreview('');
    setPendingAvatarDataUrl('');
    setModalOpen(true);
  };

  const openEditModal = async (m: MemberRecord) => {
    setEditingMember(m);
    setFullName(m.fullName);
    setEmail(m.email);
    setPhone(m.phone);
    setGender(m.gender);
    setAddress(m.address);
    setEmergencyContact(m.emergencyContact);
    setGoal(m.goal);
    setPlanId(m.planId);
    setStartDate(m.startDate);
    setExpiryDate(m.expiryDate);
    setEnrollmentState(m.enrollmentState);
    setAssignedWorkoutId(m.assignedWorkoutId);
    setAssignedDietId(m.assignedDietId);
    setNotes(m.notes);
    setAvatarPreview(m.photoUrl);
    setPendingAvatarDataUrl('');
    setModalOpen(true);

    try {
      const avSnap = await getDoc(doc(db, 'memberAvatars', m.id));
      if (avSnap.exists()) {
        const d = avSnap.data() as { dataUrl?: string };
        if (d.dataUrl) setAvatarPreview(d.dataUrl);
      }
    } catch {
      // Optional avatar lookup
    }
  };

  const handlePlanChangeInForm = (newPlanId: string) => {
    setPlanId(newPlanId);
    const found = plans.find((p) => p.id === newPlanId);
    if (found) {
      setExpiryDate(addDaysIsoDate(startDate, found.durationDays));
    }
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageToDataUrl(file);
    setPendingAvatarDataUrl(dataUrl);
    setAvatarPreview(dataUrl);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenPlan = plans.find((p) => p.id === planId);
    setSaving(true);
    try {
      const payload = {
        authUid: editingMember?.authUid || '',
        fullName: fullName.trim().slice(0, 120),
        email: email.trim().toLowerCase().slice(0, 160),
        phone: phone.trim().slice(0, 24),
        gender,
        address: address.trim().slice(0, 240),
        emergencyContact: emergencyContact.trim().slice(0, 120),
        goal: goal.trim().slice(0, 160),
        photoUrl: (editingMember?.photoUrl || '').slice(0, 500),
        planId,
        planName: (chosenPlan?.name || editingMember?.planName || 'Monthly Sanctuary').slice(0, 80),
        startDate,
        expiryDate,
        enrollmentState,
        assignedWorkoutId,
        assignedDietId,
        notes: notes.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      };

      let targetId = editingMember?.id;
      if (editingMember) {
        await updateDoc(doc(db, 'members', editingMember.id), payload);
      } else {
        const createdRef = await addDoc(collection(db, 'members'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        targetId = createdRef.id;
      }

      if (pendingAvatarDataUrl && targetId) {
        await setDoc(doc(db, 'memberAvatars', targetId), {
          memberId: targetId,
          ownerUid: editingMember?.authUid || '',
          dataUrl: pendingAvatarDataUrl,
          updatedAt: serverTimestamp(),
        });
      }

      setModalOpen(false);
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'members');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMember = async (m: MemberRecord) => {
    try {
      await deleteDoc(doc(db, 'members', m.id));
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `members/${m.id}`);
    }
  };

  const handleConfirmRenew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewMember) return;
    const plan = plans.find((p) => p.id === renewPlanId) || plans[0];
    if (!plan) return;

    const baseDate =
      computeRemainingDays(renewMember.expiryDate) > 0
        ? renewMember.expiryDate
        : todayIsoDate();
    const newExpiry = addDaysIsoDate(baseDate, plan.durationDays);

    setRenewSaving(true);
    try {
      await updateDoc(doc(db, 'members', renewMember.id), {
        planId: plan.id,
        planName: plan.name,
        expiryDate: newExpiry,
        enrollmentState: 'approved',
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'payments'), {
        memberId: renewMember.id,
        memberName: renewMember.fullName,
        memberPhone: renewMember.phone,
        memberUid: renewMember.authUid,
        memberEmail: renewMember.email,
        planId: plan.id,
        planName: plan.name,
        amount: plan.price,
        currency: plan.currency,
        method: renewMethod,
        status: 'paid',
        paidAt: todayIsoDate(),
        notes: `Membership renewed (${plan.durationLabel})`,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setRenewMember(null);
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `members/${renewMember.id}`);
    } finally {
      setRenewSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Full Name',
      'Email',
      'Phone',
      'Plan',
      'Start Date',
      'Expiry Date',
      'Status',
      'Remaining Days',
      'Goal',
    ];
    const rows = filteredMembers.map((m) => [
      m.fullName,
      m.email,
      m.phone,
      m.planName,
      m.startDate,
      m.expiryDate,
      computeMembershipStatus(m.expiryDate),
      String(Math.max(0, computeRemainingDays(m.expiryDate))),
      m.goal,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studio-shakti-members-${todayIsoDate()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredMembers = members.filter((m) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.fullName.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q);
    const status = computeMembershipStatus(m.expiryDate);
    const matchesStatus = statusFilter === 'All' || status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const memberPayments = historyMember
    ? payments.filter((p) => p.memberId === historyMember.id || (historyMember.authUid && p.memberUid === historyMember.authUid))
    : [];
  const memberAttendance = historyMember
    ? attendance.filter((a) => a.memberId === historyMember.id)
    : [];

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-[#28352B]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or phone..."
              className="w-full rounded-xl border border-[#DAD7CD] bg-white pl-10 pr-4 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#DAD7CD]">
            {(['All', 'Active', 'Expiring Soon', 'Expired'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === s
                    ? 'bg-[#344E41] text-[#F5F1E8]'
                    : 'text-[#28352B]/75 hover:text-[#28352B]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-full border border-[#DAD7CD] bg-white px-4 py-2.5 text-xs font-medium text-[#28352B] hover:border-[#344E41] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-full bg-[#344E41] px-5 py-2.5 text-xs font-medium text-[#F5F1E8] hover:bg-[#28352B] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {/* Members Table */}
      <div className="rounded-2xl bg-white border border-[#DAD7CD] overflow-hidden">
        {filteredMembers.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-[#28352B]/75">No matching members found.</p>
            <button
              type="button"
              onClick={openAddModal}
              className="rounded-full bg-[#344E41] px-5 py-2 text-xs font-medium text-[#F5F1E8] cursor-pointer"
            >
              Add First Member
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DAD7CD] bg-[#F5F1E8]/60 text-xs text-[#28352B]/70">
                  <th className="py-3.5 px-5 font-medium">Member</th>
                  <th className="py-3.5 px-4 font-medium">Phone</th>
                  <th className="py-3.5 px-4 font-medium">Plan</th>
                  <th className="py-3.5 px-4 font-medium">Dates</th>
                  <th className="py-3.5 px-4 font-medium">Remaining</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DAD7CD]/60">
                {filteredMembers.map((m) => {
                  const status = computeMembershipStatus(m.expiryDate);
                  const days = computeRemainingDays(m.expiryDate);
                  return (
                    <tr key={m.id} className="hover:bg-[#F5F1E8]/40">
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-[#28352B]">{m.fullName}</p>
                        <p className="text-xs text-[#28352B]/65">{m.email || 'Walk-in member'}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">{m.phone}</td>
                      <td className="py-3.5 px-4 text-xs">
                        <span className="font-medium text-[#28352B]">{m.planName}</span>
                        {m.enrollmentState === 'pending' && (
                          <span className="block text-amber-700">Pending Approval</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#28352B]/80">
                        {m.startDate} → {m.expiryDate}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                        {days >= 0 ? `${days}d` : '0d'}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 font-medium ${
                            status === 'Active'
                              ? 'text-emerald-800'
                              : status === 'Expiring Soon'
                              ? 'text-amber-700'
                              : 'text-red-700'
                          }`}
                        >
                          {status === 'Active' ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          )}
                          {status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Renew Membership"
                            onClick={() => {
                              setRenewMember(m);
                              setRenewPlanId(m.planId || plans[0]?.id || 'monthly');
                            }}
                            className="p-2 rounded-lg border border-[#DAD7CD] text-[#344E41] hover:bg-[#344E41] hover:text-white transition-colors cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="View History"
                            onClick={() => setHistoryMember(m)}
                            className="p-2 rounded-lg border border-[#DAD7CD] text-[#28352B] hover:bg-[#F5F1E8] transition-colors cursor-pointer"
                          >
                            <History className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Edit Member"
                            onClick={() => void openEditModal(m)}
                            className="p-2 rounded-lg border border-[#DAD7CD] text-[#28352B] hover:bg-[#F5F1E8] transition-colors cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete Member"
                            onClick={() => void handleDeleteMember(m)}
                            className="p-2 rounded-lg border border-[#DAD7CD] text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Member Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/65 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="my-8 max-w-2xl w-full rounded-2xl bg-[#F5F1E8] border border-[#DAD7CD] p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#DAD7CD] pb-4">
              <h3 className="font-display text-3xl text-[#28352B]">
                {editingMember ? 'Edit Member Details' : 'Register New Member'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full border border-[#DAD7CD] bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMember} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-xl bg-white border border-[#DAD7CD] overflow-hidden flex items-center justify-center shrink-0">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Member portrait preview"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-2xl text-[#344E41]">
                      {(fullName || 'S').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <label className="inline-flex items-center gap-2 rounded-full border border-[#DAD7CD] bg-white px-4 py-2 text-xs font-medium cursor-pointer hover:border-[#344E41]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Profile Photo</span>
                  <input type="file" accept="image/*" onChange={handleAvatarFile} className="sr-only" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    maxLength={24}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as typeof gender)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Membership Plan</label>
                  <select
                    value={planId}
                    onChange={(e) => handlePlanChangeInForm(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({formatCurrency(p.price, p.currency)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Enrollment Status</label>
                  <select
                    value={enrollmentState}
                    onChange={(e) => setEnrollmentState(e.target.value as 'approved' | 'pending')}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="approved">Approved / Active</option>
                    <option value="pending">Pending Verification</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Expiry Date</label>
                  <input
                    type="date"
                    required
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Assigned Workout Plan</label>
                  <select
                    value={assignedWorkoutId}
                    onChange={(e) => setAssignedWorkoutId(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="">None</option>
                    {workoutPlans.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.title} ({w.category})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Assigned Diet Plan</label>
                  <select
                    value={assignedDietId}
                    onChange={(e) => setAssignedDietId(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="">None</option>
                    {dietPlans.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} ({d.category})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Goal</label>
                  <input
                    type="text"
                    maxLength={160}
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Emergency Contact</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Address / Coach Notes</label>
                <input
                  type="text"
                  maxLength={240}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Address"
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm mb-2"
                />
                <input
                  type="text"
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Internal coach notes"
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#DAD7CD] bg-white px-5 py-2.5 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#344E41] px-6 py-2.5 text-xs font-medium text-[#F5F1E8] hover:bg-[#28352B] cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingMember ? 'Save Changes' : 'Create Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Renew Membership Modal */}
      {renewMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/65 backdrop-blur-sm p-4"
          onClick={() => setRenewMember(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full rounded-2xl bg-[#F5F1E8] border border-[#DAD7CD] p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#DAD7CD] pb-3">
              <h3 className="font-display text-2xl text-[#28352B]">Renew Membership</h3>
              <button
                type="button"
                onClick={() => setRenewMember(null)}
                className="p-1.5 rounded-full bg-white border border-[#DAD7CD] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmRenew} className="space-y-4">
              <p className="text-sm text-[#28352B]/80">
                Renewing for <span className="font-semibold">{renewMember.fullName}</span>{' '}
                (current expiry: <span className="font-mono">{renewMember.expiryDate}</span>).
              </p>

              <div>
                <label className="block text-xs font-medium mb-1">Renewal Plan</label>
                <select
                  value={renewPlanId}
                  onChange={(e) => setRenewPlanId(e.target.value)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {formatCurrency(p.price, p.currency)} ({p.durationLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Payment Method</label>
                <select
                  value={renewMethod}
                  onChange={(e) => setRenewMethod(e.target.value as typeof renewMethod)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={renewSaving}
                className="w-full rounded-full bg-[#344E41] py-3 text-xs font-medium text-[#F5F1E8] hover:bg-[#28352B] cursor-pointer"
              >
                {renewSaving ? 'Renewing...' : 'Confirm Renewal & Log Paid Payment'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Member History Modal */}
      {historyMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/65 backdrop-blur-sm p-4 overflow-y-auto"
          onClick={() => setHistoryMember(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="my-8 max-w-2xl w-full rounded-2xl bg-[#F5F1E8] border border-[#DAD7CD] p-7 shadow-2xl space-y-6"
          >
            <div className="flex items-center justify-between border-b border-[#DAD7CD] pb-4">
              <div>
                <h3 className="font-display text-3xl text-[#28352B]">{historyMember.fullName}</h3>
                <p className="text-xs text-[#344E41]">
                  {historyMember.planName} · {historyMember.startDate} to {historyMember.expiryDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryMember(null)}
                className="p-2 rounded-full bg-white border border-[#DAD7CD] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="font-display text-xl">Payment Ledger ({memberPayments.length})</h4>
              {memberPayments.length === 0 ? (
                <p className="text-xs text-[#28352B]/70">No payment records found.</p>
              ) : (
                <div className="rounded-xl bg-white border border-[#DAD7CD] divide-y divide-[#DAD7CD]/60">
                  {memberPayments.map((p) => (
                    <div key={p.id} className="px-4 py-3 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-medium">{p.planName}</span>
                        <span className="text-[#28352B]/65 ml-2 font-mono">{p.paidAt}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="capitalize">{p.status}</span>
                        <span className="font-mono font-medium">
                          {formatCurrency(p.amount, p.currency)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h4 className="font-display text-xl">Attendance History ({memberAttendance.length})</h4>
              {memberAttendance.length === 0 ? (
                <p className="text-xs text-[#28352B]/70">No check-ins logged.</p>
              ) : (
                <div className="rounded-xl bg-white border border-[#DAD7CD] divide-y divide-[#DAD7CD]/60">
                  {memberAttendance.map((a) => (
                    <div key={a.id} className="px-4 py-3 flex items-center justify-between text-xs">
                      <span className="font-mono">{a.dateKey}</span>
                      <span>Status: {a.membershipStatusAtEntry}</span>
                      <span>{a.isCheckedIn ? 'Checked In' : `Checked Out (${a.checkOutTime})`}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
