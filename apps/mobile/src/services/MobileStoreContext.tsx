import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  ARTISANS_MOCK,
  CONTRIBUTIONS_MOCK,
  DEMO_USER_PROFILE,
  GLOSSARY_TERMS_MOCK,
  HERITAGE_BADGES_MOCK,
  LEARNING_PACKS_MOCK,
  LIBRARY_MEDIA_MOCK,
  QUIZ_QUESTIONS_MOCK,
  VILLAGES_MOCK,
  isPubliclyVisibleArtisan,
  type Artisan,
  type ContributionSubmission,
  type GlossaryTerm,
  type HeritageBadge,
  type LearningPack,
  type LibraryMediaItem,
  type QuizQuestion,
  type UiDemoState,
  type UserProfile,
  type UserRole,
  type Village,
} from '@apex/shared';
import { AuthService } from './api/auth.service';
import { clearAuthTokens } from './tokenStorage';

export function mapApiRoleToUserRole(role?: string): UserRole {
  const normalized = role?.trim().toLowerCase();
  if (normalized === 'artisan' || normalized === 'contributor') {
    return 'contributor';
  }
  if (normalized === 'teacher') return 'teacher';
  if (normalized === 'admin') return 'admin';
  return 'explorer';
}

interface AuthPromptState {
  visible: boolean;
  title?: string;
  reason: string;
}

export interface AuthSessionUserInput {
  name?: string;
  email?: string;
  role?: UserRole;
}

interface MobileStoreValue {
  villages: Village[];
  publicArtisans: Artisan[];
  glossary: GlossaryTerm[];
  libraryMedia: LibraryMediaItem[];
  learningPacks: LearningPack[];
  quizQuestions: QuizQuestion[];
  badges: HeritageBadge[];
  contributions: ContributionSubmission[];
  isAuthenticated: boolean;
  user: UserProfile;
  activeRole: UserRole;
  selectRole: (role: UserRole) => void;
  uiState: UiDemoState;
  setUiState: (s: UiDemoState) => void;
  authPrompt: AuthPromptState;
  dismissAuthPrompt: () => void;
  requireAuth: (reason: string, onAuthed: () => void, title?: string) => void;
  signInDemo: (name?: string, email?: string, role?: UserRole) => void;
  signInWithAccount: (name: string, email: string) => void;
  completeAuthSession: (payload: AuthSessionUserInput) => void;
  logoutSession: () => Promise<void>;
  signOutDemo: () => void;
  toggleSaveVillage: (villageId: string) => void;
  toggleSaveMedia: (mediaId: string) => void;
  completeLearningPack: (packId: string) => void;
  unlockBadge: (badgeId: string, bonusPoints: number) => void;
  submitContribution: (
    payload: Omit<ContributionSubmission, 'id' | 'status' | 'submitted_at'>
  ) => void;
}

const MobileStoreContext = createContext<MobileStoreValue | null>(null);

