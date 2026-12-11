import { useCallback, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { AnimatePresence, motion } from 'motion/react';
import { DEFAULT_PLANS } from './data/studioCatalog';
import { MemberRecord, MembershipPlan } from './types/studio';
import {
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
} from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { EquipmentSection } from './components/EquipmentSection';
import { PlansSection } from './components/PlansSection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { EnrollmentModal } from './components/EnrollmentModal';
import { MemberDashboard } from './components/MemberDashboard';
import { AdminDashboard } from './components/AdminDashboard';

type AppView = 'landing' | 'member' | 'admin';

export default function App() {
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [memberRecord, setMemberRecord] = useState<MemberRecord | null>(null);

  const [plans, setPlans] = useState<MembershipPlan[]>(DEFAULT_PLANS);
  const [view, setView] = useState<AppView>('landing');

  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [selectedPlanForEnroll, setSelectedPlanForEnroll] = useState<MembershipPlan | null>(null);
  const [contactInterest, setContactInterest] = useState('');

  // Brief opening curtain
  useEffect(() => {
    if (introDone) return;
    const timer = window.setTimeout(() => setIntroDone(true), 650);
    return () => window.clearTimeout(timer);
  }, [introDone]);

  // Google Maps Quota listener
  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  // Load public membership plans
  const loadPlans = useCallback(async () => {
    try {
      const snap = await getDocs(query(collection(db, 'plans'), limit(10)));
      if (!snap.empty) {
        const order: Record<string, number> = {
          monthly: 1,
          quarterly: 2,
          half_yearly: 3,
          annual: 4,
        };
        const loaded = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<MembershipPlan, 'id'>) }))
          .sort((a, b) => (order[a.slug] || 99) - (order[b.slug] || 99));
        setPlans(loaded);
      } else {
        setPlans(DEFAULT_PLANS);
      }
    } catch {
      // Keep default catalog if Firestore rules or offline check hasn't settled yet
      setPlans(DEFAULT_PLANS);
    }
  }, []);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  // Resolve user role and personal member profile
  const loadUserContext = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setIsAdmin(false);
      setMemberRecord(null);
      return;
    }

    try {
      let adminStatus =
        currentUser.emailVerified &&
        currentUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL;

      if (!adminStatus && currentUser.emailVerified) {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        adminStatus = adminSnap.exists();
      }
      setIsAdmin(adminStatus);

      // Look up own member profile
      let foundMember: MemberRecord | null = null;
      const directSnap = await getDoc(doc(db, 'members', currentUser.uid));
      if (directSnap.exists()) {
        foundMember = {
          id: directSnap.id,
          ...(directSnap.data() as Omit<MemberRecord, 'id'>),
        };
      } else {
        const byUid = await getDocs(
          query(collection(db, 'members'), where('authUid', '==', currentUser.uid), limit(1))
        );
        if (!byUid.empty) {
          const d = byUid.docs[0];
          foundMember = { id: d.id, ...(d.data() as Omit<MemberRecord, 'id'>) };
        } else if (currentUser.emailVerified && currentUser.email) {
          const byEmail = await getDocs(
            query(
              collection(db, 'members'),
              where('email', '==', currentUser.email.toLowerCase()),
              limit(1)
            )
          );
          if (!byEmail.empty) {
            const d = byEmail.docs[0];
            foundMember = { id: d.id, ...(d.data() as Omit<MemberRecord, 'id'>) };
          }
        }
      }
      setMemberRecord(foundMember);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${currentUser.uid}`);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      void loadUserContext(currentUser);
      if (!currentUser) {
        setView('landing');
      }
    });
    return unsub;
  }, [loadUserContext]);

  const handleOpenPortal = () => {
    if (!user) {
      setSelectedPlanForEnroll(plans[0] || null);
      setEnrollModalOpen(true);
      return;
    }
    setView(isAdmin ? 'admin' : 'member');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJoinPlan = (plan: MembershipPlan) => {
    setSelectedPlanForEnroll(plan);
    setEnrollModalOpen(true);
  };

  const handleSelectService = (serviceTitle: string) => {
    setContactInterest(serviceTitle);
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleExploreGym = () => {
    document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <CustomCursor />

      <AnimatePresence>
        {!introDone && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[90] bg-[#28352B] text-[#F5F1E8] flex flex-col items-center justify-center pointer-events-none"
          >
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="font-display text-4xl sm:text-5xl tracking-wide"
            >
              STUDIO SHAKTI
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="text-xs tracking-[0.22em] uppercase text-[#A3B18A] mt-3"
            >
              Strength Within · Power Beyond
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {authReady && user && view === 'admin' && isAdmin ? (
        <AdminDashboard
          user={user}
          plans={plans}
          onBackToSite={() => setView('landing')}
          onSwitchToMember={() => setView('member')}
          onPlansUpdated={() => void loadPlans()}
        />
      ) : authReady && user && view === 'member' ? (
        <MemberDashboard
          user={user}
          member={memberRecord}
          isAdmin={isAdmin}
          onBackToSite={() => setView('landing')}
          onSwitchToAdmin={() => setView('admin')}
          onOpenEnroll={() => {
            setSelectedPlanForEnroll(plans[0] || null);
            setEnrollModalOpen(true);
          }}
          onMemberUpdated={() => void loadUserContext(user)}
        />
      ) : (
        <div className="min-h-screen bg-[#F5F1E8] text-[#28352B]">
          <Navbar
            onOpenPortal={handleOpenPortal}
            isSignedIn={Boolean(user)}
            isAdmin={isAdmin}
            onNavigateHome={() => setView('landing')}
          />

          <main>
            <HeroSection
              onJoinNow={() => handleJoinPlan(plans[0] || DEFAULT_PLANS[0])}
              onExplore={handleExploreGym}
            />
            <AboutSection />
            <ServicesSection onSelectService={handleSelectService} />
            <EquipmentSection />
            <PlansSection plans={plans} onJoinPlan={handleJoinPlan} />
            <GallerySection />
            <ContactSection preselectedInterest={contactInterest} />
          </main>

          <Footer onOpenPortal={handleOpenPortal} />
        </div>
      )}

      <EnrollmentModal
        open={enrollModalOpen}
        onClose={() => setEnrollModalOpen(false)}
        user={user}
        plans={plans}
        initialPlan={selectedPlanForEnroll}
        hasExistingMemberRecord={Boolean(memberRecord)}
        onSuccessGoToPortal={() => {
          void loadUserContext(auth.currentUser);
          setView(isAdmin ? 'admin' : 'member');
        }}
      />
    </ErrorBoundary>
  );
}
