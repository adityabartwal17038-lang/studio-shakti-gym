import React, { useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Edit3, Plus, X } from 'lucide-react';
import {
  MemberRecord,
  MembershipPlan,
  PaymentRecord,
  formatCurrency,
  todayIsoDate,
} from '../../types/studio';
import { OperationType, db, handleFirestoreError } from '../../lib/firebase';

interface AdminFinancePlansTabProps {
  members: MemberRecord[];
  plans: MembershipPlan[];
  payments: PaymentRecord[];
  onRefresh: () => void;
}

export function AdminFinancePlansTab({
  members,
  plans,
  payments,
  onRefresh,
}: AdminFinancePlansTabProps) {
  // Record payment modal
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || '');
  const [selectedPlanId, setSelectedPlanId] = useState(plans[0]?.id || 'monthly');
  const [amount, setAmount] = useState(String(plans[0]?.price || 6500));
  const [method, setMethod] = useState<'UPI' | 'Card' | 'Bank Transfer' | 'Cash'>('UPI');
  const [status, setStatus] = useState<'paid' | 'pending' | 'overdue'>('paid');
  const [paidAt, setPaidAt] = useState(todayIsoDate());
  const [notes, setNotes] = useState('');
  const [savingPay, setSavingPay] = useState(false);

  // Edit plan modal
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [planName, setPlanName] = useState('');
  const [planTagline, setPlanTagline] = useState('');
  const [planPrice, setPlanPrice] = useState('');
  const [planDays, setPlanDays] = useState('');
  const [planDurationLabel, setPlanDurationLabel] = useState('');
  const [planFacilitiesText, setPlanFacilitiesText] = useState('');
  const [planFeatured, setPlanFeatured] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);

  const openPayModal = () => {
    const m = members[0];
    const p = plans[0];
    setSelectedMemberId(m?.id || '');
    setSelectedPlanId(p?.id || 'monthly');
    setAmount(String(p?.price || 6500));
    setMethod('UPI');
    setStatus('paid');
    setPaidAt(todayIsoDate());
    setNotes('');
    setPayModalOpen(true);
  };

  const handlePlanSelectForPayment = (pid: string) => {
    setSelectedPlanId(pid);
    const p = plans.find((item) => item.id === pid);
    if (p) setAmount(String(p.price));
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const member = members.find((m) => m.id === selectedMemberId);
    const plan = plans.find((p) => p.id === selectedPlanId);
    if (!member || !plan) return;

    setSavingPay(true);
    try {
      await addDoc(collection(db, 'payments'), {
        memberId: member.id,
        memberName: member.fullName,
        memberPhone: member.phone,
        memberUid: member.authUid,
        memberEmail: member.email,
        planId: plan.id,
        planName: plan.name,
        amount: Math.max(0, Number(amount) || 0),
        currency: plan.currency,
        method,
        status,
        paidAt,
        notes: notes.trim().slice(0, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setPayModalOpen(false);
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'payments');
    } finally {
      setSavingPay(false);
    }
  };

  const handleStatusChange = async (
    payment: PaymentRecord,
    newStatus: PaymentRecord['status']
  ) => {
    try {
      await updateDoc(doc(db, 'payments', payment.id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `payments/${payment.id}`);
    }
  };

  const openPlanEditor = (plan: MembershipPlan) => {
    setEditingPlan(plan);
    setPlanName(plan.name);
    setPlanTagline(plan.tagline);
    setPlanPrice(String(plan.price));
    setPlanDays(String(plan.durationDays));
    setPlanDurationLabel(plan.durationLabel);
    setPlanFacilitiesText(plan.facilities.join('\n'));
    setPlanFeatured(plan.featured);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    const facilities = planFacilitiesText
      .split('\n')
      .map((s) => s.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 12);
    if (facilities.length === 0) return;

    setSavingPlan(true);
    try {
      await setDoc(doc(db, 'plans', editingPlan.id), {
        slug: editingPlan.slug,
        name: planName.trim().slice(0, 80),
        tagline: planTagline.trim().slice(0, 160),
        price: Math.max(0, Number(planPrice) || 0),
        currency: editingPlan.currency || 'INR',
        durationDays: Math.max(1, Number(planDays) || 30),
        durationLabel: planDurationLabel.trim().slice(0, 40),
        facilities,
        featured: planFeatured,
        updatedAt: serverTimestamp(),
      });
      setEditingPlan(null);
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `plans/${editingPlan.id}`);
    } finally {
      setSavingPlan(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Membership Plan Pricing & Facilities Configurator */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-2xl text-[#28352B]">Membership Plans Configuration</h2>
          <p className="text-xs text-[#28352B]/70 mt-0.5">
            Changes saved here update the public STUDIO SHAKTI membership cards immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {plans.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl bg-white border border-[#DAD7CD] p-6 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#344E41] mb-1">
                  <span>{p.durationLabel}</span>
                  {p.featured && <span className="font-semibold">Featured</span>}
                </div>
                <h3 className="font-display text-2xl text-[#28352B]">{p.name}</h3>
                <p className="font-mono text-xl font-medium text-[#344E41] tabular-nums mt-2">
                  {formatCurrency(p.price, p.currency)}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-[#28352B]/75">
                  {p.facilities.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => openPlanEditor(p)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DAD7CD] bg-[#F5F1E8] px-4 py-2 text-xs font-medium text-[#28352B] hover:border-[#344E41] cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Price &amp; Facilities</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Payments Ledger */}
      <div className="rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-[#28352B]">Payments Ledger</h2>
            <p className="text-xs text-[#28352B]/70 mt-0.5">
              Record club payments and update verification statuses.
            </p>
          </div>
          <button
            type="button"
            disabled={members.length === 0}
            onClick={openPayModal}
            className="inline-flex items-center gap-2 rounded-full bg-[#344E41] px-5 py-2.5 text-xs font-medium text-[#F5F1E8] hover:bg-[#28352B] cursor-pointer disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Record Payment</span>
          </button>
        </div>

        {payments.length === 0 ? (
          <p className="text-sm text-[#28352B]/65">No payment records logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DAD7CD] text-xs text-[#28352B]/65">
                  <th className="py-2.5 pr-4 font-medium">Date</th>
                  <th className="py-2.5 pr-4 font-medium">Member</th>
                  <th className="py-2.5 pr-4 font-medium">Plan</th>
                  <th className="py-2.5 pr-4 font-medium">Method</th>
                  <th className="py-2.5 pr-4 font-medium">Amount</th>
                  <th className="py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DAD7CD]/60">
                {payments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums">{pay.paidAt}</td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#28352B]">{pay.memberName}</p>
                      <p className="text-xs text-[#28352B]/60 font-mono">{pay.memberPhone}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs">{pay.planName}</td>
                    <td className="py-3 pr-4 text-xs">{pay.method}</td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums font-medium">
                      {formatCurrency(pay.amount, pay.currency)}
                    </td>
                    <td className="py-3">
                      <select
                        value={pay.status}
                        onChange={(e) =>
                          void handleStatusChange(pay, e.target.value as PaymentRecord['status'])
                        }
                        className="rounded-lg border border-[#DAD7CD] bg-[#F5F1E8]/60 px-2.5 py-1 text-xs capitalize focus:border-[#344E41] focus:outline-none"
                      >
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                        <option value="overdue">Overdue</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      {payModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/65 backdrop-blur-sm p-4"
          onClick={() => setPayModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full rounded-2xl bg-[#F5F1E8] border border-[#DAD7CD] p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DAD7CD] pb-3">
              <h3 className="font-display text-2xl text-[#28352B]">Record Payment</h3>
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="p-1.5 rounded-full bg-white border border-[#DAD7CD] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Member</label>
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Plan</label>
                <select
                  value={selectedPlanId}
                  onChange={(e) => handlePlanSelectForPayment(e.target.value)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Amount (INR)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Payment Date</label>
                  <input
                    type="date"
                    required
                    value={paidAt}
                    onChange={(e) => setPaidAt(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Method</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as typeof method)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as typeof status)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  >
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Notes</label>
                <input
                  type="text"
                  maxLength={300}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Receipt reference or notes"
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingPay}
                className="w-full rounded-full bg-[#344E41] py-3 text-xs font-medium text-[#F5F1E8] hover:bg-[#28352B] cursor-pointer"
              >
                {savingPay ? 'Recording...' : 'Save Payment Entry'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Membership Plan Modal */}
      {editingPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/65 backdrop-blur-sm p-4"
          onClick={() => setEditingPlan(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-2xl bg-[#F5F1E8] border border-[#DAD7CD] p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DAD7CD] pb-3">
              <h3 className="font-display text-2xl text-[#28352B]">Edit Membership Plan</h3>
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="p-1.5 rounded-full bg-white border border-[#DAD7CD] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Plan Name</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Price (INR)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={planPrice}
                    onChange={(e) => setPlanPrice(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={planDays}
                    onChange={(e) => setPlanDays(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Duration Label</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={planDurationLabel}
                    onChange={(e) => setPlanDurationLabel(e.target.value)}
                    className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Tagline</label>
                <input
                  type="text"
                  maxLength={160}
                  value={planTagline}
                  onChange={(e) => setPlanTagline(e.target.value)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Facilities Included (one per line, max 12)
                </label>
                <textarea
                  rows={4}
                  required
                  value={planFacilitiesText}
                  onChange={(e) => setPlanFacilitiesText(e.target.value)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={planFeatured}
                  onChange={(e) => setPlanFeatured(e.target.checked)}
                />
                <span>Highlight as Featured Plan</span>
              </label>

              <button
                type="submit"
                disabled={savingPlan}
                className="w-full rounded-full bg-[#344E41] py-3 text-xs font-medium text-[#F5F1E8] hover:bg-[#28352B] cursor-pointer"
              >
                {savingPlan ? 'Saving Plan...' : 'Save Plan Updates'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
