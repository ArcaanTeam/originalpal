import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";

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
            defaultValue={initialValues?.slug}
            required
            dir="ltr"
            pattern="[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*"
            maxLength={160}
            className="min-h-11"
          />
        </label>
        <div className="grid gap-2 text-sm">
          <label htmlFor="category-parent">{t.parent}</label>
          <select
            id="category-parent"
            name="parentId"
            defaultValue={initialValues?.parentId ?? ""}
            className="min-h-11 w-full rounded-md border bg-field px-3 text-sm"
          >
            <option value="">{t.root}</option>
            {options.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" className="min-h-11 justify-self-start">
          {submitLabel}
        </Button>
      </fieldset>
    </form>
  );
}
