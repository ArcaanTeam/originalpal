import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ReferenceSelect } from "./reference-select";

it("searches reference identifiers and submits selected records as repeated fields", async () => {
  const submitted = vi.fn();
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submitted(new FormData(event.currentTarget).getAll("productIds"));
      }}
    >
      <ReferenceSelect
        multiple
        name="productIds"
        label="محصولات مشمول"
        defaultValue={["draft-phone"]}
        options={[
          { value: "draft-phone", label: "گوشی" },
          { value: "speaker-29", label: "اسپیکر" },
        ]}
      />
      <button type="submit">ذخیره</button>
    </form>,
  );
  const input = screen.getByRole("combobox", { name: "محصولات مشمول" });
  fireEvent.mouseDown(input);
  fireEvent.change(input, { target: { value: "speaker-29" } });
  fireEvent.click(await screen.findByRole("option", { name: "اسپیکر" }));
  fireEvent.click(screen.getByRole("button", { name: "ذخیره" }));
  expect(submitted).toHaveBeenLastCalledWith(["draft-phone", "speaker-29"]);
});
