'use client';

import React, { createContext, useContext, useState } from 'react';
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

interface AdminSession {
  email: string;
  name: string;
  role: string;
}

interface AdminStoreValue {
  session: AdminSession | null;
  loginAdmin: (email: string) => void;
  logoutAdmin: () => void;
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
  const [session, setSession] = useState<AdminSession | null>({
    email: 'admin@apex-heritage.vn',
    name: 'Biên tập viên Di sản Apex',
    role: 'Quản trị viên CMS',
  });
  const [uiState, setUiState] = useState<UiDemoState>('loaded');
  const [villages, setVillages] = useState<Village[]>(VILLAGES_MOCK);
  const [artisans, setArtisans] = useState<Artisan[]>(ARTISANS_MOCK);
  const [contributions, setContributions] =
    useState<ContributionSubmission[]>(CONTRIBUTIONS_MOCK);
  const [glossary, setGlossary] = useState<GlossaryTerm[]>(GLOSSARY_TERMS_MOCK);
  const [quizzes, setQuizzes] = useState<QuizQuestion[]>(QUIZ_QUESTIONS_MOCK);

  const loginAdmin = (email: string) => {
    setSession({
      email,
      name: 'Biên tập viên Di sản Apex',
      role: 'Quản trị viên CMS',
    });
  };

  const logoutAdmin = () => setSession(null);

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
