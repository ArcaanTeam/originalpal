import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Invoice, ShippingLabel } from "./OrderPaper";

const address = {
  recipient: "گیرنده نمونه",
  province: "فارس",
  city: "شیراز",
  addressLine: "کوچه نمونه",
  mobile: "09000000000",
  postalCode: "0123456789",
};
it("prints two Tipax copies and one postal label without amounts", () => {
  const { rerender, container } = render(
    <ShippingLabel address={address} tipax />,
  );
  expect(screen.getAllByText(address.recipient)).toHaveLength(2);
  expect(container.textContent).toContain("387447-107108");
  rerender(<ShippingLabel address={address} tipax={false} />);
  expect(screen.getAllByText(address.recipient)).toHaveLength(1);
  expect(container.textContent).toContain("6515698474");
  expect(container.textContent).not.toContain("تیپاکس");
});
it("uses order prices, quantities, discount and final payable", () => {
  const { container } = render(
    <Invoice
      order={{
        number: 101,
        createdAt: new Date(),
        address,
        shipping: { label: "پست", method: "standard", priceToman: "500" },
        itemsTotalToman: "4000",
        discountToman: "300",
        payableToman: "4200",
        lines: [
          {
            variantId: "a",
            name: "کفش",
            slug: "shoe",
            quantity: 2,
            priceToman: 2000,
            sku: "X1",
            optionLabel: "39",
          },
        ],
      }}
    />,
  );
  for (const value of ["X1", "39", "۴٬۰۰۰", "۳۰۰", "۴٬۲۰۰"])
    expect(container.textContent).toContain(value);
});
