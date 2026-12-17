import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminProductsPage from "./AdminProductsPage";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const labels = getDictionary().products;

function renderPage(mode: "list" | "create") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AdminProductsPage mode={mode} />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  push.mockClear();
});

describe("admin products", () => {
  it("renders persisted catalog rows and links to the create form", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          products: [
            {
              id: "1",
              display_id: 112,
              name: "Galaxy A55",
              sku: "A55",
              slug: "a55",
              price_toman: 12500,
              status: "Draft",
            },
          ],
        }),
      ),
    );
    renderPage("list");
    expect(
      await screen.findByRole("rowheader", { name: /Galaxy A55/ }),
    ).toBeVisible();
    expect(screen.getByText("۱۲٬۵۰۰")).toBeVisible();
    expect(screen.getByText("۱۱۲")).toBeVisible();
    expect(screen.getByRole("link", { name: labels.create })).toHaveAttribute(
      "href",
      "/admin/products/new",
    );
  });

  it("saves a draft with an image and a price entered in Persian digits", async () => {
    const fetcher = vi.fn(async (url: string) =>
      url === "/api/admin/catalog-media"
        ? Response.json([
            { value: "/preview-products/phone.webp", label: "Phone image" },
          ])
        : Response.json({ id: "1" }, { status: 201 }),
    );
    vi.stubGlobal("fetch", fetcher);
    renderPage("create");
    fireEvent.change(screen.getByLabelText(labels.name), {
      target: { value: "Galaxy A55" },
    });
    fireEvent.change(screen.getByLabelText(labels.sku), {
      target: { value: "A55" },
    });
    fireEvent.change(screen.getByLabelText(labels.slug), {
      target: { value: "a55" },
    });
    fireEvent.change(screen.getByLabelText(labels.price), {
      target: { value: "۱۲۵۰۰" },
    });
    const image = screen.getByRole("combobox", { name: labels.imageUrl });
    fireEvent.mouseDown(image);
    fireEvent.change(image, { target: { value: "Phone" } });
    fireEvent.click(await screen.findByRole("option", { name: "Phone image" }));
    fireEvent.change(screen.getByLabelText(`${labels.imageAlt} (alt)`), {
      target: { value: "نمای پشت گوشی" },
    });
    fireEvent.click(screen.getByRole("button", { name: labels.save }));
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/admin/products/1/edit"),
    );
    expect(fetcher).toHaveBeenCalledWith(
      "/api/admin/products",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          name: "Galaxy A55",
          sku: "A55",
          slug: "a55",
          price_toman: 12500,
          description: "",
          image: {
            url: "/preview-products/phone.webp",
            alt: "نمای پشت گوشی",
          },
          status: "Draft",
        }),
      }),
    );
  });
});

it("loads an existing draft and publishes it using the loaded version", async () => {
  const id = "f1057750-8083-4965-a195-615af494b295";
  const updatedAt = "2026-01-01T00:00:00.000Z";
  const fetcher = vi.fn(async (url: string, init?: RequestInit) =>
    url === "/api/admin/catalog-media"
      ? Response.json([])
      : Response.json({
          id,
          sku: "A55",
          slug: "a55",
          name: "Galaxy A55",
          price_toman: 12500,
          description: "",
          status: init?.method === "PUT" ? "Published" : "Draft",
          updated_at: updatedAt,
        }),
  );
  vi.stubGlobal("fetch", fetcher);

  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AdminProductsPage mode="edit" productId={id} />
    </QueryClientProvider>,
  );

  expect(await screen.findByDisplayValue("Galaxy A55")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(labels.status), {
    target: { value: "Published" },
  });
  fireEvent.click(screen.getByRole("button", { name: labels.saveChanges }));
  await waitFor(() => expect(push).toHaveBeenCalledWith("/admin/products"));
  expect(fetcher).toHaveBeenCalledWith(
    `/api/admin/products/${id}`,
    expect.objectContaining({
      method: "PUT",
      body: expect.stringContaining('"status":"Published"'),
    }),
  );
  expect(
    fetcher.mock.calls.find(([, init]) => init?.method === "PUT")?.[1]?.body,
  ).toEqual(expect.stringContaining(`"expected_updated_at":"${updatedAt}"`));
});

it("renders the saved draft in a staff preview without purchase controls", async () => {
  const id = "f1057750-8083-4965-a195-615af494b295";
  const fetcher = vi.fn(async () =>
    Response.json({
      id,
      sku: "A55",
      slug: "a55",
      name: "Private Galaxy A55",
      price_toman: 12500,
      description: "Preview description",
      status: "Draft",
      image: {
        url: "https://cdn.example.com/phone.webp",
        alt: "نمای پشت گوشی",
      },
      updated_at: "2026-01-01T00:00:00.000Z",
    }),
  );
  vi.stubGlobal("fetch", fetcher);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AdminProductsPage mode="preview" productId={id} />
    </QueryClientProvider>,
  );

  expect(
    await screen.findByRole("heading", { name: "Private Galaxy A55" }),
  ).toBeInTheDocument();
  expect(screen.getByText("۱۲٬۵۰۰ تومان")).toBeInTheDocument();
  expect(
    screen.getByRole("img", { name: "نمای پشت گوشی" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: labels.backToEdit })).toHaveAttribute(
    "href",
    `/admin/products/${id}/edit`,
  );
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(fetcher).toHaveBeenCalledWith(
    `/api/admin/products/${id}`,
    expect.anything(),
  );
});
