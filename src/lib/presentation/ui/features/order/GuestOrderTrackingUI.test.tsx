import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import GuestOrderTrackingUI from "./GuestOrderTrackingUI";

it("shows the saved variant, quantity and prices on the order", () => {
  const dictionary = getDictionary();
  render(
    <GuestOrderTrackingUI
      number="۳۱"
      status="پرداخت‌شده"
      payable="۲۱۰ تومان"
      date="۱ آذر"
      expiry={null}
      carrier={null}
      trackingCode="DEMO-IR-1003"
      timeline={[
        {
          status: "processing",
          label: "در حال آماده‌سازی",
          date: "۱ آذر",
          dateTime: "2026-11-22T13:00:00Z",
        },
        {
          status: "shipped",
          label: "ارسال‌شده",
          date: "۲ آذر",
          dateTime: "2026-11-23T13:00:00Z",
        },
        {
          status: "delivered",
          label: "تحویل‌شده",
          date: "۴ آذر",
          dateTime: "2026-11-25T13:00:00Z",
        },
      ]}
      translations={{
        ...dictionary.orders,
        backToStore: dictionary.store.backToStore,
      }}
      delivery={{
        recipient: "کاوه نمونه",
        mobile: "09000000000",
        province: "آذربایجان شرقی",
        city: "تبریز",
        addressLine: "ولیعصر، کوچه نمونه، پلاک ۱۲",
        postalCode: "0000000000",
      }}
      deliveryLabels={dictionary.shipping}
      lines={[
        {
          variantId: "blue",
          name: "هدفون · رنگ آبی",
          quantity: "۲",
          unitPrice: "۱۰۰ تومان",
          lineTotal: "۲۰۰ تومان",
        },
      ]}
      subtotal="۲۰۰ تومان"
      shipping={{ label: "پست پیشتاز", price: "۳۰ تومان" }}
      discount="۲۰ تومان"
    />,
  );
  expect(screen.getByRole("heading", { name: "اقلام سفارش" })).toBeVisible();
  expect(screen.getByText("هدفون · رنگ آبی")).toBeVisible();
  expect(screen.getByText("۱۰۰ تومان")).toBeVisible();
  expect(screen.getByText("۲")).toBeVisible();
  expect(screen.getAllByText("۲۰۰ تومان")).toHaveLength(2);
  expect(screen.getByText("پست پیشتاز")).toBeVisible();
  expect(screen.getByText("۲۰ تومان")).toBeVisible();
  expect(screen.getByRole("heading", { name: "نشانی تحویل" })).toBeVisible();
  expect(screen.getByText("کاوه نمونه")).toBeVisible();
  expect(screen.getByText("تبریز، آذربایجان شرقی")).toBeVisible();
  expect(screen.getByText("ولیعصر، کوچه نمونه، پلاک ۱۲")).toBeVisible();
  expect(screen.getByText("09000000000")).toHaveAttribute("dir", "ltr");
  expect(screen.getByText("0000000000")).toHaveAttribute("dir", "ltr");
  const history = screen.getByRole("region", { name: "تاریخچه ارسال" });
  expect(within(history).getAllByRole("listitem")).toHaveLength(3);
  expect(within(history).getByText("۴ آذر")).toHaveAttribute(
    "datetime",
    "2026-11-25T13:00:00Z",
  );
});
