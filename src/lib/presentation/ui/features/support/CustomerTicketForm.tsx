"use client";

import { useActionState, useState } from "react";

export type SubmitTicket = (
  previous: string,
  form: FormData,
) => Promise<string>;

const empty = { subject: "", message: "", orderId: "" };
const field = "min-h-11 rounded-lg border border-[#deded8] bg-white px-3 py-2";

export default function CustomerTicketForm({
  orders,
  submit,
  translations: t,
}: {
  orders: { id: string; label: string }[];
  submit: SubmitTicket;
  translations: Record<
    | "subject"
    | "message"
    | "order"
    | "noOrder"
    | "submit"
    | "saved"
    | "invalid"
    | "signIn"
    | "orderUnavailable",
    string
  >;
}) {
  const [values, setValues] = useState(empty);
  const [result, action, pending] = useActionState(
    async (previous: string, form: FormData) => {
      const state = await submit(previous, form);
      if (state === "saved") setValues(empty);
      return state;
    },
    "",
  );

  return (
    <form action={action}>
      <fieldset disabled={pending} className="grid gap-3">
        <label className="grid gap-1 text-sm font-medium">
          {t.subject}
          <input
            name="subject"
            className={field}
            value={values.subject}
            onChange={(event) =>
              setValues({ ...values, subject: event.target.value })
            }
            maxLength={160}
            required
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          {t.order}
          <select
            name="orderId"
            className={field}
            value={values.orderId}
            onChange={(event) =>
              setValues({ ...values, orderId: event.target.value })
            }
          >
            <option value="">{t.noOrder}</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          {t.message}
          <textarea
            name="message"
            className={field}
            value={values.message}
            onChange={(event) =>
              setValues({ ...values, message: event.target.value })
            }
            rows={4}
            maxLength={3000}
            required
          />
        </label>
        {result === "saved" && <p role="status">{t.saved}</p>}
        {(result === "invalid" ||
          result === "signIn" ||
          result === "orderUnavailable") && (
          <p role="alert" className="text-red-800">
            {t[result]}
          </p>
        )}
        <button
          type="submit"
          className="min-h-11 justify-self-start rounded-lg bg-[#087e68] px-4 font-semibold text-white disabled:opacity-60"
        >
          {t.submit}
        </button>
      </fieldset>
    </form>
  );
}
