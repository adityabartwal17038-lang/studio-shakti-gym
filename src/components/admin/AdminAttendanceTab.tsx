import { useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  LogIn,
  LogOut,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  AttendanceRecord,
  MemberRecord,
  computeMembershipStatus,
  computeRemainingDays,
  todayIsoDate,
} from '../../types/studio';
import { OperationType, db, handleFirestoreError } from '../../lib/firebase';

interface AdminAttendanceTabProps {
  members: MemberRecord[];
  attendance: AttendanceRecord[];
  adminName: string;
  onRefresh: () => void;
}

export function AdminAttendanceTab({
  members,
  attendance,
  adminName,
  onRefresh,
}: AdminAttendanceTabProps) {
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const today = todayIsoDate();
  const checkedInNow = attendance.filter((a) => a.isCheckedIn);
  const todaysAttendance = attendance.filter((a) => a.dateKey === today);

  const matchingMembers = members.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q)
    );
  });

  const handleMarkEntry = async (member: MemberRecord) => {
    const status = computeMembershipStatus(member.expiryDate);
    setBusyId(member.id);
    setNotice('');
    try {
      await addDoc(collection(db, 'attendance'), {
        memberId: member.id,
        memberName: member.fullName,
        memberPhone: member.phone,
        memberUid: member.authUid,
        memberEmail: member.email,
        membershipStatusAtEntry: status,
        dateKey: today,
        isCheckedIn: true,
        checkInTime: serverTimestamp(),
        checkOutTime: '',
        verifiedBy: adminName.slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNotice(`Entry recorded for ${member.fullName} (${status}).`);
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'attendance');
    } finally {
      setBusyId(null);
    }
  };

  const handleCheckOut = async (record: AttendanceRecord) => {
    setBusyId(record.id);
    try {
      const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      await updateDoc(doc(db, 'attendance', record.id), {
        isCheckedIn: false,
        checkOutTime: nowTime,
        updatedAt: serverTimestamp(),
      });
      onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `attendance/${record.id}`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Split: Entry Desk Verification + Currently Checked-In */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl text-[#28352B]">Gym Entry &amp; Validity Check</h2>
              <p className="text-xs text-[#28352B]/70 mt-0.5">
                Search by name or phone number to verify membership status before marking entry.
              </p>
            </div>
          </div>

          <div className="relative">
            <Search className="h-4 w-4 text-[#28352B]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search member name or phone number..."
              className="w-full rounded-xl border border-[#DAD7CD] bg-[#F5F1E8]/50 pl-10 pr-4 py-3 text-sm focus:border-[#344E41] focus:bg-white focus:outline-none"
            />
          </div>

          {notice && (
            <p className="text-xs font-medium text-[#344E41] bg-[#F5F1E8] px-4 py-2.5 rounded-xl border border-[#A3B18A]">
              {notice}
            </p>
          )}

          <div className="divide-y divide-[#DAD7CD]/60 max-h-[380px] overflow-y-auto">
            {matchingMembers.length === 0 ? (
              <p className="py-6 text-sm text-[#28352B]/65">No members match your search.</p>
            ) : (
              matchingMembers.map((m) => {
                const status = computeMembershipStatus(m.expiryDate);
                const days = computeRemainingDays(m.expiryDate);
                const alreadyIn = checkedInNow.some((a) => a.memberId === m.id);

                return (
                  <div
                    key={m.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-sm text-[#28352B]">{m.fullName}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#28352B]/70 mt-0.5">
                        <span className="font-mono">{m.phone}</span>
                        <span aria-hidden="true">·</span>
                        <span>{m.planName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">
                          {days >= 0 ? `${days}d left` : 'Expired'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                          status === 'Active'
                            ? 'text-emerald-800'
                            : status === 'Expiring Soon'
                            ? 'text-amber-700'
                            : 'text-red-700'
                        }`}
                      >
                        {status === 'Active' ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : status === 'Expiring Soon' ? (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        ) : (
                          <ShieldAlert className="h-3.5 w-3.5" />
                        )}
                        {status}
                      </span>

                      <button
                        type="button"
                        disabled={busyId === m.id || alreadyIn}
                        onClick={() => void handleMarkEntry(m)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                          status === 'Expired'
                            ? 'border border-red-300 bg-red-50 text-red-800 hover:bg-red-100'
                            : 'bg-[#344E41] text-[#F5F1E8] hover:bg-[#28352B]'
                        }`}
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        <span>
                          {alreadyIn
                            ? 'Checked In'
                            : status === 'Expired'
                            ? 'Override Entry'
                            : 'Mark Entry'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Currently Checked-In Members */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl text-[#28352B]">Currently Checked In</h2>
              <p className="text-xs text-[#28352B]/70 mt-0.5">
                Live floor occupancy: <span className="font-mono font-medium">{checkedInNow.length}</span>
              </p>
            </div>
          </div>

          {checkedInNow.length === 0 ? (
            <p className="py-8 text-sm text-[#28352B]/65">
              No members currently checked in on the floor.
            </p>
          ) : (
            <div className="divide-y divide-[#DAD7CD]/60">
              {checkedInNow.map((rec) => (
                <div key={rec.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-sm text-[#28352B]">{rec.memberName}</p>
                    <p className="text-xs text-[#28352B]/65 font-mono">
                      {rec.memberPhone} · {rec.membershipStatusAtEntry}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === rec.id}
                    onClick={() => void handleCheckOut(rec)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DAD7CD] bg-[#F5F1E8] px-3.5 py-1.5 text-xs font-medium text-[#28352B] hover:border-[#344E41] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Check Out</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Today's Attendance & History */}
      <div className="rounded-2xl bg-white border border-[#DAD7CD] p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl text-[#28352B]">
            Attendance Log · Today ({todaysAttendance.length}) &amp; Recent History ({attendance.length})
          </h2>
        </div>

        {attendance.length === 0 ? (
          <p className="text-sm text-[#28352B]/65">No attendance records logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DAD7CD] text-xs text-[#28352B]/65">
                  <th className="py-2.5 pr-4 font-medium">Date</th>
                  <th className="py-2.5 pr-4 font-medium">Member</th>
                  <th className="py-2.5 pr-4 font-medium">Phone</th>
                  <th className="py-2.5 pr-4 font-medium">Validity at Entry</th>
                  <th className="py-2.5 pr-4 font-medium">Session Status</th>
                  <th className="py-2.5 font-medium">Verified By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DAD7CD]/60">
                {attendance.map((rec) => (
                  <tr key={rec.id}>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums">{rec.dateKey}</td>
                    <td className="py-3 pr-4 font-medium">{rec.memberName}</td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums">{rec.memberPhone}</td>
                    <td className="py-3 pr-4 text-xs">{rec.membershipStatusAtEntry}</td>
                    <td className="py-3 pr-4 text-xs">
                      {rec.isCheckedIn ? (
                        <span className="text-[#344E41] font-medium">Checked In</span>
                      ) : (
                        <span className="text-[#28352B]/70">
                          Checked Out {rec.checkOutTime ? `(${rec.checkOutTime})` : ''}
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-xs text-[#28352B]/75">{rec.verifiedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
