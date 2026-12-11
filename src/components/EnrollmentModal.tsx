import React, { useState } from 'react';
import { User, signInWithPopup } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, collection, addDoc } from 'firebase/firestore';
import { X, ShieldCheck, ArrowRight } from 'lucide-react';
import {
  MembershipPlan,
  addDaysIsoDate,
  formatCurrency,
  todayIsoDate,
} from '../types/studio';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';

interface EnrollmentModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  plans: MembershipPlan[];
  initialPlan: MembershipPlan | null;
  hasExistingMemberRecord: boolean;
  onSuccessGoToPortal: () => void;
}

export function EnrollmentModal({
  open,
  onClose,
  user,
  plans,
  initialPlan,
  hasExistingMemberRecord,
  onSuccessGoToPortal,
}: EnrollmentModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState(
    initialPlan?.id || plans[0]?.id || 'monthly'
  );
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Non-binary' | 'Prefer not to say'>('Prefer not to say');
  const [goal, setGoal] = useState('Strength & Conditioning');
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Bank Transfer' | 'Cash'>('UPI');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0];

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user.displayName && !fullName) {
        setFullName(cred.user.displayName);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In cancelled or failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg('');

    const cleanName = (fullName || user.displayName || 'Studio Member').trim().slice(0, 120);
    const cleanPhone = phone.trim().slice(0, 24);
    if (cleanName.length < 2 || cleanPhone.length < 6) {
      setErrorMsg('Please enter your full name and a valid phone number.');
      return;
    }

    const start = todayIsoDate();
    const expiry = addDaysIsoDate(start, activePlan?.durationDays || 30);

    setBusy(true);
    try {
      await setDoc(doc(db, 'members', user.uid), {
        authUid: user.uid,
        fullName: cleanName,
        email: (user.email || '').toLowerCase().slice(0, 160),
        phone: cleanPhone,
        gender,
        address: address.trim().slice(0, 240),
        emergencyContact: emergencyContact.trim().slice(0, 120),
        goal: goal.trim().slice(0, 160),
        photoUrl: (user.photoURL || '').slice(0, 500),
        planId: activePlan?.id || 'monthly',
        planName: activePlan?.name || 'Monthly Sanctuary',
        startDate: start,
        expiryDate: expiry,
        enrollmentState: 'pending',
        assignedWorkoutId: '',
        assignedDietId: '',
        notes: 'Self-registered via Studio Shakti Portal',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'payments'), {
        memberId: user.uid,
        memberName: cleanName,
        memberPhone: cleanPhone,
        memberUid: user.uid,
        memberEmail: (user.email || '').toLowerCase().slice(0, 160),
        planId: activePlan?.id || 'monthly',
        planName: activePlan?.name || 'Monthly Sanctuary',
        amount: activePlan?.price || 6500,
        currency: activePlan?.currency || 'INR',
        method: paymentMethod,
        status: 'pending',
        paidAt: start,
        notes: 'Awaiting front-desk verification & activation',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      onSuccessGoToPortal();
      onClose();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `members/${user.uid}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#28352B]/70 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-8 max-w-xl w-full rounded-2xl bg-[#F5F1E8] border border-[#DAD7CD] p-7 sm:p-9 shadow-2xl text-[#28352B]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#DAD7CD] pb-5">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#344E41] font-medium">
              STUDIO SHAKTI · Access &amp; Enrollment
            </p>
            <h2 className="font-display text-3xl text-[#28352B] mt-1">
              {user
                ? hasExistingMemberRecord
                  ? 'Welcome back to your Portal'
                  : 'Complete Member Registration'
                : 'Sign In to Join or Access Portal'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="h-10 w-10 rounded-full border border-[#DAD7CD] bg-white flex items-center justify-center hover:bg-[#DAD7CD]/40 cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!user ? (
          <div className="py-8 space-y-6">
            <p className="text-sm text-[#28352B]/80 leading-relaxed">
              Sign in securely with your Google account to enroll in a membership plan, access your
              training &amp; nutrition protocols, or manage the club as an administrator.
            </p>
            {errorMsg && <p className="text-xs text-red-700 font-medium">{errorMsg}</p>}
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full flex items-center justify-center gap-3 rounded-full bg-[#344E41] py-3.5 px-6 text-sm font-medium text-[#F5F1E8] hover:bg-[#28352B] transition-colors cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{busy ? 'Authenticating...' : 'Continue with Google'}</span>
            </button>
          </div>
        ) : hasExistingMemberRecord ? (
          <div className="py-8 space-y-5">
            <p className="text-sm text-[#28352B]/80">
              You are signed in as <span className="font-medium text-[#28352B]">{user.email}</span>{' '}
              and already have an active club profile.
            </p>
            <button
              type="button"
              onClick={() => {
                onSuccessGoToPortal();
                onClose();
              }}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#344E41] py-3.5 px-6 text-sm font-medium text-[#F5F1E8] hover:bg-[#28352B] cursor-pointer"
            >
              <span>Open My Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleCompleteEnrollment} className="mt-6 space-y-4">
            <div className="rounded-xl bg-white border border-[#DAD7CD] p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#344E41] font-medium">Selected Tier</p>
                <select
                  value={selectedPlanId}
                  onChange={(e) => setSelectedPlanId(e.target.value)}
                  className="font-display text-xl text-[#28352B] bg-transparent focus:outline-none mt-0.5"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.durationLabel})
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-right">
                <span className="font-mono text-lg font-medium text-[#344E41] tabular-nums">
                  {activePlan ? formatCurrency(activePlan.price, activePlan.currency) : ''}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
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
                  placeholder="+91 98110 00000"
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as typeof gender)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Primary Goal</label>
                <input
                  type="text"
                  maxLength={160}
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Address</label>
                <input
                  type="text"
                  maxLength={240}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City / Residence"
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Preferred Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}
                  className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
                >
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash at Reception</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#28352B]/80 mb-1">Emergency Contact</label>
              <input
                type="text"
                maxLength={120}
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Name & phone number"
                className="w-full rounded-xl border border-[#DAD7CD] bg-white px-3.5 py-2.5 text-sm focus:border-[#344E41] focus:outline-none"
              />
            </div>

            {errorMsg && <p className="text-xs text-red-700 font-medium">{errorMsg}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-[#344E41] py-3.5 px-6 text-sm font-medium text-[#F5F1E8] hover:bg-[#28352B] transition-colors cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Submitting Enrollment...' : 'Confirm Membership Enrollment'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
