import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import FooterSettingsForm from "./FooterSettingsForm";

vi.mock(
  "@/lib/presentation/ui/features/product/AdminProducts/CatalogImageField",
  () => ({
    default: () => null,
  }),
);

it("submits both directions of the social visibility toggle on consecutive saves", async () => {
  const submitted: boolean[] = [];
  render(
    <FooterSettingsForm
      initial={{
        groups: [],
        social: [
          {
            platform: "telegram",
            href: "https://example.test/originalpal/telegram",
            enabled: true,
            iconUrl: "",
          },
        ],
      }}
      links={[]}
      save={async (_previous, form) => {
        submitted.push(
          JSON.parse(String(form.get("settings"))).social[0].enabled,
        );
        return "فوتر فروشگاه ذخیره شد.";
      }}
    />,
  );
  const enabled = screen.getByRole("checkbox", {
    name: "نمایش تلگرام در فروشگاه",
  });
  const button = screen.getByRole("button", { name: "ذخیره فوتر" });
  expect(enabled).toBeChecked();
  fireEvent.click(enabled);
  fireEvent.click(button);
  await waitFor(() => expect(submitted).toEqual([false]));
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(enabled);
  fireEvent.click(button);
  await waitFor(() => expect(submitted).toEqual([false, true]));
});

it("offers an add action beside each group and appends an editable link", () => {
  render(
    <FooterSettingsForm
      initial={{
        groups: [{ id: "help", title: "راهنما", links: [] }],
        social: [],
      }}
      links={[]}
      save={vi.fn()}
    />,
  );
  fireEvent.click(
    screen.getByRole("button", { name: "افزودن پیوند به راهنما" }),
  );
  expect(screen.getByLabelText("متن پیوند")).toBeVisible();
});
