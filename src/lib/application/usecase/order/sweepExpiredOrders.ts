import "server-only";

const BATCH_SIZE = 50;

export interface OrderExpiryRun {
  scanned: number;
  released: number;
  skipped: number;
  failed: number;
}

export function sweepExpiredOrdersUseCase(deps: {
  listDue: (cutoff: Date, limit: number) => Promise<string[]>;
  expire: (id: string) => Promise<boolean>;
  onFailure: (id: string, error: unknown) => void;
  now: () => Date;
}) {
  return async (): Promise<OrderExpiryRun> => {
    const ids = await deps.listDue(deps.now(), BATCH_SIZE);
    const result = { scanned: ids.length, released: 0, skipped: 0, failed: 0 };
    for (const id of ids) {
      try {
        if (await deps.expire(id)) result.released += 1;
        else result.skipped += 1;
      } catch (error) {
        result.failed += 1;
        deps.onFailure(id, error);
      }
    }
    return result;
  };
}
