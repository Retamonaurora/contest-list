import type { Contest } from '../../src/shared/schema';

export type SourceStatus = 'ok' | 'partial' | 'fallback';

export interface CollectorResult {
  name: string;
  status: SourceStatus;
  fetchedCount: number;
  acceptedCount: number;
  filteredOutCount: number;
  items: Contest[];
  note?: string;
}

export type FetchLike = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response>;

export interface CollectorOptions {
  fetchImpl?: FetchLike;
  timeoutMs?: number;
  now?: Date;
}
