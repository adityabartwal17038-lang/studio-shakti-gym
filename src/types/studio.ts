export type MembershipStatus = 'Active' | 'Expiring Soon' | 'Expired';

export type PlanSlug = 'monthly' | 'quarterly' | 'half_yearly' | 'annual';

export interface MembershipPlan {
  id: string;
  slug: PlanSlug;
  name: string;
  tagline: string;
  price: number;
  currency: string;
  durationDays: number;
  durationLabel: string;
  facilities: string[];
  featured: boolean;
  updatedAt?: unknown;
}

export interface MemberRecord {
  id: string;
  authUid: string;
  fullName: string;
  email: string;
  phone: string;
  gender: 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say';
  address: string;
  emergencyContact: string;
  goal: string;
  photoUrl: string;
  planId: string;
  planName: string;
  startDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  enrollmentState: 'approved' | 'pending';
  assignedWorkoutId: string;
  assignedDietId: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentRecord {
  id: string;
  memberId: string;
  memberName: string;
  memberPhone: string;
  memberUid: string;
  memberEmail: string;
  planId: string;
  planName: string;
  amount: number;
  currency: string;
  method: 'UPI' | 'Card' | 'Bank Transfer' | 'Cash';
  status: 'paid' | 'pending' | 'overdue' | 'refunded';
  paidAt: string; // YYYY-MM-DD
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  memberPhone: string;
  memberUid: string;
  memberEmail: string;
  membershipStatusAtEntry: MembershipStatus;
  dateKey: string; // YYYY-MM-DD
  isCheckedIn: boolean;
  checkInTime?: unknown;
  checkOutTime: string;
  verifiedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type WorkoutCategory =
  | 'Beginner'
  | 'Intermediate'
  | 'Advanced'
  | 'Weight Loss'
  | 'Muscle Building'
  | 'Strength Training';

export interface WorkoutPlan {
  id: string;
  title: string;
  category: WorkoutCategory;
  durationWeeks: number;
  sessionsPerWeek: number;
  description: string;
  scheduleSummary: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type DietCategory =
  | 'Weight Gain'
  | 'Weight Loss'
  | 'Muscle Building'
  | 'Balanced Nutrition';

export interface DietPlan {
  id: string;
  title: string;
  category: DietCategory;
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  description: string;
  mealPlanSummary: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  status: 'new' | 'contacted' | 'archived';
  createdAt?: unknown;
}

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIsoDate(baseDate: string, days: number): string {
  const parts = baseDate.split('-').map(Number);
  const dt = new Date(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1);
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeRemainingDays(expiryDate: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) return 0;
  const [y, m, d] = expiryDate.split('-').map(Number);
  const exp = new Date(y, m - 1, d, 23, 59, 59);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const diffMs = exp.getTime() - todayStart.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24)) - 1;
}

export function computeMembershipStatus(expiryDate: string): MembershipStatus {
  const days = computeRemainingDays(expiryDate);
  if (days < 0) return 'Expired';
  if (days <= 7) return 'Expiring Soon';
  return 'Active';
}

export function formatCurrency(amount: number, currency = 'INR'): string {
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  return `${currency} ${amount.toLocaleString('en-US')}`;
}

export function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || 'id';
}
