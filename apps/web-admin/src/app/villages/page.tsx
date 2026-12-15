'use client';

import React, { useState } from 'react';
import { BookMarked, MapPin, Plus, Search } from 'lucide-react';
import { matchesVietnameseQuery, type CraftCategory, type Region } from '@apex/shared';
import { useAdminStore } from '@/services/AdminStoreContext';
import {
  HeritageCard,
  PrimaryButton,
  StateContainer,
  StatusPill,
} from '@/components/ui/Primitives';

export default function VillagesCmsPage() {
  const { uiState, setUiState, villages, addVillage } = useAdminStore();
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [province, setProvince] = useState('Đà Nẵng');
  const [region, setRegion] = useState<Region>('Miền Trung');
  const [category, setCategory] = useState<CraftCategory>('Gốm');
  const [sourceTitle, setSourceTitle] = useState('');

  const filtered = villages.filter((v) =>
    matchesVietnameseQuery(query, v.name, v.province, v.district, v.category)
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addVillage({
      id: `v-${Date.now()}`,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      name: name.trim(),
      province,
      district: province,
      region,
      category,
      heritage_age: '300+ năm',
      short_description: `Làng nghề ${category.toLowerCase()} truyền thống tiêu biểu tại ${province}.`,
      overview: `Hồ sơ làng nghề ${name.trim()} được tạo mới từ Web Admin CMS.`,
      cultural_meaning: 'Gìn giữ giá trị thủ công truyền thống Việt Nam.',
      hero_image:
        'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80',
      gallery: [],
      lat: 16.047,
      lng: 108.206,
      map_pos: { x: 60, y: 54 },
      pin_variant: 'jade',
      history_timeline: [],
      craft_steps: [],
      sources: [
        {
          id: `src-${Date.now()}`,
          title: sourceTitle.trim() || 'Tư liệu điền dã Apex',
          publisher: 'Ban Biên tập Di sản Apex',
          year: 2026,
        },
      ],
      status: 'PUBLISHED',
      featured: false,
    });
    setName('');
    setSourceTitle('');
    setShowAdd(false);
  };

  return (
    <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex w-full max-w-md items-center gap-2 rounded-full border border-[#E6DEC5] bg-[#FFFDF5] px-4 py-2.5">
            <Search className="h-4 w-4 text-[#17634B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm làng nghề (hỗ trợ không dấu, vd: gom thanh ha)..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <PrimaryButton onClick={() => setShowAdd((s) => !s)}>
            <Plus className="h-4 w-4" />
            Thêm làng nghề mới
          </PrimaryButton>
        </div>

        {showAdd && (
          <HeritageCard className="border-[#D6B85A] p-5">
            <h3 className="font-heritage text-lg font-bold text-[#183F32]">
              Thêm hồ sơ Làng nghề mới (Phi thương mại)
            </h3>
            <form
              onSubmit={handleCreate}
              className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tên làng nghề (vd: Làng nón lá Tây Hồ)"
                className="rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 text-sm outline-none"
              />
              <input
                required
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder="Tỉnh / Thành phố"
                className="rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 text-sm outline-none"
              />
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as Region)}
                className="rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 text-sm outline-none"
              >
                <option value="Miền Bắc">Miền Bắc</option>
                <option value="Miền Trung">Miền Trung</option>
                <option value="Miền Nam">Miền Nam</option>
              </select>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CraftCategory)}
                className="rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 text-sm outline-none"
              >
                <option value="Gốm">Gốm</option>
                <option value="Mộc">Mộc</option>
                <option value="Dệt">Dệt</option>
                <option value="Tranh">Tranh</option>
                <option value="Đá">Đá</option>
              </select>
              <input
                value={sourceTitle}
                onChange={(e) => setSourceTitle(e.target.value)}
                placeholder="Nguồn trích dẫn học thuật (vd: Sở VH-TT&DL...)"
                className="rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2 text-sm outline-none md:col-span-2"
              />
              <div className="md:col-span-2">
                <PrimaryButton type="submit">Lưu vào thư viện</PrimaryButton>
              </div>
            </form>
          </HeritageCard>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((village) => (
            <HeritageCard key={village.id} className="overflow-hidden p-5">
              <div className="flex gap-4">
                <img
                  src={village.hero_image}
                  alt={village.name}
                  className="h-24 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-heritage text-lg font-bold text-[#183F32]">
                      {village.name}
                    </h3>
                    <StatusPill status={village.status} />
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#5C6660]">
                    <MapPin className="h-3.5 w-3.5 text-[#17634B]" />
                    {village.district}, {village.province} · {village.region} ·{' '}
                    {village.heritage_age}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs text-[#1F2937]">
                    {village.short_description}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-[11px] font-medium text-[#A96F4C]">
                    <BookMarked className="h-3.5 w-3.5" />
                    {village.sources.length} nguồn trích dẫn ·{' '}
                    {village.craft_steps.length} bước quy trình
                  </div>
                </div>
              </div>
            </HeritageCard>
          ))}
        </div>
      </div>
    </StateContainer>
  );
}
