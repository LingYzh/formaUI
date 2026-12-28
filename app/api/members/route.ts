import { NextRequest, NextResponse } from 'next/server';
import { TEAM_MEMBERS_SEED, type MemberStatus } from '@/lib/members-data';

const ALLOWED_STATUSES = new Set<string>(['all', 'active', 'pending', 'paused']);
const ALLOWED_SORT_BY = new Set<string>(['name', 'commits', 'lastActive']);
const ALLOWED_PAGE_SIZES = new Set<number>([5, 8, 10, 15, 20, 50]);

function clampInt(raw: string | null, fallback: number, min: number, max: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const rawSearch = (searchParams.get('search') ?? '').trim().slice(0, 100).toLowerCase();
  const rawStatus = searchParams.get('status') ?? 'all';
  const status: 'all' | MemberStatus = ALLOWED_STATUSES.has(rawStatus)
    ? (rawStatus as 'all' | MemberStatus)
    : 'all';

  const rawSortBy = searchParams.get('sortBy') ?? 'commits';
  const sortBy: 'name' | 'commits' | 'lastActive' = ALLOWED_SORT_BY.has(rawSortBy)
    ? (rawSortBy as 'name' | 'commits' | 'lastActive')
    : 'commits';

  const rawSortDir = searchParams.get('sortDir') ?? 'desc';
  const sortDir: 'asc' | 'desc' = rawSortDir === 'asc' ? 'asc' : 'desc';

  const requestedPageSize = clampInt(searchParams.get('pageSize'), 5, 1, 50);
  const pageSize = ALLOWED_PAGE_SIZES.has(requestedPageSize) ? requestedPageSize : 5;

  const requestedPage = clampInt(searchParams.get('page'), 1, 1, 1000);
  const simulatedDelayMs = clampInt(searchParams.get('delay'), 280, 0, 1200);

  if (simulatedDelayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, simulatedDelayMs));
  }

  const filtered = TEAM_MEMBERS_SEED.filter((member) => {
    if (status !== 'all' && member.status !== status) return false;
    if (
      rawSearch &&
      !member.name.toLowerCase().includes(rawSearch) &&
      !member.email.toLowerCase().includes(rawSearch) &&
      !member.role.toLowerCase().includes(rawSearch) &&
      !member.department.toLowerCase().includes(rawSearch)
    ) {
      return false;
    }
    return true;
  }).sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'commits') {
      cmp = a.commits - b.commits;
    } else if (sortBy === 'lastActive') {
      cmp = a.lastActiveMinutes - b.lastActiveMinutes;
    } else {
      cmp = a.name.localeCompare(b.name, 'zh-CN');
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(requestedPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const items = filtered.slice(startIndex, startIndex + pageSize);

  return NextResponse.json(
    {
      items,
      total,
      page: safePage,
      pageSize,
      totalPages,
      query: {
        search: rawSearch,
        status,
        sortBy,
        sortDir,
      },
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
