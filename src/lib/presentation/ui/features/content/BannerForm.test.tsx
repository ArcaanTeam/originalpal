import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import BannerForm from "./BannerForm";

vi.mock(
  "@/lib/presentation/ui/features/product/AdminProducts/CatalogImageField",
  () => ({
    default: ({ onChange }: { onChange: (url: string) => void }) => (
      <button
        type="button"
        onClick={() => onChange("/preview-products/new.webp")}
      >
        replace
      </button>
    ),
  }),
);
it("shows the replacement before saving the same banner", () => {
  render(
    <BannerForm
      initial={{
        id: "one",
        title: "title",
        description: "description",
        imageUrl: "/preview-products/old.webp",
        imageAlt: "alt",
        actionLabel: "view",
        position: 1,
        enabled: true,
        href: "/store",
      }}
      save={vi.fn()}
    />,
  );
  expect(screen.getByRole("img")).toHaveAttribute(
    "src",
    "/preview-products/old.webp",
  );
  fireEvent.click(screen.getByText("replace"));
  expect(screen.getByRole("img")).toHaveAttribute(
    "src",
    "/preview-products/new.webp",
  );
});

it("offers device targeting and banner color controls", () => {
  render(<BannerForm save={vi.fn()} />);
  expect(screen.getByLabelText("نمایش در")).toBeInTheDocument();
  expect(screen.getByLabelText("رنگ متن")).toHaveAttribute("type", "color");
});
