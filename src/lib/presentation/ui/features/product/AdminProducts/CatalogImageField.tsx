"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/lib/presentation/ui/components/ui/input";
import {
  ReferenceSelect,
  type ReferenceOption,
} from "@/lib/presentation/ui/components/ui/reference-select";

export default function CatalogImageField({
  label,
  name,
  initialValue = "",
  value: controlledValue,
  onChange,
  onUploading,
  required,
}: {
  label: string;
  name?: string;
  initialValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  onUploading?: (uploading: boolean) => void;
  required?: boolean;
}) {
  const [selected, setSelected] = useState(initialValue);
  const [uploaded, setUploaded] = useState<ReferenceOption[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const library = useQuery({
    queryKey: ["admin", "catalog-media"],
    queryFn: async () => {
      const response = await fetch("/api/admin/catalog-media");
      if (!response.ok) throw new Error("Catalog media lookup failed");
      return (await response.json()) as ReferenceOption[];
    },
    staleTime: 30_000,
  });
  const value = controlledValue ?? selected;
  const options = [
    ...new Map(
      [...(library.data ?? []), ...uploaded].map((item) => [item.value, item]),
    ).values(),
  ];
  if (value && !options.some((item) => item.value === value)) {
    options.unshift({ value, label: value.split("/").at(-1) || value });
  }

  function choose(next: string) {
    setSelected(next);
    onChange?.(next);
  }

  return (
    <div className="grid min-w-0 gap-2">
      <ReferenceSelect
        label={label}
        name={name}
        options={options}
        value={value}
        onChange={choose}
        required={required}
        disabled={pending}
        placeholder="جست‌وجو در تصاویر موجود"
      />
      {library.isError && (
        <p role="alert" className="text-sm text-destructive">
          بارگیری تصاویر موجود انجام نشد.
        </p>
      )}
      <label className="grid gap-1 text-sm">
        بارگذاری از دستگاه
        <Input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          disabled={pending}
          onChange={async (event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (!file) return;
            setPending(true);
            onUploading?.(true);
            setMessage("");
            const form = new FormData();
            form.set("image", file);
            try {
              const response = await fetch("/api/admin/catalog-media", {
                method: "POST",
                body: form,
              });
              if (!response.ok) throw new Error("Catalog image upload failed");
              const option = (await response.json()) as ReferenceOption;
              setUploaded((old) => [...old, option]);
              choose(option.value);
              await library.refetch();
              setMessage(
                "تصویر بارگذاری شد. برای ثبت تغییرات، فرم را ذخیره کنید.",
              );
            } catch {
              setMessage(
                "بارگذاری انجام نشد. یک تصویر معتبر با حجم حداکثر ۵ مگابایت انتخاب کنید.",
              );
            } finally {
              setPending(false);
              onUploading?.(false);
            }
          }}
        />
      </label>
      {(pending || message) && (
        <p role="status" className="text-sm">
          {pending ? "در حال بارگذاری تصویر…" : message}
        </p>
      )}
    </div>
  );
}
