import { expect, it } from "vitest";
import { productStructuredData } from "./productStructuredData";

it("serializes the displayed sale price in rials and escapes product text safely", () => {
  const description = "</script><script>test</script>";
  const json = productStructuredData(
    "https://shop.example",
    {
      name: "Sample",
      sku: "S-1",
      description,
      slug: "sample",
      image: { url: "/image.png", alt: "Sample" },
    },
    1000,
    false,
  );
  expect(json).not.toContain("<");
  expect(JSON.parse(json)).toMatchObject({
    "@type": "Product",
    description,
    image: ["https://shop.example/image.png"],
    offers: {
      price: "10000",
      priceCurrency: "IRR",
      availability: "https://schema.org/OutOfStock",
      url: "https://shop.example/store/product/sample",
    },
  });
});
