import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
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
import {
  completeLearningPackApi,
  createContributionApi,
  getAchievementsApi,
  getArtisansApi,
  getBadgesApi,
  getGlossaryApi,
  getLearningPacksApi,
  getLibraryApi,
  getMeApi,
  getMyContributionsApi,
  getQuizzesApi,
  getVillagesApi,
  loginApi,
  recordVillageVisitApi,
  registerApi,
  submitFeedbackApi,
  submitQuizApi,
  toggleSaveMediaApi,
  toggleSaveVillageApi,
  type QuizSubmitResult,
} from './apiClient';
import {
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from './tokenStorage';

interface AuthPromptState {
  visible: boolean;
  reason: string;
}

const GUEST_USER_PROFILE: UserProfile = {
  id: 'guest',
  name: 'Khách tham quan',
  handle: '@guest',
  email: '',
  role: 'guest',
  avatar_initials: 'KT',
  points: 0,
  completed_lessons: [],
  unlocked_badges: [],
  saved_village_ids: [],
  saved_media_ids: [],
  visited_village_ids: [],
};

interface ActionResult {
  ok: boolean;
  errorMessage?: string | null;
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
  contributionsLoading: boolean;
  contributionsError: string | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  user: UserProfile;
  activeRole: UserRole;
  selectRole: (role: UserRole) => void;
  uiState: UiDemoState;
  setUiState: (s: UiDemoState) => void;
  errorMessage: string | null;
  refreshPublicData: () => Promise<void>;
  refreshAchievements: () => Promise<void>;
  refreshContributions: () => Promise<void>;
  authPrompt: AuthPromptState;
  dismissAuthPrompt: () => void;
  requireAuth: (reason: string, onAuthed: () => void) => void;
  login: (email: string, password: string) => Promise<ActionResult>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'explorer' | 'teacher' | 'contributor';
  }) => Promise<ActionResult>;
  signOut: () => Promise<void>;
  toggleSaveVillage: (villageId: string) => Promise<void>;
  toggleSaveMedia: (mediaId: string) => Promise<void>;
  recordVillageVisit: (villageId: string) => Promise<void>;
  completeLearningPack: (packId: string) => Promise<void>;
  submitQuiz: (
    villageId: string,
    answers: Record<string, number>
  ) => Promise<QuizSubmitResult | null>;
  submitContribution: (
    payload: Omit<ContributionSubmission, 'id' | 'status' | 'submitted_at'>
  ) => Promise<ActionResult>;
  submitFeedback: (payload: {
    category: string;
    subject: string;
    message: string;
  }) => Promise<ActionResult>;
}

const MobileStoreContext = createContext<MobileStoreValue | null>(null);

