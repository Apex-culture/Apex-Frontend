import React, { createContext, useContext, useState } from 'react';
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
  completeAuthSession: (payload: AuthSessionUserInput) => void;
  signOutDemo: () => void;
  updateProfile: (payload: {
    name: string;
    bio?: string | null;
    avatar_url?: string | null;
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
  const [contributions, setContributions] =
    useState<ContributionSubmission[]>(CONTRIBUTIONS_MOCK);
  const [authPrompt, setAuthPrompt] = useState<AuthPromptState>({
    visible: false,
    reason: '',
  });

  const publicArtisans = ARTISANS_MOCK.filter(isPubliclyVisibleArtisan);

  const dismissAuthPrompt = () =>
    setAuthPrompt({ visible: false, title: undefined, reason: '' });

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

  const completeAuthSession = (payload: AuthSessionUserInput) => {
    const nextName = payload.name?.trim();
    const nextEmail = payload.email?.trim();
    const nextRole = payload.role ?? (user.role === 'guest' ? 'explorer' : user.role);

    setIsAuthenticated(true);
    setActiveRole(nextRole);
    setUser((prev) => {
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
  };

  const signInDemo = (name?: string, email?: string, role?: UserRole) => {
    completeAuthSession({ name, email, role });
  };

  const signOutDemo = () => {
    setIsAuthenticated(false);
  };

  const updateProfile = (payload: {
    name: string;
    bio?: string | null;
    avatar_url?: string | null;
  }) => {
    const trimmedName = payload.name.trim();
    const parts = trimmedName.split(/\s+/).filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : (trimmedName.slice(0, 2) || 'AP').toUpperCase();

    setUser((prev) => ({
      ...prev,
      name: trimmedName || prev.name,
      avatar_initials: initials,
      bio: payload.bio !== undefined ? payload.bio : prev.bio,
      avatar_url:
        payload.avatar_url !== undefined ? payload.avatar_url : prev.avatar_url,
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
        authPrompt,
        dismissAuthPrompt,
        requireAuth,
        signInDemo,
        completeAuthSession,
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
