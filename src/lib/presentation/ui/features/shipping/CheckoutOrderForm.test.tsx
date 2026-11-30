import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import CheckoutOrderForm from "./CheckoutOrderForm";

const { replace, requestJson } = vi.hoisted(() => ({
  replace: vi.fn(),
  requestJson: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/lib/presentation/ui/feedback/request-json", () => ({ requestJson }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const quote = {
  itemsTotalToman: "100000",
  methods: [
    {
      method: "standard",
      label: "پست",
      priceToman: "10000",
      payableToman: "110000",
      etaDays: 2,
    },
  ],
};

it("saves the delivery fields independently of order submission", async () => {
  const saveAddress = vi.fn(async (_form: FormData) => "saved" as const);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CheckoutOrderForm
        destination={{ province: "تهران", city: "تهران" }}
        quote={quote}
        saveAddress={saveAddress}
      />
    </QueryClientProvider>,
  );
  fireEvent.change(screen.getByLabelText("نام گیرنده"), {
    target: { value: "آوا نمونه" },
  });
  fireEvent.change(screen.getByLabelText("نام نشانی (مانند خانه یا محل کار)"), {
    target: { value: "خانه" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: "ذخیره برای خریدهای بعدی" }),
  );
  expect(await screen.findByRole("status")).toHaveTextContent(
    "نشانی در حساب کاربری ذخیره شد.",
  );
  const [data] = saveAddress.mock.calls[0];
  expect(data.get("recipient")).toBe("آوا نمونه");
  expect(data.get("province")).toBe("تهران");
  expect(data.get("label")).toBe("خانه");
  expect(data.has("acknowledged")).toBe(false);
});

it.each([
  ["pending_payment", "payment"],
  ["paid", "success"],
])(
  "continues checkout automatically after creating a %s order",
  async (status, stage) => {
    const id = "764e1eb0-ad49-4a87-8f92-400000000008";
    requestJson.mockResolvedValue({
      id,
      number: 123,
      status,
      payableToman: status === "paid" ? "0" : "110000",
    });
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <CheckoutOrderForm
          destination={{ province: "تهران", city: "تهران" }}
          quote={quote}
        />
      </QueryClientProvider>,
    );
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() =>
      expect(replace).toHaveBeenCalledExactlyOnceWith(
        `/store/checkout/${stage}?order=${id}`,
      ),
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      `/store/checkout/${stage}?order=${id}`,
    );
  },
);
