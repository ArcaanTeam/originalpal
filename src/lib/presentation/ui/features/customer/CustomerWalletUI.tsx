import Link from "next/link";

interface WalletCreditView {
  id: string;
  orderHref: string;
  orderNumber: string;
  amount: string;
  balanceAfter: string;
  date: string;
}

interface Props {
  balance: string;
  entries: WalletCreditView[];
  previousHref?: string;
  nextHref?: string;
  translations: Record<
    | "title"
    | "account"
    | "balance"
    | "history"
    | "empty"
    | "refund"
    | "order"
    | "balanceAfter"
    | "previous"
    | "next",
    string
  >;
}

const linkClass =
  "inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline";

export default function CustomerWalletUI({
  balance,
  entries,
  previousHref,
  nextHref,
  translations: t,
}: Props) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link href="/store/account/profile" className={linkClass}>
          {t.account}
        </Link>
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <dl className="space-y-2 rounded-xl bg-[#e8f3ec] p-5 text-[#173a30]">
          <dt className="font-medium">{t.balance}</dt>
          <dd className="text-2xl font-bold">{balance}</dd>
        </dl>
        <section className="space-y-3" aria-labelledby="wallet-history">
          <h2 id="wallet-history" className="text-lg font-bold">
            {t.history}
          </h2>
          {entries.length ? (
            <ul className="space-y-3">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="space-y-2 rounded-xl border border-[#eeece7] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold">{t.refund}</h3>
                    <span className="font-semibold text-[#087e68]">
                      <bdi>+{entry.amount}</bdi>
                    </span>
                  </div>
                  <p className="text-sm text-[#56625d]">{entry.date}</p>
                  <dl className="flex flex-wrap gap-x-2 text-sm">
                    <dt>{t.balanceAfter}</dt>
                    <dd>{entry.balanceAfter}</dd>
                  </dl>
                  <Link href={entry.orderHref} className={linkClass}>
                    {t.order} {entry.orderNumber}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-[#eeece7] bg-white p-5">
              {t.empty}
            </p>
          )}
          <div className="flex gap-4">
            {previousHref && (
              <Link href={previousHref} className={linkClass}>
                {t.previous}
              </Link>
            )}
            {nextHref && (
              <Link href={nextHref} className={linkClass}>
                {t.next}
              </Link>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
