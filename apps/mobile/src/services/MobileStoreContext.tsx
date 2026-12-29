import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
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

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastState {
  id: number;
  message: string;
  tone: ToastTone;
}

export interface AuthSessionUserInput {
  id?: string;
  name?: string;
  email?: string;
  phone_number?: string | null;
  avatar_url?: string | null;
  cover_url?: string | null;
  bio?: string | null;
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
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
  toggleDarkMode: () => void;
  authPrompt: AuthPromptState;
  dismissAuthPrompt: () => void;
  requireAuth: (reason: string, onAuthed: () => void, title?: string) => void;
  toast: ToastState | null;
  showToast: (message: string, tone?: ToastTone) => void;
  signInDemo: (name?: string, email?: string, role?: UserRole) => void;
  signInWithAccount: (name: string, email: string) => void;
  completeAuthSession: (payload: AuthSessionUserInput) => void;
  logoutSession: () => Promise<void>;
  signOutDemo: () => void;
  updateProfile: (payload: {
    name: string;
    email?: string;
    phone_number?: string | null;
    bio?: string | null;
    avatar_url?: string | null;
    cover_url?: string | null;
    is_verified_artisan?: boolean;
    artisan_label?: string | null;
  }) => void;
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
  const [darkMode, setDarkMode] = useState(false);
  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const [contributions, setContributions] =
    useState<ContributionSubmission[]>(CONTRIBUTIONS_MOCK);
  const [authPrompt, setAuthPrompt] = useState<AuthPromptState>({
    visible: false,
    reason: '',
  });
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, tone: ToastTone = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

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
  };

  const computeInitials = (value: string): string => {
    const parts = value.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return (value.trim().slice(0, 2) || 'AP').toUpperCase();
  };

  const completeAuthSession = useCallback(
    (payload: AuthSessionUserInput) => {
      const nextName = payload.name?.trim();
      const nextEmail = payload.email?.trim();

      setIsAuthenticated(true);
      setContributions([]);
      setUser((prev) => {
        const nextRole =
          payload.role ?? (prev.role === 'guest' ? 'explorer' : prev.role);
        setActiveRole(nextRole);
        const resolvedName =
          nextName ||
          (nextEmail ? nextEmail.split('@')[0] : '') ||
          prev.name;
        return {
          ...prev,
          id: payload.id || prev.id,
          name: resolvedName,
          email: nextEmail || prev.email,
          phone_number:
            payload.phone_number !== undefined
              ? payload.phone_number
              : prev.phone_number,
          avatar_url:
            payload.avatar_url !== undefined ? payload.avatar_url : prev.avatar_url,
          cover_url:
            payload.cover_url !== undefined ? payload.cover_url : prev.cover_url,
          bio: payload.bio !== undefined ? payload.bio : prev.bio,
          role: nextRole,
          avatar_initials: computeInitials(resolvedName),
          points: 0,
          completed_lessons: [],
          unlocked_badges: [],
          saved_village_ids: [],
          saved_media_ids: [],
          visited_village_ids: [],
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
          id: me.id,
          name: me.fullName ?? me.name,
          email: me.email,
          phone_number: me.phoneNumber ?? null,
          avatar_url: me.avatarUrl ?? null,
          bio: me.bio ?? null,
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
      setContributions(CONTRIBUTIONS_MOCK);
      dismissAuthPrompt();
    }
    if (logoutError) throw logoutError;
  }, [dismissAuthPrompt]);
  const signOutDemo = () => void logoutSession();

  const updateProfile: MobileStoreValue['updateProfile'] = (payload) => {
    const trimmedName = payload.name.trim();
    const nextName = trimmedName || user.name;

    setUser((prev) => ({
      ...prev,
      name: nextName,
      email: payload.email !== undefined ? payload.email.trim() : prev.email,
      phone_number:
        payload.phone_number !== undefined
          ? payload.phone_number
          : prev.phone_number,
      avatar_initials: computeInitials(nextName),
      bio: payload.bio !== undefined ? payload.bio : prev.bio,
      avatar_url:
        payload.avatar_url !== undefined ? payload.avatar_url : prev.avatar_url,
      cover_url:
        payload.cover_url !== undefined ? payload.cover_url : prev.cover_url,
      is_verified_artisan:
        payload.is_verified_artisan !== undefined
          ? payload.is_verified_artisan
          : prev.is_verified_artisan,
      artisan_label:
        payload.artisan_label !== undefined
          ? payload.artisan_label
          : prev.artisan_label,
    }));
  };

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
        darkMode,
        setDarkMode,
        toggleDarkMode,
        authPrompt,
        dismissAuthPrompt,
        requireAuth,
        toast,
        showToast,
        signInDemo,
        signInWithAccount,
        completeAuthSession,
        logoutSession,
        signOutDemo,
        updateProfile,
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
