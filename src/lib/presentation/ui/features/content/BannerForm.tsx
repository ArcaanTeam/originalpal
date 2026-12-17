"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
} from "@/lib/presentation/ui/components/ui/dialog";
import { Input } from "@/lib/presentation/ui/components/ui/input";
import CatalogImageField from "@/lib/presentation/ui/features/product/AdminProducts/CatalogImageField";

export type BannerFields = {
  id: string;
  title: string;
  description: string;
  href: string;
  actionLabel: string;
  imageUrl: string;
  imageAlt: string;
  position: number;
  enabled: boolean;
};

const fields = [
  ["title", "عنوان بنر", 160],
  ["description", "توضیح بنر", 300],
  ["href", "نشانی مقصد در فروشگاه", 500],
  ["actionLabel", "متن دکمه", 80],
  ["imageAlt", "متن جایگزین تصویر (alt)", 300],
] as const;

export default function BannerForm({
  initial,
  save,
}: {
  initial?: BannerFields;
  save(previous: string, form: FormData): Promise<string>;
}) {
  const [message, action, pending] = useActionState(save, "");
  const [image, setImage] = useState(initial?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  return (
    <form action={action} className="space-y-3 rounded-xl border bg-card p-4">
      <input type="hidden" name="id" value={initial?.id ?? ""} />
      <fieldset disabled={pending} className="grid gap-3 md:grid-cols-2">
        {fields.map(([name, label, max]) => (
          <label key={name} className="grid gap-1">
            {label}
            <Input
              required
              name={name}
              defaultValue={initial?.[name]}
              maxLength={max}
            />
          </label>
        ))}
        {image && (
          <figure className="grid gap-2">
            <Image
              src={image}
              alt={
                image === initial?.imageUrl
                  ? "تصویر فعلی بنر"
                  : "پیش‌نمایش تصویر جایگزین"
              }
              width={180}
              height={140}
              unoptimized
              className="h-32 w-full rounded-lg bg-field object-contain"
            />
            <figcaption>
              {image === initial?.imageUrl
                ? "تصویر فعلی بنر"
                : "پیش‌نمایش تصویر جدید"}
            </figcaption>
          </figure>
        )}
        <CatalogImageField
          label={initial ? "انتخاب تصویر جایگزین" : "تصویر بنر"}
          name="imageUrl"
          required
          value={image}
          onChange={setImage}
          onUploading={setUploading}
        />
        <label className="grid gap-1">
          ترتیب نمایش
          <Input
            name="position"
            type="number"
            min={0}
            max={10000}
            required
            defaultValue={initial?.position ?? 0}
          />
        </label>
        <label className="flex items-center gap-2">
          <input
            name="enabled"
            type="checkbox"
            defaultChecked={initial?.enabled}
          />
          فعال
        </label>
        <Button type="submit" className="w-fit" disabled={uploading}>
          {initial ? "ذخیره تغییرات بنر" : "ذخیره بنر"}
        </Button>
      </fieldset>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

export function BannerEditor({
  initial,
  save,
}: {
  initial: BannerFields;
  save(previous: string, form: FormData): Promise<string>;
}) {
  return (
    <Dialog>
      <DialogTrigger className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand">
        <Image
          unoptimized
          width={64}
          height={48}
          className="h-12 w-16 rounded-lg bg-field object-contain"
          src={initial.imageUrl}
          alt=""
        />
        تعویض بنر و ویرایش
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogTitle>تعویض بنر · {initial.title}</DialogTitle>
        <BannerForm initial={initial} save={save} />
      </DialogContent>
    </Dialog>
  );
}