export function MobileStoreProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile>(DEMO_USER_PROFILE);
  const [activeRole, setActiveRole] = useState<UserRole>('explorer');
  const [uiState, setUiState] = useState<UiDemoState>('loaded');
  const [contributions, setContributions] =
    useState<ContributionSubmission[]>(CONTRIBUTIONS_MOCK);
  const [authPrompt, setAuthPrompt] = useState<AuthPromptState>({
    visible: false,
    reason: '',
  });

  const publicArtisans = ARTISANS_MOCK.filter(isPubliclyVisibleArtisan);

  const dismissAuthPrompt = useCallback(
    () => setAuthPrompt({ visible: false, title: undefined, reason: '' }),
    []
  );

  const requireAuth = (reason: string, onAuthed: () => void, title?: string) => {
    if (!isAuthenticated) {
      setAuthPrompt({ visible: true, title, reason });
      return;
    }
    onAuthed();
  };

  const selectRole = (role: UserRole) => {
    setActiveRole(role);
    setUser((prev) => ({
      ...prev,
      role,
    }));
    if (role === 'contributor' || role === 'teacher') {
      setIsAuthenticated(true);
    }
  };

  const completeAuthSession = useCallback(
    (payload: AuthSessionUserInput) => {
      const nextName = payload.name?.trim();
      const nextEmail = payload.email?.trim();

      setIsAuthenticated(true);
      setUser((prev) => {
        const nextRole = payload.role ?? (prev.role === 'guest' ? 'explorer' : prev.role);
        setActiveRole(nextRole);
        const resolvedName = nextName || prev.name;
        const initials = resolvedName
          .split(/\s+/)
          .filter(Boolean)
          .slice(-2)
          .map((part) => part[0]?.toUpperCase() ?? '')
          .join('');
        return {
          ...prev,
          name: resolvedName,
          email: nextEmail || prev.email,
          role: nextRole,
          avatar_initials: initials || prev.avatar_initials,
        };
      });
      dismissAuthPrompt();
    },
    [dismissAuthPrompt]
  );

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      const hasToken = await AuthService.hasSession();
      if (!hasToken || !active) return;
      try {
        const me = await AuthService.getMe();
        if (!active) return;
        completeAuthSession({
          name: me.fullName ?? me.name,
          email: me.email,
          role: mapApiRoleToUserRole(me.role),
        });
      } catch {
        await clearAuthTokens();
      }
    };
    void restoreSession();
    return () => {
      active = false;
    };
  }, [completeAuthSession]);

  const signInDemo = (name?: string, email?: string, role?: UserRole) => {
    completeAuthSession({ name, email, role });
  };

  const signInWithAccount = (name: string, email: string) => {
    completeAuthSession({ name, email });
  };

  const logoutSession = useCallback(async () => {
    let logoutError: unknown;
    try {
      await AuthService.logout();
    } catch (error) {
      logoutError = error;
    } finally {
      setIsAuthenticated(false);
      setActiveRole('explorer');
      setUser(DEMO_USER_PROFILE);
      dismissAuthPrompt();
    }
    if (logoutError) throw logoutError;
  }, [dismissAuthPrompt]);
  const signOutDemo = () => void logoutSession();

  const toggleSaveVillage = (villageId: string) => {
    requireAuth('Đăng nhập để lưu làng nghề vào Bộ sưu tập yêu thích.', () => {
      setUser((prev) => {
        const exists = prev.saved_village_ids.includes(villageId);
        return {
          ...prev,
          saved_village_ids: exists
            ? prev.saved_village_ids.filter((id) => id !== villageId)
            : [...prev.saved_village_ids, villageId],
        };
      });
    });
  };

  const toggleSaveMedia = (mediaId: string) => {
    requireAuth('Đăng nhập để lưu bài viết và video vào thư viện cá nhân.', () => {
      setUser((prev) => {
        const exists = prev.saved_media_ids.includes(mediaId);
        return {
          ...prev,
          saved_media_ids: exists
            ? prev.saved_media_ids.filter((id) => id !== mediaId)
            : [...prev.saved_media_ids, mediaId],
        };
      });
    });
  };

  const completeLearningPack = (packId: string) => {
    setUser((prev) => {
      if (prev.completed_lessons.includes(packId)) return prev;
      return {
        ...prev,
        points: prev.points + 20,
        completed_lessons: [...prev.completed_lessons, packId],
      };
    });
  };

  const unlockBadge = (badgeId: string, bonusPoints: number) => {
    setUser((prev) => {
      if (prev.unlocked_badges.includes(badgeId)) return prev;
      return {
        ...prev,
        points: prev.points + bonusPoints,
        unlocked_badges: [...prev.unlocked_badges, badgeId],
      };
    });
  };

  const submitContribution = (
    payload: Omit<ContributionSubmission, 'id' | 'status' | 'submitted_at'>
  ) => {
    const newItem: ContributionSubmission = {
      ...payload,
      id: `sub-${Date.now()}`,
      status: 'PENDING',
      submitted_at: 'Vừa xong',
    };
    setContributions((prev) => [newItem, ...prev]);
  };

  return (
    <MobileStoreContext.Provider
      value={{
        villages: VILLAGES_MOCK.filter((v) => v.status === 'PUBLISHED'),
        publicArtisans,
        glossary: GLOSSARY_TERMS_MOCK,
        libraryMedia: LIBRARY_MEDIA_MOCK,
        learningPacks: LEARNING_PACKS_MOCK,
        quizQuestions: QUIZ_QUESTIONS_MOCK,
        badges: HERITAGE_BADGES_MOCK,
        contributions,
        isAuthenticated,
        user,
        activeRole,
        selectRole,
        uiState,
        setUiState,
        authPrompt,
        dismissAuthPrompt,
        requireAuth,
        signInDemo,
        signInWithAccount,
        completeAuthSession,
        logoutSession,
        signOutDemo,
        toggleSaveVillage,
        toggleSaveMedia,
        completeLearningPack,
        unlockBadge,
        submitContribution,
      }}
    >
      {children}
    </MobileStoreContext.Provider>
  );
}

export function useMobileStore() {
  const ctx = useContext(MobileStoreContext);
  if (!ctx) {
    throw new Error('useMobileStore must be used inside MobileStoreProvider');
  }
  return ctx;
}
