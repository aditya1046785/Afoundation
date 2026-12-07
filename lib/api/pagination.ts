const MAX_PAGE_SIZE = 100;
const MAX_OFFSET = 2_147_483_647;

function positiveInteger(value: string | null, fallback: number): number {
    if (!value || !/^\d+$/.test(value)) return fallback;
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/** Bound query result memory and keep malformed offsets out of Prisma. */
export function getPagination(params: URLSearchParams, defaultPageSize = 10) {
    const pageSize = Math.min(MAX_PAGE_SIZE, positiveInteger(params.get("pageSize"), defaultPageSize));
    const requestedPage = positiveInteger(params.get("page"), 1);
    const page = Math.min(requestedPage, Math.floor(MAX_OFFSET / pageSize) + 1);
    return { page, pageSize, skip: (page - 1) * pageSize };
}
