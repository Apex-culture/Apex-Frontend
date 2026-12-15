'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Globe,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { ModerationStatus } from '@apex/shared';
import { useAdminStore } from '@/services/AdminStoreContext';
import {
  HeritageCard,
  PrimaryButton,
  SecondaryButton,
  StateContainer,
  StatusPill,
} from '@/components/ui/Primitives';

export default function ModerationQueuePage() {
  const {
    uiState,
    setUiState,
    contributions,
    moderateContribution,
    toggleContributionConsent,
  } = useAdminStore();
  const [selectedId, setSelectedId] = useState<string>(
    contributions[0]?.id ?? ''
  );
  const [reviewerNote, setReviewerNote] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    messages: string[];
  } | null>(null);

  const selected =
    contributions.find((c) => c.id === selectedId) ?? contributions[0];

  const handleAction = (nextStatus: ModerationStatus) => {
    if (!selected) return;
    const result = moderateContribution(
      selected.id,
      nextStatus,
      reviewerNote.trim() || undefined
    );
    if (!result.ok) {
      setFeedback({ type: 'err', messages: result.errors });
    } else {
      setFeedback({
        type: 'ok',
        messages: [`Đã cập nhật trạng thái sang "${nextStatus}" thành công.`],
      });
      setReviewerNote('');
    }
  };

  return (
    <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Queue List */}
        <div className="space-y-3 lg:col-span-5">
          <h2 className="font-heritage text-xl font-bold text-[#183F32]">
            Tư liệu Cộng đồng gửi lên ({contributions.length})
          </h2>
          {contributions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(item.id);
                setFeedback(null);
              }}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                selected?.id === item.id
                  ? 'border-[#17634B] bg-[#FFFDF5] shadow-md'
                  : 'border-[#E6DEC5] bg-[#FFFDF5]/70 hover:bg-[#FFFDF5]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-[#F6EBC9] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#183F32]">
                  {item.type} · {item.contributor_role}
                </span>
                <StatusPill status={item.status} />
              </div>
              <p className="mt-2 font-semibold text-[#183F32]">{item.title}</p>
              <p className="mt-1 text-xs text-[#5C6660]">
                {item.village_name} · {item.attribution_name}
              </p>
            </button>
          ))}
        </div>

        {/* Review Detail Panel */}
        <div className="lg:col-span-7">
          {selected && (
            <HeritageCard className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6DEC5] pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase text-[#A96F4C]">
                    {selected.village_name} · Gửi lúc {selected.submitted_at}
                  </span>
                  <h3 className="mt-1 font-heritage text-2xl font-bold text-[#183F32]">
                    {selected.title}
                  </h3>
                </div>
                <StatusPill status={selected.status} />
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-[#E6DEC5]">
                <img
                  src={selected.media_url}
                  alt={selected.title}
                  className="h-52 w-full object-cover"
                />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#1F2937]">
                {selected.description}
              </p>

              {/* Attribution & Consent Verification Box */}
              <div className="mt-5 rounded-xl border border-[#D6B85A]/60 bg-[#FAF6E9] p-4">
                <div className="flex items-center gap-2 font-semibold text-[#183F32]">
                  <ShieldCheck className="h-4 w-4 text-[#17634B]" />
                  Kiểm tra Nguồn & Quyền sử dụng (Consent Gate)
                </div>
                <dl className="mt-2 space-y-1 text-xs text-[#5C6660]">
                  <div>
                    <dt className="inline font-semibold text-[#183F32]">
                      Ghi công (attribution_name):{' '}
                    </dt>
                    <dd className="inline">{selected.attribution_name}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-[#183F32]">
                      Ghi chú nguồn:{' '}
                    </dt>
                    <dd className="inline">{selected.source_note}</dd>
                  </div>
                </dl>

                <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#E6DEC5] bg-[#FFFDF5] px-3 py-2 text-xs font-semibold text-[#183F32]">
                  <input
                    type="checkbox"
                    checked={selected.consent_verified}
                    onChange={(e) =>
                      toggleContributionConsent(selected.id, e.target.checked)
                    }
                    className="h-4 w-4 accent-[#17634B]"
                  />
                  Xác nhận đã kiểm tra biên bản đồng thuận của chủ thể di sản
                  (consent_verified)
                </label>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-[#183F32]">
                  Ghi chú biên tập / Lý do yêu cầu sửa (nếu có)
                </label>
                <textarea
                  rows={2}
                  value={reviewerNote}
                  onChange={(e) => setReviewerNote(e.target.value)}
                  placeholder="Ví dụ: Đã kiểm chứng nguồn, bổ sung chú thích lò bầu..."
                  className="w-full rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] p-3 text-sm outline-none focus:border-[#17634B]"
                />
              </div>

              {selected.reviewer_note && (
                <p className="mt-2 text-xs italic text-[#A96F4C]">
                  Ghi chú gần nhất: {selected.reviewer_note}
                </p>
              )}

              {feedback && (
                <div
                  className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-xs font-medium ${
                    feedback.type === 'err'
                      ? 'border-[#C0392B]/40 bg-[#FCEAEA] text-[#C0392B]'
                      : 'border-[#17634B]/40 bg-[#E6F1EC] text-[#17634B]'
                  }`}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    {feedback.messages.map((m) => (
                      <p key={m}>{m}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* Moderation Action Bar */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#E6DEC5] pt-4">
                <SecondaryButton onClick={() => handleAction('APPROVED')}>
                  <CheckCircle2 className="h-4 w-4 text-[#17634B]" />
                  Phê duyệt
                </SecondaryButton>
                <SecondaryButton
                  onClick={() => handleAction('REVISION_REQUESTED')}
                >
                  <Edit3 className="h-4 w-4 text-[#A96F4C]" />
                  Yêu cầu sửa
                </SecondaryButton>
                <button
                  type="button"
                  onClick={() => handleAction('REJECTED')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C0392B]/40 bg-[#FCEAEA] px-4 py-2 text-sm font-medium text-[#C0392B] hover:bg-[#C0392B] hover:text-white"
                >
                  <XCircle className="h-4 w-4" />
                  Từ chối
                </button>
                <PrimaryButton
                  className="ml-auto"
                  onClick={() => handleAction('PUBLISHED')}
                >
                  <Globe className="h-4 w-4" />
                  Xuất bản lên Mobile App
                </PrimaryButton>
              </div>
            </HeritageCard>
          )}
        </div>
      </div>
    </StateContainer>
  );
}
