"use client";

import { startTransition, useActionState, useState } from "react";
import {
  socialPlatforms,
  type SocialPlatform,
  type StorefrontFooter,
} from "@/lib/domain/content/storefrontFooter";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";
import {
  ReferenceSelect,
  type ReferenceOption,
} from "@/lib/presentation/ui/components/ui/reference-select";
import CatalogImageField from "@/lib/presentation/ui/features/product/AdminProducts/CatalogImageField";

type LinkFields = StorefrontFooter["groups"][number]["links"][number];
function newFooterId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) =>
    x.toString(16).padStart(8, "0"),
  ).join("");
}
const section = "space-y-4 rounded-xl border bg-card p-4";

export default function FooterSettingsForm({
  initial,
  links,
  save,
}: {
  initial: StorefrontFooter;
  links: ReferenceOption[];
  save(previous: string, form: FormData): Promise<string>;
}) {
  const [settings, setSettings] = useState(initial);
  const [message, action, pending] = useActionState(save, "");
  const [platform, setPlatform] = useState("");
  const [uploads, setUploads] = useState(0);
  const availablePlatforms = Object.entries(socialPlatforms).filter(
    ([key]) => !settings.social.some((item) => item.platform === key),
  );
  function updateGroup(
    id: string,
    transform: (
      group: StorefrontFooter["groups"][number],
    ) => StorefrontFooter["groups"][number],
  ) {
    setSettings((old) => ({
      ...old,
      groups: old.groups.map((group) =>
        group.id === id ? transform(group) : group,
      ),
    }));
  }
  function updateLink(
    groupId: string,
    id: string,
    changes: Partial<LinkFields>,
  ) {
    updateGroup(groupId, (group) => ({
      ...group,
      links: group.links.map((link) =>
        link.id === id ? { ...link, ...changes } : link,
      ),
    }));
  }
  function updateSocial(
    key: SocialPlatform,
    changes: Partial<StorefrontFooter["social"][number]>,
  ) {
    setSettings((old) => ({
      ...old,
      social: old.social.map((item) =>
        item.platform === key ? { ...item, ...changes } : item,
      ),
    }));
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || uploads > 0) return;
        const data = new FormData();
        data.set("settings", JSON.stringify(settings));
        startTransition(() => action(data));
      }}
    >
      <fieldset disabled={pending} className="space-y-5">
        <section className={section} aria-labelledby="footer-groups">
          <h2 id="footer-groups" className="font-bold">
            گروه‌های پیوند
          </h2>
          {settings.groups.map((group) => (
            <div key={group.id} className="space-y-3 rounded-lg border p-3">
              <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_auto]">
                <label className="grid gap-1 text-sm">
                  عنوان گروه
                  <Input
                    required
                    maxLength={120}
                    value={group.title}
                    onChange={(event) =>
                      updateGroup(group.id, (old) => ({
                        ...old,
                        title: event.target.value,
                      }))
                    }
                  />
                </label>
                <Button
                  type="button"
                  aria-label={`افزودن پیوند به ${group.title || "گروه جدید"}`}
                  disabled={group.links.length >= 16}
                  onClick={() =>
                    updateGroup(group.id, (old) => ({
                      ...old,
                      links: [
                        ...old.links,
                        { id: newFooterId(), label: "", href: "" },
                      ],
                    }))
                  }
                >
                  {group.links.length >= 16 ? "سقف ۱۶ پیوند" : "افزودن پیوند"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setSettings((old) => ({
                      ...old,
                      groups: old.groups.filter(({ id }) => id !== group.id),
                    }))
                  }
                >
                  حذف گروه
                </Button>
              </div>
              {group.links.map((link) => (
                <div
                  key={link.id}
                  className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_auto]"
                >
                  <ReferenceSelect
                    required
                    label="مقصد پیوند"
                    value={link.href}
                    options={links}
                    disabled={pending}
                    onChange={(href) =>
                      updateLink(group.id, link.id, {
                        href,
                        label:
                          link.label ||
                          links.find((option) => option.value === href)
                            ?.label ||
                          "",
                      })
                    }
                  />
                  <label className="grid gap-1 text-sm">
                    متن پیوند
                    <Input
                      required
                      maxLength={120}
                      value={link.label}
                      onChange={(event) =>
                        updateLink(group.id, link.id, {
                          label: event.target.value,
                        })
                      }
                    />
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      updateGroup(group.id, (old) => ({
                        ...old,
                        links: old.links.filter(({ id }) => id !== link.id),
                      }))
                    }
                  >
                    حذف پیوند
                  </Button>
                </div>
              ))}
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            disabled={settings.groups.length >= 6}
            onClick={() =>
              setSettings((old) => ({
                ...old,
                groups: [
                  ...old.groups,
                  { id: newFooterId(), title: "", links: [] },
                ],
              }))
            }
          >
            افزودن گروه
          </Button>
        </section>

        <section className={section} aria-labelledby="footer-socials">
          <h2 id="footer-socials" className="font-bold">
            شبکه‌های اجتماعی
          </h2>
          {settings.social.map((item) => (
            <div
              key={item.platform}
              className="space-y-3 rounded-lg border p-3"
            >
              <h3 className="font-semibold">
                {socialPlatforms[item.platform]}
              </h3>
              <label className="grid max-w-xl gap-1 text-sm">
                نشانی {socialPlatforms[item.platform]}
                <Input
                  dir="ltr"
                  type="url"
                  required={item.enabled}
                  maxLength={1800}
                  placeholder="https://"
                  value={item.href}
                  onChange={(event) =>
                    updateSocial(item.platform, { href: event.target.value })
                  }
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(event) =>
                    updateSocial(item.platform, {
                      enabled: event.target.checked,
                    })
                  }
                />
                نمایش {socialPlatforms[item.platform]} در فروشگاه
              </label>
              <details className="max-w-xl space-y-3">
                <summary className="cursor-pointer text-sm">
                  لوگوی سفارشی {socialPlatforms[item.platform]}
                </summary>
                <CatalogImageField
                  label={`لوگوی ${socialPlatforms[item.platform]}`}
                  value={item.iconUrl}
                  onChange={(iconUrl) =>
                    updateSocial(item.platform, { iconUrl })
                  }
                  onUploading={(active) =>
                    setUploads((count) => count + (active ? 1 : -1))
                  }
                />
              </details>
              <Button
                type="button"
                variant="outline"
                disabled={uploads > 0}
                onClick={() =>
                  setSettings((old) => ({
                    ...old,
                    social: old.social.filter(
                      (social) => social.platform !== item.platform,
                    ),
                  }))
                }
              >
                حذف شبکه
              </Button>
            </div>
          ))}
          {availablePlatforms.length > 0 && (
            <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto]">
              <ReferenceSelect
                label="شبکهٔ اجتماعی"
                value={platform}
                onChange={setPlatform}
                disabled={pending}
                options={availablePlatforms.map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
              <Button
                type="button"
                variant="outline"
                disabled={!platform}
                onClick={() => {
                  if (!availablePlatforms.some(([key]) => key === platform))
                    return;
                  setSettings((old) => ({
                    ...old,
                    social: [
                      ...old.social,
                      {
                        platform: platform as SocialPlatform,
                        href: "",
                        enabled: false,
                        iconUrl: "",
                      },
                    ],
                  }));
                  setPlatform("");
                }}
              >
                افزودن شبکه
              </Button>
            </div>
          )}
        </section>

        <Button type="submit" disabled={uploads > 0}>
          ذخیره فوتر
        </Button>
        {message && <p role="status">{message}</p>}
      </fieldset>
    </form>
  );
}
