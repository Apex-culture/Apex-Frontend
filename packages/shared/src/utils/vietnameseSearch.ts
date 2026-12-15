/**
 * Chuẩn hóa chuỗi tiếng Việt để tìm kiếm chính xác cả có dấu và không dấu.
 * Ví dụ: "Gốm Thanh Hà" khớp với "gom thanh ha" và "GỐM THANH HÀ".
 */
export function normalizeVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function matchesVietnameseQuery(query: string, ...fields: Array<string | undefined>): boolean {
  const normalizedQuery = normalizeVietnamese(query);
  if (!normalizedQuery) return true;
  return fields.some((field) => {
    if (!field) return false;
    return normalizeVietnamese(field).includes(normalizedQuery);
  });
}
