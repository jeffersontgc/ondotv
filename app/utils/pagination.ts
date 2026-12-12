const FIRST_PAGE = 0;

export const getPageCount = (itemCount: number, pageSize: number): number =>
  Math.max(1, Math.ceil(itemCount / pageSize));

export const clampPage = (pageIndex: number, pageCount: number): number =>
  Math.min(Math.max(pageIndex, FIRST_PAGE), pageCount - 1);

export const getPageOfIndex = (itemIndex: number, pageSize: number): number =>
  Math.floor(Math.max(itemIndex, 0) / pageSize);
