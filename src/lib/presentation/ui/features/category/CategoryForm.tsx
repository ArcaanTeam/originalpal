import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";
import { ReferenceSelect } from "@/lib/presentation/ui/components/ui/reference-select";

export interface CategoryOption {
  id: string;
  label: string;
}

export interface CategoryFormView {
  name: string;
  slug: string;
  parentId: string | null;
}

interface Props {
  translations: Record<"name" | "slug" | "parent" | "root", string>;
  options: CategoryOption[];
  initialValues?: CategoryFormView;
  submitLabel: string;
  isSaving: boolean;
  onSubmit: (values: CategoryFormView) => Promise<boolean>;
}

export default function CategoryForm({
  translations: t,
  options,
  initialValues,
  submitLabel,
  isSaving,
  onSubmit,
}: Props) {
  return (
    <form
      className="rounded-xl border bg-card p-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!initialValues && !window.confirm("دسته‌بندی جدید ثبت شود؟"))
          return;
        const data = new FormData(form);
        const ok = await onSubmit({
          name: String(data.get("name") ?? ""),
          slug: String(data.get("slug") ?? ""),
          parentId: String(data.get("parentId") ?? "") || null,
        });
        if (ok && !initialValues) form.reset();
      }}
    >
      <fieldset disabled={isSaving} className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-2 text-sm">
          {t.name}
          <Input
            name="name"
            autoComplete="off"
            defaultValue={initialValues?.name}
            required
            maxLength={120}
            className="min-h-11"
          />
        </label>
        <label className="grid gap-2 text-sm">
          {t.slug}
          <Input
            name="slug"
            autoComplete="off"
            defaultValue={initialValues?.slug}
            required
            dir="ltr"
            pattern="[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*"
            maxLength={160}
            className="min-h-11"
          />
          <span className="text-xs text-muted-foreground">
            بخش انگلیسی پیوند دسته‌بندی، مانند mobile-accessories.
          </span>
        </label>
        <ReferenceSelect
          label={t.parent}
          placeholder={t.root}
          name="parentId"
          defaultValue={initialValues?.parentId ?? undefined}
          disabled={isSaving}
          options={options.map(({ id, label }) => ({ value: id, label }))}
        />
        <Button type="submit" className="min-h-11 justify-self-start">
          {submitLabel}
        </Button>
      </fieldset>
    </form>
  );
}
