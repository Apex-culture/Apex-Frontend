import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h2 className="font-heritage text-3xl font-bold text-[#183F32]">
        404 — Không tìm thấy trang CMS
      </h2>
      <p className="mt-2 text-sm text-[#5C6660]">
        Đường dẫn bạn truy cập không tồn tại trong hệ thống quản trị Apex.
      </p>
      <Link
        href="/"
        className="mt-5 rounded-full border border-[#D6B85A] bg-[#17634B] px-5 py-2.5 text-sm font-semibold text-[#FFFDF5]"
      >
        Quay về Tổng quan CMS
      </Link>
    </div>
  );
}
