import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import ReviewFormUI from "./ReviewFormUI";

it("submits the selected accessible star rating with the review", () => {
  const submitted = vi.fn();
  render(
    <ReviewFormUI
      ratings={["۱ از ۵", "۲ از ۵", "۳ از ۵", "۴ از ۵", "۵ از ۵"]}
      translations={{
        rating: "امتیاز شما",
        chooseRating: "انتخاب امتیاز",
        title: "عنوان",
        body: "دیدگاه",
        pros: "نکات مثبت",
        cons: "نکات منفی",
        addMedia: "افزودن تصویر یا ویدیو",
        mediaHint: "حداکثر ۵ فایل",
        submit: "ثبت دیدگاه",
        submitted: "ثبت شد",
      }}
      pending={false}
      submitted={false}
      onSubmit={submitted}
    />,
  );
  expect(screen.getByLabelText("افزودن تصویر یا ویدیو")).toHaveAttribute(
    "multiple",
  );
  const group = screen.getByRole("group", { name: "امتیاز شما" });
  fireEvent.click(within(group).getByRole("radio", { name: "۴ از ۵" }));
  fireEvent.change(screen.getByLabelText("عنوان"), {
    target: { value: "هدفون برای سفر" },
  });
  fireEvent.change(screen.getByLabelText("دیدگاه"), {
    target: { value: "در مسیر راحت است." },
  });
  fireEvent.change(screen.getByLabelText("نکات مثبت"), {
    target: { value: "وزن سبک" },
  });
  fireEvent.click(screen.getByRole("button", { name: "ثبت دیدگاه" }));
  const [form] = submitted.mock.calls[0];
  expect(form.get("pros")).toBe("وزن سبک");
  expect(form.get("rating")).toBe("4");
  expect(form.get("title")).toBe("هدفون برای سفر");
});
