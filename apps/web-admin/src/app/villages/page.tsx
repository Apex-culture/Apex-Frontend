'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  Eye,
  Film,
  Image as ImageIcon,
  Landmark,
  MapPin,
  Pencil,
  Play,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  createAdminVillageApi,
  createAdminVillageMediaApi,
  deleteAdminVillageApi,
  deleteAdminVillageMediaApi,
  listAdminCraftTypesApi,
  listAdminVillageMediaApi,
  listAdminVillagesApi,
  updateAdminVillageApi,
  updateAdminVillageMediaApi,
  updateAdminVillageMediaStatusApi,
  uploadAdminFileApi,
  type AdminCraftTypeDto,
  type AdminVillageDto,
  type AdminVillageMediaDto,
} from '@/services/adminApi';
import { useAdminStore } from '@/services/AdminStoreContext';

function regionLabel(region: AdminVillageDto['region']): string {
  if (region === 'NORTH') return 'Miền Bắc';
  if (region === 'CENTRAL') return 'Miền Trung';
  return 'Miền Nam';
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      if (id) return `https://www.youtube.com/embed/${id}`;
      if (parsed.pathname.startsWith('/embed/')) return url;
    }
    return null;
  } catch {
    return null;
  }
}

export default function VillagesAndVideosPage() {
  const { session } = useAdminStore();
  const [subtab, setSubtab] = useState<'villages' | 'videos' | 'images'>(
    'villages'
  );
  const [villages, setVillages] = useState<AdminVillageDto[]>([]);
  const [craftTypes, setCraftTypes] = useState<AdminCraftTypeDto[]>([]);
  const [media, setMedia] = useState<AdminVillageMediaDto[]>([]);
  const [villageFilter, setVillageFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Preview Modal
  const [previewItem, setPreviewItem] = useState<AdminVillageMediaDto | null>(
    null
  );

  // Village Form Modal
  const [villageModalOpen, setVillageModalOpen] = useState(false);
  const [editingVillage, setEditingVillage] = useState<AdminVillageDto | null>(
    null
  );
  const [vName, setVName] = useState('');
  const [vCraftTypeId, setVCraftTypeId] = useState('');
  const [vProvince, setVProvince] = useState('');
  const [vRegion, setVRegion] = useState<'NORTH' | 'CENTRAL' | 'SOUTH'>('CENTRAL');
  const [vAddress, setVAddress] = useState('');
  const [vShortDesc, setVShortDesc] = useState('');
  const [vHours, setVHours] = useState('');
  const [vThumb, setVThumb] = useState('');
  const [vVerified, setVVerified] = useState(true);
  const [savingVillage, setSavingVillage] = useState(false);

  // Media Form Modal
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [editingMedia, setEditingMedia] = useState<AdminVillageMediaDto | null>(
    null
  );
  const [mVillageId, setMVillageId] = useState('');
  const [mType, setMType] = useState<'VIDEO' | 'IMAGE'>('VIDEO');
  const [mCategory, setMCategory] = useState('overview');
  const [mTitle, setMTitle] = useState('');
  const [mCaption, setMCaption] = useState('');
  const [mUrl, setMUrl] = useState('');
  const [mDuration, setMDuration] = useState('');
  const [mCredit, setMCredit] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [savingMedia, setSavingMedia] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [villageRows, mediaRows, typeRows] = await Promise.all([
        listAdminVillagesApi(session?.accessToken),
        listAdminVillageMediaApi(undefined, session?.accessToken),
        listAdminCraftTypesApi(session?.accessToken).catch(() => []),
      ]);
      setVillages(Array.isArray(villageRows) ? villageRows : []);
      setMedia(Array.isArray(mediaRows) ? mediaRows : []);
      setCraftTypes(Array.isArray(typeRows) ? typeRows : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải dữ liệu làng nghề & media từ máy chủ.'
      );
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const videos = useMemo(
    () =>
      media.filter(
        (m) =>
          m.mediaType === 'VIDEO' &&
          (villageFilter === 'ALL' || m.villageId === villageFilter)
      ),
    [media, villageFilter]
  );

  const images = useMemo(
    () =>
      media.filter(
        (m) =>
          m.mediaType === 'IMAGE' &&
          (villageFilter === 'ALL' || m.villageId === villageFilter)
      ),
    [media, villageFilter]
  );

  const totalVideos = useMemo(
    () => media.filter((m) => m.mediaType === 'VIDEO').length,
    [media]
  );
  const totalImages = useMemo(
    () => media.filter((m) => m.mediaType === 'IMAGE').length,
    [media]
  );

  const mediaCountByVillage = useMemo(() => {
    const map = new Map<string, { videos: number; images: number }>();
    for (const item of media) {
      const cur = map.get(item.villageId) ?? { videos: 0, images: 0 };
      if (item.mediaType === 'VIDEO') cur.videos += 1;
      else cur.images += 1;
      map.set(item.villageId, cur);
    }
    return map;
  }, [media]);

  const openCreateVillage = () => {
    setEditingVillage(null);
    setVName('');
    setVCraftTypeId(craftTypes[0]?.id ?? '');
    setVProvince('');
    setVRegion('CENTRAL');
    setVAddress('');
    setVShortDesc('');
    setVHours('');
    setVThumb('');
    setVVerified(true);
    setVillageModalOpen(true);
  };

  const openEditVillage = (v: AdminVillageDto) => {
    setEditingVillage(v);
    setVName(v.name);
    setVCraftTypeId(v.craftType?.id ?? craftTypes[0]?.id ?? '');
    setVProvince(v.province);
    setVRegion(v.region);
    setVAddress(v.address ?? v.province);
    setVShortDesc(v.shortDescription ?? '');
    setVHours(v.openingHours ?? '');
    setVThumb(v.thumbnailUrl ?? '');
    setVVerified(Boolean(v.isVerified));
    setVillageModalOpen(true);
  };

  const handleSaveVillage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vName.trim() || !vProvince.trim() || !vAddress.trim()) {
      setError('Vui lòng nhập đầy đủ Tên, Tỉnh thành và Địa chỉ làng nghề.');
      return;
    }
    setSavingVillage(true);
    setError(null);
    try {
      const payload = {
        name: vName.trim(),
        craftTypeId: vCraftTypeId,
        province: vProvince.trim(),
        region: vRegion,
        address: vAddress.trim(),
        shortDescription: vShortDesc.trim() || undefined,
        openingHours: vHours.trim() || undefined,
        thumbnailUrl: vThumb.trim() || undefined,
        isVerified: vVerified,
      };
      if (editingVillage) {
        await updateAdminVillageApi(editingVillage.id, payload, session?.accessToken);
        setNotice(`Đã cập nhật "${vName.trim()}".`);
      } else {
        await createAdminVillageApi(payload, session?.accessToken);
        setNotice(`Đã thêm làng nghề "${vName.trim()}".`);
      }
      setVillageModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lưu làng nghề thất bại.');
    } finally {
      setSavingVillage(false);
    }
  };

  const handleDeleteVillage = async (v: AdminVillageDto) => {
    if (!window.confirm(`Xóa làng nghề "${v.name}"?`)) return;
    setBusyId(v.id);
    setError(null);
    try {
      await deleteAdminVillageApi(v.id, session?.accessToken);
      setNotice(`Đã xóa "${v.name}".`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xóa làng nghề thất bại.');
    } finally {
      setBusyId(null);
    }
  };

  const openCreateMedia = (defaultType: 'VIDEO' | 'IMAGE') => {
    setEditingMedia(null);
    setMVillageId(
      villageFilter !== 'ALL' ? villageFilter : (villages[0]?.id ?? '')
    );
    setMType(defaultType);
    setMCategory(defaultType === 'VIDEO' ? 'overview' : 'cover');
    setMTitle('');
    setMCaption('');
    setMUrl('');
    setMDuration('');
    setMCredit('');
    setMediaModalOpen(true);
  };

  const openEditMedia = (item: AdminVillageMediaDto) => {
    setEditingMedia(item);
    setMVillageId(item.villageId);
    setMType(item.mediaType);
    setMCategory(item.category);
    setMTitle(item.title ?? '');
    setMCaption(item.caption ?? '');
    setMUrl(item.url);
    setMDuration(item.duration ?? '');
    setMCredit(item.licenseCredit ?? '');
    setMediaModalOpen(true);
  };

  const handleUploadToCloudinary = async (
    file: File | undefined,
    onDone: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingFile(true);
    setError(null);
    try {
      const uploaded = await uploadAdminFileApi(
        file,
        'villages',
        session?.accessToken
      );
      onDone(uploaded.url);
      setNotice('Đã tải tệp lên Cloudinary thành công!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload thất bại.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mVillageId || !mUrl.trim()) {
      setError('Vui lòng chọn làng nghề và nhập URL hoặc tải tệp lên.');
      return;
    }
    setSavingMedia(true);
    setError(null);
    try {
      if (editingMedia) {
        await updateAdminVillageMediaApi(
          editingMedia.id,
          {
            villageId: mVillageId,
            category: mCategory,
            title: mTitle.trim(),
            caption: mCaption.trim(),
            url: mUrl.trim(),
            duration: mDuration.trim(),
            licenseCredit: mCredit.trim(),
          },
          session?.accessToken
        );
        setNotice('Đã cập nhật tư liệu.');
      } else {
        await createAdminVillageMediaApi(
          {
            villageId: mVillageId,
            mediaType: mType,
            category: mCategory,
            title: mTitle.trim() || undefined,
            caption: mCaption.trim() || undefined,
            url: mUrl.trim(),
            duration: mDuration.trim() || undefined,
            licenseCredit: mCredit.trim() || undefined,
          },
          session?.accessToken
        );
        setNotice('Đã thêm tư liệu mới.');
      }
      setMediaModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lưu tư liệu thất bại.');
    } finally {
      setSavingMedia(false);
    }
  };

  const handleToggleMedia = async (item: AdminVillageMediaDto) => {
    setBusyId(item.id);
    setError(null);
    try {
      const updated = await updateAdminVillageMediaStatusApi(
        item.id,
        !item.isActive,
        session?.accessToken
      );
      setMedia((prev) =>
        prev.map((m) =>
          m.id === item.id ? { ...m, isActive: updated.isActive } : m
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteMedia = async (item: AdminVillageMediaDto) => {
    if (!window.confirm(`Xóa "${item.title || item.caption || 'tư liệu'}"?`)) {
      return;
    }
    setBusyId(item.id);
    setError(null);
    try {
      await deleteAdminVillageMediaApi(item.id, session?.accessToken);
      setMedia((prev) => prev.filter((m) => m.id !== item.id));
      setNotice('Đã xóa tư liệu.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xóa tư liệu thất bại.');
    } finally {
      setBusyId(null);
    }
  };

  const previewEmbedUrl =
    previewItem?.mediaType === 'VIDEO'
      ? getYouTubeEmbedUrl(previewItem.url)
      : null;

  return (
    <div className="space-y-5">
      {/* Header + Actions */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#143025]">
            Làng nghề, Ảnh &amp; Video tư liệu
          </h1>
          <p className="mt-1 text-sm text-[#64736B]">
            Thêm, sửa, xóa và xem trực tiếp video/ảnh của từng làng nghề (lưu
            trên PostgreSQL &amp; Cloudinary).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-[#E3E7E4] bg-white p-1">
            <button
              type="button"
              onClick={() => setSubtab('villages')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                subtab === 'villages'
                  ? 'bg-[#143025] text-white'
                  : 'text-[#5A6761] hover:bg-[#F5F6F4]'
              }`}
            >
              <Landmark className="h-3.5 w-3.5" />
              Làng nghề ({villages.length})
            </button>
            <button
              type="button"
              onClick={() => setSubtab('videos')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                subtab === 'videos'
                  ? 'bg-[#143025] text-white'
                  : 'text-[#5A6761] hover:bg-[#F5F6F4]'
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              Video ({totalVideos})
            </button>
            <button
              type="button"
              onClick={() => setSubtab('images')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                subtab === 'images'
                  ? 'bg-[#143025] text-white'
                  : 'text-[#5A6761] hover:bg-[#F5F6F4]'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Ảnh ({totalImages})
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              subtab === 'villages'
                ? openCreateVillage()
                : openCreateMedia(subtab === 'images' ? 'IMAGE' : 'VIDEO')
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#17634B] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#124F3C]"
          >
            <Plus className="h-3.5 w-3.5" />
            {subtab === 'villages'
              ? 'Thêm làng nghề'
              : subtab === 'images'
                ? 'Thêm ảnh'
                : 'Thêm video'}
          </button>
        </div>
      </div>

      {subtab !== 'villages' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E3E7E4] bg-white px-4 py-3">
          <span className="text-xs font-semibold text-[#5A6761]">
            Lọc theo làng nghề:
          </span>
          <select
            value={villageFilter}
            onChange={(e) => setVillageFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#E3E7E4] bg-[#F5F6F4] px-3 text-xs font-semibold text-[#143025] outline-none"
          >
            <option value="ALL">Tất cả làng nghề ({villages.length})</option>
            {villages.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#C0392B]/25 bg-[#FDECEC] px-4 py-3 text-sm text-[#C0392B]">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-[#17634B]/25 bg-[#E8F4EF] px-4 py-2.5 text-sm font-medium text-[#17634B]">
          {notice}
        </div>
      )}

      {/* MAIN CONTENT */}
      {loading ? (
        <div className="rounded-xl border border-[#E3E7E4] bg-white p-12 text-center text-sm text-[#64736B]">
          Đang tải dữ liệu làng nghề &amp; media...
        </div>
      ) : subtab === 'villages' ? (
        <div className="overflow-x-auto rounded-xl border border-[#E3E7E4] bg-white">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-[#E3E7E4] bg-[#FAFBF9] uppercase text-[#64736B]">
              <tr>
                <th className="px-4 py-3 font-semibold">Làng nghề</th>
                <th className="px-4 py-3 font-semibold">Khu vực</th>
                <th className="px-4 py-3 font-semibold">Tư liệu</th>
                <th className="px-4 py-3 font-semibold">Trạng thái</th>
                <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EF]">
              {villages.map((v) => {
                const counts = mediaCountByVillage.get(v.id) ?? {
                  videos: 0,
                  images: 0,
                };
                return (
                  <tr key={v.id} className="hover:bg-[#FAFBF9]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {v.thumbnailUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={v.thumbnailUrl}
                            alt={v.name}
                            className="h-10 w-14 shrink-0 rounded-md border border-[#E3E7E4] object-cover"
                          />
                        ) : null}
                        <div>
                          <div className="font-semibold text-[#143025]">
                            {v.name}
                          </div>
                          <div className="mt-0.5 line-clamp-1 text-[11px] text-[#64736B]">
                            {v.shortDescription || v.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#5A6761]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#8B9891]" />
                        {regionLabel(v.region)} · {v.province}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setVillageFilter(v.id);
                            setSubtab('videos');
                          }}
                          className="rounded-md bg-[#F5F6F4] px-2 py-0.5 font-semibold text-[#143025] hover:bg-[#E8F4EF] hover:text-[#17634B]"
                        >
                          {counts.videos} video
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setVillageFilter(v.id);
                            setSubtab('images');
                          }}
                          className="rounded-md bg-[#F5F6F4] px-2 py-0.5 font-semibold text-[#143025] hover:bg-[#E8F4EF] hover:text-[#17634B]"
                        >
                          {counts.images} ảnh
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          v.isVerified
                            ? 'bg-[#E8F4EF] text-[#17634B]'
                            : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        {v.isVerified ? 'Đang hiển thị' : 'Chờ xác minh'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditVillage(v)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E3E7E4] px-2.5 py-1 font-semibold text-[#143025] hover:bg-[#F5F6F4]"
                        >
                          <Pencil className="h-3 w-3" /> Sửa
                        </button>
                        <button
                          type="button"
                          disabled={busyId === v.id}
                          onClick={() => void handleDeleteVillage(v)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#C0392B]/30 px-2.5 py-1 font-semibold text-[#C0392B] hover:bg-[#FDECEC] disabled:opacity-60"
                        >
                          <Trash2 className="h-3 w-3" /> Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {(subtab === 'videos' ? videos : images).map((item) => {
            const isVideo = item.mediaType === 'VIDEO';
            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#E3E7E4] bg-white"
              >
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="group relative block h-38 w-full overflow-hidden bg-[#143025] text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnailUrl || item.url}
                    alt={item.title || item.caption || item.villageName}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-90 transition group-hover:bg-black/40">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#143025] shadow">
                      {isVideo ? (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" /> Xem video
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Xem ảnh
                        </>
                      )}
                    </span>
                  </div>
                  {item.duration && (
                    <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                      {item.duration}
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col gap-2 p-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate font-semibold text-[#9A7A3A]">
                      {item.villageName}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-bold ${
                        item.isActive
                          ? 'bg-[#E8F4EF] text-[#17634B]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      {item.isActive ? 'Hiển thị' : 'Đang ẩn'}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs font-bold leading-snug text-[#143025]">
                    {item.title || item.caption || 'Không có tiêu đề'}
                  </p>
                  <p className="text-[11px] text-[#64736B]">
                    {item.licenseCredit || item.platform || item.category}
                  </p>
                  <div className="mt-auto flex items-center gap-1.5 border-t border-[#EEF1EF] pt-2.5">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleToggleMedia(item)}
                      className="flex-1 rounded-lg border border-[#E3E7E4] py-1 text-[11px] font-semibold text-[#143025] hover:bg-[#F5F6F4]"
                    >
                      {item.isActive ? 'Ẩn' : 'Hiện'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditMedia(item)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E3E7E4] text-[#143025] hover:bg-[#F5F6F4]"
                      title="Sửa"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleDeleteMedia(item)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#C0392B]/30 text-[#C0392B] hover:bg-[#FDECEC]"
                      title="Xóa"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* INLINE VIDEO / IMAGE VIEWER MODAL */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E3E7E4] px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#9A7A3A]">
                  {previewItem.villageName}
                </p>
                <h3 className="truncate text-sm font-bold text-[#143025]">
                  {previewItem.title || previewItem.caption}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewItem.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E3E7E4] px-2.5 py-1.5 text-xs font-semibold text-[#17634B] hover:bg-[#E8F4EF]"
                >
                  Mở gốc <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-lg p-1.5 text-[#5A6761] hover:bg-[#F5F6F4]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="bg-black">
              {previewItem.mediaType === 'VIDEO' ? (
                previewEmbedUrl ? (
                  <iframe
                    src={previewEmbedUrl}
                    title={previewItem.title || 'YouTube Video'}
                    className="aspect-video w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={previewItem.url}
                    controls
                    className="max-h-[70vh] w-full"
                  />
                )
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewItem.url}
                  alt={previewItem.caption || ''}
                  className="mx-auto max-h-[72vh] object-contain"
                />
              )}
            </div>
            {previewItem.caption && (
              <div className="px-5 py-3 text-xs text-[#5A6761]">
                {previewItem.caption}
                {previewItem.licenseCredit
                  ? ` · Nguồn: ${previewItem.licenseCredit}`
                  : ''}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VILLAGE CREATE / EDIT MODAL */}
      {villageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleSaveVillage(e)}
            className="max-h-[90vh] w-full max-w-lg space-y-3.5 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#143025]">
                {editingVillage ? 'Sửa làng nghề' : 'Thêm làng nghề mới'}
              </h2>
              <button
                type="button"
                onClick={() => setVillageModalOpen(false)}
                className="text-[#5A6761] hover:text-[#143025]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold sm:col-span-2">
                Tên làng nghề *
                <input
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-3 text-sm font-normal"
                  required
                />
              </label>

              <label className="text-xs font-semibold">
                Loại nghề *
                <select
                  value={vCraftTypeId}
                  onChange={(e) => setVCraftTypeId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-2 text-xs font-normal"
                >
                  {craftTypes.map((ct) => (
                    <option key={ct.id} value={ct.id}>
                      {ct.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold">
                Miền *
                <select
                  value={vRegion}
                  onChange={(e) =>
                    setVRegion(e.target.value as 'NORTH' | 'CENTRAL' | 'SOUTH')
                  }
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-2 text-xs font-normal"
                >
                  <option value="NORTH">Miền Bắc</option>
                  <option value="CENTRAL">Miền Trung</option>
                  <option value="SOUTH">Miền Nam</option>
                </select>
              </label>

              <label className="text-xs font-semibold">
                Tỉnh / Thành phố *
                <input
                  value={vProvince}
                  onChange={(e) => setVProvince(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-3 text-sm font-normal"
                  required
                />
              </label>

              <label className="text-xs font-semibold">
                Giờ mở cửa
                <input
                  value={vHours}
                  onChange={(e) => setVHours(e.target.value)}
                  placeholder="08:00-17:30"
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-3 text-sm font-normal"
                />
              </label>

              <label className="text-xs font-semibold sm:col-span-2">
                Địa chỉ *
                <input
                  value={vAddress}
                  onChange={(e) => setVAddress(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-3 text-sm font-normal"
                  required
                />
              </label>

              <label className="text-xs font-semibold sm:col-span-2">
                Mô tả ngắn
                <textarea
                  value={vShortDesc}
                  onChange={(e) => setVShortDesc(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-[#E3E7E4] p-2.5 text-sm font-normal"
                />
              </label>

              <div className="sm:col-span-2 space-y-1.5">
                <span className="block text-xs font-semibold">
                  Ảnh bìa (Cloudinary URL hoặc tải file)
                </span>
                <div className="flex gap-2">
                  <input
                    value={vThumb}
                    onChange={(e) => setVThumb(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="h-9 flex-1 rounded-lg border border-[#E3E7E4] px-3 text-xs"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#17634B] px-3 text-xs font-semibold text-[#17634B] hover:bg-[#E8F4EF]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingFile ? '...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        void handleUploadToCloudinary(
                          e.target.files?.[0],
                          setVThumb
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold sm:col-span-2">
                <input
                  type="checkbox"
                  checked={vVerified}
                  onChange={(e) => setVVerified(e.target.checked)}
                />
                Hiển thị công khai trên bản đồ
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVillageModalOpen(false)}
                className="rounded-lg border border-[#E3E7E4] px-4 py-2 text-xs font-semibold text-[#5A6761]"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={savingVillage || uploadingFile}
                className="rounded-lg bg-[#17634B] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
              >
                {savingVillage ? 'Đang lưu...' : 'Lưu làng nghề'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MEDIA CREATE / EDIT MODAL */}
      {mediaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleSaveMedia(e)}
            className="w-full max-w-lg space-y-3.5 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#143025]">
                {editingMedia
                  ? 'Sửa tư liệu'
                  : mType === 'VIDEO'
                    ? 'Thêm video làng nghề'
                    : 'Thêm ảnh làng nghề'}
              </h2>
              <button
                type="button"
                onClick={() => setMediaModalOpen(false)}
                className="text-[#5A6761] hover:text-[#143025]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold sm:col-span-2">
                Làng nghề *
                <select
                  value={mVillageId}
                  onChange={(e) => setMVillageId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-2 text-xs font-normal"
                  required
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>

              {!editingMedia && (
                <label className="text-xs font-semibold">
                  Loại *
                  <select
                    value={mType}
                    onChange={(e) =>
                      setMType(e.target.value as 'VIDEO' | 'IMAGE')
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-2 text-xs font-normal"
                  >
                    <option value="VIDEO">Video</option>
                    <option value="IMAGE">Hình ảnh</option>
                  </select>
                </label>
              )}

              <label className="text-xs font-semibold">
                Danh mục
                <select
                  value={mCategory}
                  onChange={(e) => setMCategory(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-2 text-xs font-normal"
                >
                  <option value="overview">overview</option>
                  <option value="cover">cover</option>
                  <option value="process">process</option>
                  <option value="product">product</option>
                  <option value="experience">experience</option>
                  <option value="interview">interview</option>
                </select>
              </label>

              <label className="text-xs font-semibold sm:col-span-2">
                Tiêu đề
                <input
                  value={mTitle}
                  onChange={(e) => setMTitle(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-3 text-sm font-normal"
                />
              </label>

              <div className="sm:col-span-2 space-y-1.5">
                <span className="block text-xs font-semibold">
                  {mType === 'VIDEO'
                    ? 'Link YouTube hoặc tải video lên Cloudinary *'
                    : 'Link ảnh hoặc tải ảnh lên Cloudinary *'}
                </span>
                <div className="flex gap-2">
                  <input
                    value={mUrl}
                    onChange={(e) => setMUrl(e.target.value)}
                    placeholder={
                      mType === 'VIDEO'
                        ? 'https://www.youtube.com/watch?v=...'
                        : 'https://res.cloudinary.com/...'
                    }
                    className="h-9 flex-1 rounded-lg border border-[#E3E7E4] px-3 text-xs"
                    required
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#17634B] px-3 text-xs font-semibold text-[#17634B] hover:bg-[#E8F4EF]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingFile ? '...' : 'Upload'}
                    <input
                      type="file"
                      accept={mType === 'VIDEO' ? 'video/*' : 'image/*'}
                      className="hidden"
                      onChange={(e) =>
                        void handleUploadToCloudinary(
                          e.target.files?.[0],
                          setMUrl
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <label className="text-xs font-semibold">
                Thời lượng (nếu là video)
                <input
                  value={mDuration}
                  onChange={(e) => setMDuration(e.target.value)}
                  placeholder="04:32"
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-3 text-xs font-normal"
                />
              </label>

              <label className="text-xs font-semibold">
                Nguồn / Credit
                <input
                  value={mCredit}
                  onChange={(e) => setMCredit(e.target.value)}
                  placeholder="VTV4 / CC BY-SA 4.0"
                  className="mt-1 h-9 w-full rounded-lg border border-[#E3E7E4] px-3 text-xs font-normal"
                />
              </label>

              <label className="text-xs font-semibold sm:col-span-2">
                Chú thích
                <textarea
                  value={mCaption}
                  onChange={(e) => setMCaption(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-[#E3E7E4] p-2.5 text-sm font-normal"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMediaModalOpen(false)}
                className="rounded-lg border border-[#E3E7E4] px-4 py-2 text-xs font-semibold text-[#5A6761]"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={savingMedia || uploadingFile}
                className="rounded-lg bg-[#17634B] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
              >
                {savingMedia ? 'Đang lưu...' : 'Lưu tư liệu'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