export function MobileStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [villages, setVillages] = useState<Village[]>([]);
  const [publicArtisans, setPublicArtisans] = useState<Artisan[]>([]);
  const [glossary, setGlossary] = useState<GlossaryTerm[]>([]);
  const [libraryMedia, setLibraryMedia] = useState<LibraryMediaItem[]>([]);
  const [learningPacks, setLearningPacks] = useState<LearningPack[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [badges, setBadges] = useState<HeritageBadge[]>([]);

  const [contributions, setContributions] = useState<ContributionSubmission[]>(
    []
  );
  const [contributionsLoading, setContributionsLoading] = useState(false);
  const [contributionsError, setContributionsError] = useState<string | null>(
    null
  );

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<UserProfile>(GUEST_USER_PROFILE);
  const [activeRole, setActiveRole] = useState<UserRole>('explorer');
  const [uiState, setUiState] = useState<UiDemoState>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [authPrompt, setAuthPrompt] = useState<AuthPromptState>({
    visible: false,
    reason: '',
  });

  const refreshPublicData = useCallback(async () => {
    setUiState('loading');
    setErrorMessage(null);

    const [
      villagesRes,
      artisansRes,
      glossaryRes,
      libraryRes,
      packsRes,
      badgesRes,
      quizzesRes,
    ] = await Promise.all([
      getVillagesApi({ limit: 100 }),
      getArtisansApi(),
      getGlossaryApi(),
      getLibraryApi(),
      getLearningPacksApi(),
      getBadgesApi(),
      getQuizzesApi(),
    ]);

    if (!villagesRes.ok) {
      setErrorMessage(
        villagesRes.errorMessage || 'Không thể tải danh sách làng nghề từ Backend.'
      );
      setUiState('error');
      return;
    }

    const vList = villagesRes.data ?? [];
    setVillages(vList);
    if (artisansRes.ok && artisansRes.data) setPublicArtisans(artisansRes.data);
    if (glossaryRes.ok && glossaryRes.data) setGlossary(glossaryRes.data);
    if (libraryRes.ok && libraryRes.data) setLibraryMedia(libraryRes.data);
    if (packsRes.ok && packsRes.data) setLearningPacks(packsRes.data);
    if (badgesRes.ok && badgesRes.data) setBadges(badgesRes.data);
    if (quizzesRes.ok && quizzesRes.data) setQuizQuestions(quizzesRes.data);

    setUiState(vList.length === 0 ? 'empty' : 'loaded');
  }, []);

  const refreshAchievements = useCallback(async () => {
    const res = await getAchievementsApi();
    if (res.ok && res.data) {
      setUser((prev) => ({
        ...prev,
        points: res.data!.points ?? prev.points,
        unlocked_badges: res.data!.unlocked_badges ?? prev.unlocked_badges,
        completed_lessons:
          res.data!.completed_lessons ?? prev.completed_lessons,
      }));
      if (Array.isArray(res.data.badges) && res.data.badges.length > 0) {
        setBadges(res.data.badges);
      }
    }
  }, []);

  const refreshContributions = useCallback(async () => {
    setContributionsLoading(true);
    setContributionsError(null);
    const res = await getMyContributionsApi();
    if (res.ok && res.data) {
      setContributions(res.data);
    } else {
      setContributionsError(
        res.errorMessage || 'Không thể tải danh sách đóng góp.'
      );
    }
    setContributionsLoading(false);
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const token = await getAuthToken();
      if (!token) {
        if (mounted) setAuthLoading(false);
        return;
      }
      const meRes = await getMeApi();
      if (!mounted) return;
      if (meRes.ok && meRes.data) {
        setUser(meRes.data);
        setActiveRole(meRes.data.role);
        setIsAuthenticated(true);
      } else if (meRes.status === 401) {
        await clearAuthToken();
      }
      setAuthLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const dismissAuthPrompt = () =>
    setAuthPrompt({ visible: false, reason: '' });

  const requireAuth = (reason: string, onAuthed: () => void) => {
    if (!isAuthenticated) {
      setAuthPrompt({ visible: true, reason });
      return;
    }
    onAuthed();
  };

  const selectRole = (role: UserRole) => {
    setActiveRole(role);
    if (!isAuthenticated) {
      setUser((prev) => ({ ...prev, role }));
    }
  };

  const login = async (
    email: string,
    password: string
  ): Promise<ActionResult> => {
    const res = await loginApi(email.trim(), password);
    if (!res.ok || !res.data) {
      return {
        ok: false,
        errorMessage: res.errorMessage || 'Đăng nhập thất bại.',
      };
    }
    await setAuthToken(res.data.token);
    setUser(res.data.user);
    setActiveRole(res.data.user.role);
    setIsAuthenticated(true);
    dismissAuthPrompt();
    return { ok: true };
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    role: 'explorer' | 'teacher' | 'contributor';
  }): Promise<ActionResult> => {
    const res = await registerApi(payload);
    if (!res.ok || !res.data) {
      return {
        ok: false,
        errorMessage: res.errorMessage || 'Đăng ký thất bại.',
      };
    }
    await setAuthToken(res.data.token);
    setUser(res.data.user);
    setActiveRole(res.data.user.role);
    setIsAuthenticated(true);
    dismissAuthPrompt();
    return { ok: true };
  };

  const signOut = async () => {
    await clearAuthToken();
    setIsAuthenticated(false);
    setUser(GUEST_USER_PROFILE);
    setContributions([]);
  };

  const toggleSaveVillage = async (villageId: string) => {
    requireAuth('Đăng nhập để lưu làng nghề vào Bộ sưu tập yêu thích.', async () => {
      const res = await toggleSaveVillageApi(villageId);
      if (res.ok && res.data) {
        setUser((prev) => ({
          ...prev,
          saved_village_ids: res.data!.saved_village_ids,
        }));
      }
    });
  };

  const toggleSaveMedia = async (mediaId: string) => {
    requireAuth('Đăng nhập để lưu bài viết và video vào thư viện cá nhân.', async () => {
      const res = await toggleSaveMediaApi(mediaId);
      if (res.ok && res.data) {
        setUser((prev) => ({
          ...prev,
          saved_media_ids: res.data!.saved_media_ids,
        }));
      }
    });
  };

  const recordVillageVisit = useCallback(
    async (villageId: string) => {
      if (!isAuthenticated) return;
      const res = await recordVillageVisitApi(villageId);
      if (res.ok && res.data) {
        setUser((prev) => ({
          ...prev,
          visited_village_ids: res.data!.visited_village_ids,
        }));
      }
    },
    [isAuthenticated]
  );

  const completeLearningPack = async (packId: string) => {
    if (!isAuthenticated) return;
    const res = await completeLearningPackApi(packId);
    if (res.ok && res.data) {
      setUser((prev) => ({
        ...prev,
        points: res.data!.points,
        completed_lessons: res.data!.completed_lessons,
      }));
    }
  };

  const submitQuiz = async (
    villageId: string,
    answers: Record<string, number>
  ): Promise<QuizSubmitResult | null> => {
    const res = await submitQuizApi(villageId, answers);
    if (!res.ok || !res.data) return null;
    if (isAuthenticated) {
      const meRes = await getMeApi();
      if (meRes.ok && meRes.data) {
        setUser(meRes.data);
      }
    }
    return res.data;
  };

  const submitContribution = async (
    payload: Omit<ContributionSubmission, 'id' | 'status' | 'submitted_at'>
  ): Promise<ActionResult> => {
    const res = await createContributionApi(payload);
    if (!res.ok || !res.data) {
      return {
        ok: false,
        errorMessage: res.errorMessage || 'Không thể gửi đóng góp.',
      };
    }
    setContributions((prev) => [res.data!, ...prev]);
    return { ok: true };
  };

  const submitFeedback = async (payload: {
    category: string;
    subject: string;
    message: string;
  }): Promise<ActionResult> => {
    const res = await submitFeedbackApi(payload);
    if (!res.ok) {
      return {
        ok: false,
        errorMessage: res.errorMessage || 'Không thể gửi phản hồi.',
      };
    }
    return { ok: true };
  };

  return (
    <MobileStoreContext.Provider
      value={{
        villages,
        publicArtisans,
        glossary,
        libraryMedia,
        learningPacks,
        quizQuestions,
        badges,
        contributions,
        contributionsLoading,
        contributionsError,
        isAuthenticated,
        authLoading,
        user,
        activeRole,
        selectRole,
        uiState,
        setUiState,
        errorMessage,
        refreshPublicData,
        refreshAchievements,
        refreshContributions,
        authPrompt,
        dismissAuthPrompt,
        requireAuth,
        login,
        register,
        signOut,
        toggleSaveVillage,
        toggleSaveMedia,
        recordVillageVisit,
        completeLearningPack,
        submitQuiz,
        submitContribution,
        submitFeedback,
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
