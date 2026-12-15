'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Eye,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { Artisan } from '@apex/shared';
import { useAdminStore } from '@/services/AdminStoreContext';
import {
  HeritageCard,
  PrimaryButton,
  SecondaryButton,
  StateContainer,
  StatusPill,
} from '@/components/ui/Primitives';

export default function ArtisansCmsPage() {
  const { uiState, setUiState, artisans, upsertArtisan, publishArtisan } =
    useAdminStore();
  const [selectedId, setSelectedId] = useState<string>(artisans[0]?.id ?? '');
  const [alertMsg, setAlertMsg] = useState<{
    ok: boolean;
    lines: string[];
  } | null>(null);

  const current: Artisan | undefined =
    artisans.find((a) => a.id === selectedId) ?? artisans[0];

  const updateField = <K extends keyof Artisan>(key: K, value: Artisan[K]) => {
    if (!current) return;
    upsertArtisan({ ...current, [key]: value });
    setAlertMsg(null);
  };

  const handlePublish = () => {
    if (!current) return;
    const res = publishArtisan(current.id);
    if (!res.ok) {
      setAlertMsg({ ok: false, lines: res.errors });
    } else {
      setAlertMsg({
        ok: true,
        lines: [
          `Đã xuất bản hồ sơ "${current.attribution_name}" lên Mobile App (status = PUBLISHED, consent_verified = true).`,
        ],
      });
    }
  };

  return (
    <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Artisan List */}
        <div className="space-y-3 xl:col-span-3">
          <h2 className="font-heritage text-xl font-bold text-[#183F32]">
            Hồ sơ Nghệ nhân ({artisans.length})
          </h2>
          {artisans.map((artisan) => (
            <button
              key={artisan.id}
              type="button"
              onClick={() => {
                setSelectedId(artisan.id);
                setAlertMsg(null);
              }}
              className={`w-full rounded-2xl border p-3.5 text-left transition ${
                current?.id === artisan.id
                  ? 'border-[#17634B] bg-[#FFFDF5] shadow-md'
                  : 'border-[#E6DEC5] bg-[#FFFDF5]/70 hover:bg-[#FFFDF5]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#183F32]">
                  {artisan.attribution_name}
                </p>
                <StatusPill status={artisan.status} />
              </div>
              <p className="mt-1 text-xs text-[#5C6660]">
                {artisan.village_name} · {artisan.years_of_craft} năm nghề
              </p>
              <p
                className={`mt-1.5 text-[11px] font-semibold ${
                  artisan.consent_verified ? 'text-[#17634B]' : 'text-[#C0392B]'
                }`}
              >
                {artisan.consent_verified
                  ? '✓ Đã xác thực đồng thuận'
                  : '✕ Chưa có consent_verified'}
              </p>
            </button>
          ))}
        </div>

        {/* Assisted CMS Form */}
        {current && (
          <HeritageCard className="p-6 xl:col-span-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#E6DEC5] pb-3">
              <div>
                <p className="text-xs font-semibold uppercase text-[#A96F4C]">
                  Biên tập hỗ trợ (Assisted CMS)
                </p>
                <h3 className="font-heritage text-xl font-bold text-[#183F32]">
                  {current.attribution_name}
                </h3>
              </div>
              <StatusPill status={current.status} />
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183F32]">
                  Tên ghi công nghệ nhân (attribution_name) *
                </label>
                <input
                  type="text"
                  value={current.attribution_name}
                  onChange={(e) =>
                    updateField('attribution_name', e.target.value)
                  }
                  className="w-full rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 outline-none focus:border-[#17634B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#183F32]">
                    Danh hiệu / Vai trò
                  </label>
                  <input
                    type="text"
                    value={current.honorific_title}
                    onChange={(e) =>
                      updateField('honorific_title', e.target.value)
                    }
                    className="w-full rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 outline-none focus:border-[#17634B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#183F32]">
                    Số năm gắn bó
                  </label>
                  <input
                    type="number"
                    value={current.years_of_craft}
                    onChange={(e) =>
                      updateField('years_of_craft', Number(e.target.value))
                    }
                    className="w-full rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 outline-none focus:border-[#17634B]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183F32]">
                  Câu nói tâm huyết (Trích dẫn)
                </label>
                <textarea
                  rows={2}
                  value={current.quote}
                  onChange={(e) => updateField('quote', e.target.value)}
                  className="w-full rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] p-3 outline-none focus:border-[#17634B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183F32]">
                  Tiểu sử & Hành trình giữ nghề
                </label>
                <textarea
                  rows={3}
                  value={current.bio}
                  onChange={(e) => updateField('bio', e.target.value)}
                  className="w-full rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] p-3 outline-none focus:border-[#17634B]"
                />
              </div>

              {/* Mandatory Consent Gate */}
              <div className="rounded-xl border-2 border-[#D6B85A] bg-[#FDF3DC]/60 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#183F32]">
                  <ShieldCheck className="h-4 w-4 text-[#17634B]" />
                  Cổng Đồng thuận Đạo đức Số hóa (Bắt buộc)
                </div>
                <label className="mt-2.5 flex cursor-pointer items-start gap-2.5 text-xs text-[#1F2937]">
                  <input
                    type="checkbox"
                    checked={current.consent_verified}
                    onChange={(e) =>
                      updateField('consent_verified', e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 accent-[#17634B]"
                  />
                  <span>
                    Tôi xác nhận nghệ nhân <strong>{current.attribution_name}</strong> đã xem bản Preview và đồng thuận cho phép xuất bản phi thương mại (`consent_verified = true`).
                  </span>
                </label>
              </div>

              {alertMsg && (
                <div
                  className={`flex items-start gap-2 rounded-xl border p-3 text-xs font-medium ${
                    alertMsg.ok
                      ? 'border-[#17634B]/40 bg-[#E6F1EC] text-[#17634B]'
                      : 'border-[#C0392B]/40 bg-[#FCEAEA] text-[#C0392B]'
                  }`}
                >
                  {alertMsg.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <div>
                    {alertMsg.lines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <SecondaryButton
                  onClick={() => updateField('status', 'DRAFT')}
                >
                  Lưu bản nháp (DRAFT)
                </SecondaryButton>
                <PrimaryButton onClick={handlePublish}>
                  <Eye className="h-4 w-4" />
                  Xuất bản lên Mobile App
                </PrimaryButton>
              </div>
            </div>
          </HeritageCard>
        )}

        {/* Live Mobile Preview Drawer */}
        {current && (
          <div className="xl:col-span-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#17634B]">
              <Smartphone className="h-4 w-4" />
              Xem trước trên Mobile App (390px)
            </div>
            <div className="mx-auto max-w-[360px] overflow-hidden rounded-[32px] border-4 border-[#183F32] bg-[#FAF6E9] shadow-xl">
              <img
                src={current.avatar_url}
                alt={current.attribution_name}
                className="h-48 w-full object-cover"
              />
              <div className="space-y-3 p-5">
                <h4 className="font-heritage text-xl font-bold text-[#183F32]">
                  {current.attribution_name}
                </h4>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F6EBC9] px-3 py-1 text-xs font-semibold text-[#183F32]">
                    <Award className="h-3.5 w-3.5 text-[#C2820A]" />
                    {current.honorific_title}
                  </span>
                  {current.consent_verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#17634B] px-2.5 py-1 text-[11px] font-semibold text-[#FFFDF5]">
                      ✓ Chủ thể di sản đã xác thực
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-[#1F2937]">
                  {current.bio}
                </p>
                <div className="rounded-xl border border-[#D6B85A]/50 bg-[#F3EBD3] p-3 text-xs italic text-[#183F32]">
                  “{current.quote}”
                </div>
                <p className="text-[11px] text-[#5C6660]">
                  Xưởng nghề: {current.workshop_address}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </StateContainer>
  );
}
