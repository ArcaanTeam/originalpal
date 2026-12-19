"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import {
  isBannerVideo,
  bannerVideoLimit,
} from "@/lib/domain/product/bannerVideo";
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
  device?: string;
  textColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  textPosition?: string;
  buttonPosition?: string;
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
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoMessage, setVideoMessage] = useState("");
  const video = isBannerVideo(image);

  async function uploadVideo(file: File) {
    setVideoMessage("");
    if (file.size > bannerVideoLimit) {
      setVideoMessage("حجم ویدیو باید حداکثر ۸ مگابایت باشد.");
      return;
    }
    setVideoUploading(true);
    try {
      const body = new FormData();
      body.set("image", file);
      const response = await fetch(
        "/api/admin/catalog-media?type=banner-video",
        { method: "POST", body },
      );
      if (!response.ok) throw new Error("Invalid banner video");
      const media = (await response.json()) as { value: string };
      setImage(media.value);
    } catch {
      setVideoMessage("بارگذاری انجام نشد. یک فایل MP4 معتبر انتخاب کنید.");
    } finally {
      setVideoUploading(false);
    }
  }
  return (
    <form action={action} className="space-y-3 rounded-xl border bg-card p-4">
      <input type="hidden" name="id" value={initial?.id ?? ""} />
      <fieldset disabled={pending} className="grid gap-3 md:grid-cols-2">
        {fields.map(([name, label, max]) => (
          <label key={name} className="grid gap-1">
            {label}
            <Input
              required={name !== "imageAlt"}
              name={name}
              defaultValue={initial?.[name]}
              maxLength={max}
            />
          </label>
        ))}
        <input type="hidden" name="imageUrl" value={image} />
        {video && (
          <video
            aria-label="پیش‌نمایش ویدیوی بنر"
            key={image}
            src={image}
            controls
            playsInline
            className="max-h-64 w-full rounded-lg"
          />
        )}
        {image && !video && (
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
          value={video ? "" : image}
          onChange={setImage}
          onUploading={setUploading}
        />
        <div className="space-y-2">
          <label className="grid gap-1">
            بارگذاری ویدیوی MP4
            <Input
              type="file"
              accept="video/mp4,.mp4"
              disabled={uploading || videoUploading}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void uploadVideo(file);
              }}
            />
            <span className="text-sm">
              اندازهٔ پیشنهادی ۸۰۰ × ۸۰۰ پیکسل، حداکثر ۸ مگابایت
            </span>
          </label>
          {(videoUploading || videoMessage) && (
            <p role="status">
              {videoUploading ? "در حال بارگذاری ویدیو…" : videoMessage}
            </p>
          )}
          <p className="text-sm">
            تصویر پیشنهادی مربع، ۸۰۰ × ۸۰۰ پیکسل، حداکثر ۵ مگابایت
          </p>
          {image && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setImage("")}
            >
              {video ? "حذف ویدیو از بنر" : "حذف تصویر از بنر"}
            </Button>
          )}
        </div>
        <label className="grid gap-1">
          نمایش در
          <select
            name="device"
            className="min-h-11 rounded-lg border bg-field px-3"
            defaultValue={initial?.device ?? "both"}
          >
            <option value="both">دسکتاپ و موبایل</option>
            <option value="desktop">دسکتاپ</option>
            <option value="mobile">موبایل</option>
          </select>
        </label>
        {(
          [
            ["textColor", "رنگ متن", "#ffffff"],
            ["buttonColor", "رنگ زمینهٔ دکمه", "#f7bb45"],
            ["buttonTextColor", "رنگ متن دکمه", "#222831"],
          ] as const
        ).map(([name, label, fallback]) => (
          <label key={name} className="flex items-center gap-3">
            <input
              type="color"
              name={name}
              defaultValue={initial?.[name] ?? fallback}
              className="size-11 cursor-pointer rounded-full bg-transparent [&::-moz-color-swatch]:rounded-full [&::-webkit-color-swatch]:rounded-full"
            />
            {label}
          </label>
        ))}
        {(
          [
            ["textPosition", "محل متن"],
            ["buttonPosition", "محل دکمه"],
          ] as const
        ).map(([name, label]) => (
          <label key={name} className="grid gap-1">
            {label}
            <select
              name={name}
              defaultValue={initial?.[name] ?? "start"}
              className="min-h-11 rounded-lg border bg-field px-3"
            >
              <option value="start">راست</option>
              <option value="center">وسط</option>
              <option value="end">چپ</option>
            </select>
          </label>
        ))}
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
        <Button
          type="submit"
          className="w-fit"
          disabled={uploading || videoUploading}
        >
          {initial ? "ذخیره تغییرات بنر" : "ذخیره بنر"}
        </Button>
      </fieldset>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

export function BannerDelete({
  id,
  title,
  remove,
}: {
  id: string;
  title: string;
  remove(form: FormData): Promise<void>;
}) {
  return (
    <form
      action={remove}
      onSubmit={(event) => {
        if (!window.confirm(`بنر «${title}» حذف شود؟`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="outline">
        حذف بنر
      </Button>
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
        {initial.imageUrl && !isBannerVideo(initial.imageUrl) && (
          <Image
            unoptimized
            width={64}
            height={48}
            className="h-12 w-16 rounded-lg bg-field object-contain"
            src={initial.imageUrl}
            alt=""
          />
        )}
        تعویض بنر و ویرایش
      </DialogTrigger>
      <DialogContent position="top" className="sm:max-w-5xl">
        <DialogTitle>تعویض بنر · {initial.title}</DialogTitle>
        <BannerForm initial={initial} save={save} />
      </DialogContent>
    </Dialog>
  );
}
