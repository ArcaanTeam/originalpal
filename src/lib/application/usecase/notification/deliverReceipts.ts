import "server-only";

export interface ReceiptDelivery {
  orderId: string;
  number: number;
  mobile: string;
}

export function deliverReceiptsUseCase(deps: {
  claim(now: Date, limit: number): Promise<ReceiptDelivery[]>;
  send(job: ReceiptDelivery, deliveryKey: string): Promise<void>;
  delivered(orderId: string, now: Date): Promise<void>;
  now(): Date;
}) {
  return async () => {
    const jobs = await deps.claim(deps.now(), 10);
    const results = await Promise.allSettled(
      jobs.map(async (job) => {
        await deps.send(job, `payment_receipt:${job.orderId}`);
        await deps.delivered(job.orderId, deps.now());
      }),
    );
    const delivered = results.filter(
      ({ status }) => status === "fulfilled",
    ).length;
    return { scanned: jobs.length, delivered, failed: jobs.length - delivered };
  };
}
