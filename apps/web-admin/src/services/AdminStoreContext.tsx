'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ARTISANS_MOCK,
  CONTRIBUTIONS_MOCK,
  GLOSSARY_TERMS_MOCK,
  QUIZ_QUESTIONS_MOCK,
  VILLAGES_MOCK,
  canPublishArtisan,
  canPublishContribution,
  type Artisan,
  type ContributionSubmission,
  type GlossaryTerm,
  type ModerationStatus,
  type QuizQuestion,
  type UiDemoState,
  type Village,
} from '@apex/shared';
import { getMeApi, loginAdminApi, logoutAdminApi } from './authApi';

const ADMIN_SESSION_STORAGE_KEY = 'apex_admin_auth_session';

export interface AdminSession {
  id: string;
  email: string;
  name: string;
  role: string;
  accessToken: string;
  refreshToken: string;
}

export interface AdminLoginResult {
  ok: boolean;
  role?: string;
  error?: string;
}

interface AdminStoreValue {
  session: AdminSession | null;
  isHydrating: boolean;
  loginAdmin: (email: string, password: string) => Promise<AdminLoginResult>;
  logoutAdmin: () => Promise<void>;
  uiState: UiDemoState;
  setUiState: (state: UiDemoState) => void;
  villages: Village[];
  addVillage: (village: Village) => void;
  artisans: Artisan[];
  upsertArtisan: (artisan: Artisan) => void;
  publishArtisan: (id: string) => { ok: boolean; errors: string[] };
  contributions: ContributionSubmission[];
  moderateContribution: (
    id: string,
    nextStatus: ModerationStatus,
    reviewerNote?: string
  ) => { ok: boolean; errors: string[] };
  toggleContributionConsent: (id: string, verified: boolean) => void;
  glossary: GlossaryTerm[];
  addGlossaryTerm: (term: GlossaryTerm) => void;
  quizzes: QuizQuestion[];
  addQuizQuestion: (question: QuizQuestion) => void;
}

const AdminStoreContext = createContext<AdminStoreValue | null>(null);

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [uiState, setUiState] = useState<UiDemoState>('loaded');
  const [villages, setVillages] = useState<Village[]>(VILLAGES_MOCK);
  const [artisans, setArtisans] = useState<Artisan[]>(ARTISANS_MOCK);
  const [contributions, setContributions] =
    useState<ContributionSubmission[]>(CONTRIBUTIONS_MOCK);
  const [glossary, setGlossary] = useState<GlossaryTerm[]>(GLOSSARY_TERMS_MOCK);
  const [quizzes, setQuizzes] = useState<QuizQuestion[]>(QUIZ_QUESTIONS_MOCK);

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      if (typeof window === 'undefined') {
        if (active) setIsHydrating(false);
        return;
      }
      try {
        const raw = window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
        if (!raw) {
          if (active) setIsHydrating(false);
          return;
        }
        const parsed = JSON.parse(raw) as AdminSession;
        if (!parsed?.accessToken) {
          window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
          if (active) setIsHydrating(false);
          return;
        }
        const me = await getMeApi(parsed.accessToken);
        if (!active) return;
        if (me.role.toUpperCase() !== 'ADMIN') {
          window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
          setSession(null);
        } else {
          const verified: AdminSession = {
            id: me.id,
            email: me.email,
            name: me.fullName,
            role: me.role,
            accessToken: parsed.accessToken,
            refreshToken: parsed.refreshToken,
          };
          window.sessionStorage.setItem(
            ADMIN_SESSION_STORAGE_KEY,
            JSON.stringify(verified)
          );
          setSession(verified);
        }
      } catch {
        if (typeof window !== 'undefined') {
          window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
        }
        if (active) setSession(null);
      } finally {
        if (active) setIsHydrating(false);
      }
    };
    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const loginAdmin = useCallback(
    async (email: string, password: string): Promise<AdminLoginResult> => {
      try {
        const data = await loginAdminApi(email.trim(), password);
        const normalizedRole = data.user.role.toUpperCase();
        if (normalizedRole !== 'ADMIN') {
          await logoutAdminApi(data.accessToken, data.refreshToken);
          return {
            ok: false,
            role: normalizedRole,
            error:
              'Tài khoản này không có quyền Quản trị viên (Admin). Vui lòng truy cập Trang chủ người dùng.',
          };
        }

        const nextSession: AdminSession = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.fullName,
          role: data.user.role,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        };
        if (typeof window !== 'undefined') {
          window.sessionStorage.setItem(
            ADMIN_SESSION_STORAGE_KEY,
            JSON.stringify(nextSession)
          );
        }
        setSession(nextSession);
        return { ok: true, role: normalizedRole };
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Đăng nhập không thành công. Vui lòng thử lại.';
        return { ok: false, error: message };
      }
    },
    []
  );

  const logoutAdmin = useCallback(async () => {
    const current = session;
    setSession(null);
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    }
    await logoutAdminApi(
      current?.accessToken ?? null,
      current?.refreshToken ?? null
    );
  }, [session]);

  const addVillage = (village: Village) => {
    setVillages((prev) => [village, ...prev]);
  };

  const upsertArtisan = (artisan: Artisan) => {
    setArtisans((prev) => {
      const exists = prev.some((item) => item.id === artisan.id);
      if (exists) {
        return prev.map((item) => (item.id === artisan.id ? artisan : item));
      }
      return [artisan, ...prev];
    });
  };

  const publishArtisan = (id: string) => {
    const target = artisans.find((a) => a.id === id);
    if (!target) {
      return { ok: false, errors: ['Không tìm thấy hồ sơ nghệ nhân.'] };
    }
    const guard = canPublishArtisan(target);
    if (!guard.allowed) {
      return { ok: false, errors: guard.reasons };
    }
    setArtisans((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'PUBLISHED',
              consent_signed_date:
                a.consent_signed_date || new Date().toISOString().slice(0, 10),
            }
          : a
      )
    );
    return { ok: true, errors: [] };
  };

  const toggleContributionConsent = (id: string, verified: boolean) => {
    setContributions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, consent_verified: verified } : item
      )
    );
  };

  const moderateContribution = (
    id: string,
    nextStatus: ModerationStatus,
    reviewerNote?: string
  ) => {
    const target = contributions.find((c) => c.id === id);
    if (!target) {
      return { ok: false, errors: ['Không tìm thấy bài đóng góp.'] };
    }
    if (nextStatus === 'PUBLISHED' || nextStatus === 'APPROVED') {
      const guard = canPublishContribution(target);
      if (!guard.allowed) {
        return { ok: false, errors: guard.reasons };
      }
    }
    setContributions((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: nextStatus,
              reviewer_note: reviewerNote ?? c.reviewer_note,
            }
          : c
      )
    );
    return { ok: true, errors: [] };
  };

  const addGlossaryTerm = (term: GlossaryTerm) => {
    setGlossary((prev) => [term, ...prev]);
  };

  const addQuizQuestion = (question: QuizQuestion) => {
    setQuizzes((prev) => [question, ...prev]);
  };

  return (
    <AdminStoreContext.Provider
      value={{
        session,
        isHydrating,
        loginAdmin,
        logoutAdmin,
        uiState,
        setUiState,
        villages,
        addVillage,
        artisans,
        upsertArtisan,
        publishArtisan,
        contributions,
        moderateContribution,
        toggleContributionConsent,
        glossary,
        addGlossaryTerm,
        quizzes,
        addQuizQuestion,
      }}
    >
      {children}
    </AdminStoreContext.Provider>
  );
}

export function useAdminStore() {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error('useAdminStore must be used inside AdminStoreProvider');
  }
  return ctx;
}
