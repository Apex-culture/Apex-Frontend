'use client';

import React, { useState } from 'react';
import { BookOpen, HelpCircle, Plus } from 'lucide-react';
import { useAdminStore } from '@/services/AdminStoreContext';
import {
  HeritageCard,
  PrimaryButton,
  StateContainer,
} from '@/components/ui/Primitives';

export default function QuizzesAndGlossaryCmsPage() {
  const { uiState, setUiState, glossary, addGlossaryTerm, quizzes, villages } =
    useAdminStore();
  const [activeTab, setActiveTab] = useState<'glossary' | 'quiz'>('glossary');
  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [villageId, setVillageId] = useState(villages[0]?.id ?? 'v-thanh-ha');

  const handleAddTerm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.trim() || !definition.trim()) return;
    addGlossaryTerm({
      id: `gl-${Date.now()}`,
      village_id: villageId,
      term: term.trim(),
      category: 'Kỹ thuật',
      definition: definition.trim(),
      example_context: 'Thuật ngữ được biên tập chuẩn hóa trên Apex CMS.',
    });
    setTerm('');
    setDefinition('');
  };

  return (
    <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
      <div className="space-y-6">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('glossary')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
              activeTab === 'glossary'
                ? 'bg-[#17634B] text-[#FFFDF5]'
                : 'border border-[#E6DEC5] bg-[#FFFDF5] text-[#183F32]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Từ điển thuật ngữ ({glossary.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quiz')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
              activeTab === 'quiz'
                ? 'bg-[#17634B] text-[#FFFDF5]'
                : 'border border-[#E6DEC5] bg-[#FFFDF5] text-[#183F32]'
            }`}
          >
            <HelpCircle className="h-4 w-4" />
            Ngân hàng Quiz ({quizzes.length})
          </button>
        </div>

        {activeTab === 'glossary' ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <HeritageCard className="p-5 lg:col-span-4">
              <h3 className="font-heritage text-lg font-bold text-[#183F32]">
                Thêm thuật ngữ mới
              </h3>
              <form onSubmit={handleAddTerm} className="mt-4 space-y-3">
                <select
                  value={villageId}
                  onChange={(e) => setVillageId(e.target.value)}
                  className="w-full rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 text-sm"
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Thuật ngữ (vd: Lò bầu, Chạm lộng...)"
                  className="w-full rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={3}
                  value={definition}
                  onChange={(e) => setDefinition(e.target.value)}
                  placeholder="Giải nghĩa dễ hiểu cho người trẻ & học sinh..."
                  className="w-full rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] p-3 text-sm"
                />
                <PrimaryButton type="submit" className="w-full">
                  <Plus className="h-4 w-4" />
                  Thêm vào từ điển
                </PrimaryButton>
              </form>
            </HeritageCard>

            <div className="space-y-3 lg:col-span-8">
              {glossary.map((g) => (
                <HeritageCard key={g.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-heritage text-base font-bold text-[#183F32]">
                      {g.term}
                    </h4>
                    <span className="rounded-full bg-[#F6EBC9] px-2.5 py-0.5 text-xs font-semibold text-[#183F32]">
                      {g.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#1F2937]">{g.definition}</p>
                </HeritageCard>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {quizzes.map((q, idx) => (
              <HeritageCard key={q.id} className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-[#A96F4C]">
                    Câu {idx + 1} · {q.category_label}
                  </span>
                  <span className="rounded-full bg-[#E6F1EC] px-2.5 py-0.5 text-xs font-semibold text-[#17634B]">
                    Đáp án đúng: {String.fromCharCode(65 + q.correct_index)}
                  </span>
                </div>
                <p className="mt-1.5 font-heritage text-base font-bold text-[#183F32]">
                  {q.question}
                </p>
                <p className="mt-2 rounded-xl bg-[#FAF6E9] p-3 text-xs text-[#1F2937]">
                  <strong>Giải thích văn hóa:</strong> {q.explanation}
                </p>
              </HeritageCard>
            ))}
          </div>
        )}
      </div>
    </StateContainer>
  );
}
