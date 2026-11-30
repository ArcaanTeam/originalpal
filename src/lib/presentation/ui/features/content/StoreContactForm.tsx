"use client";

import { useActionState, useState } from "react";

const fields = [
  { key: "name", type: "text", autoComplete: "name", max: 100 },
  { key: "email", type: "email", autoComplete: "email", max: 254 },
  { key: "subject", type: "text", autoComplete: "off", max: 160 },
] as const;
const empty = { name: "", email: "", subject: "", message: "" };
const field = "min-h-11 rounded-lg border border-[#deded8] bg-white px-3 py-2";
export type ContactAction = (
  previous: string,
  form: FormData,
) => Promise<string>;

export default function StoreContactForm({
  submit,
  translations: t,
}: {
  submit: ContactAction;
  translations: Record<
    | "name"
    | "email"
    | "subject"
    | "message"
    | "submit"
    | "saved"
    | "invalid"
    | "limited",
    string
  >;
}) {
  const [values, setValues] = useState(empty);
  const [result, action, pending] = useActionState(
    async (previous: string, form: FormData) => {
      const next = await submit(previous, form);
      if (next === "saved") setValues(empty);
      return next;
    },
    "",
  );
  return (
    <form
      action={action}
      className="rounded-xl border border-[#eeece7] bg-white p-4 md:p-5"
    >
      <fieldset disabled={pending} className="grid gap-4">
        {fields.map(({ key, type, max, autoComplete }) => (
          <label key={key} className="grid gap-1 text-sm font-medium">
            {t[key]}
            <input
              name={key}
              type={type}
              autoComplete={autoComplete}
              maxLength={max}
              required
              className={field}
              value={values[key]}
              onChange={(event) =>
                setValues({ ...values, [key]: event.target.value })
              }
            />
          </label>
        ))}
        <label className="grid gap-1 text-sm font-medium">
          {t.message}
          <textarea
            name="message"
            rows={5}
            maxLength={3000}
            required
            className={field}
            value={values.message}
            onChange={(event) =>
              setValues({ ...values, message: event.target.value })
            }
          />
        </label>
        {result === "saved" && <p role="status">{t.saved}</p>}
        {(result === "invalid" || result === "limited") && (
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
