import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import StoreProductImage from "./StoreProductImage";

it("preloads only the primary photo with the same responsive candidates as the image", () => {
  const image = { url: "/preview-products/front.webp", alt: "هدفون" };
  const html = renderToStaticMarkup(<StoreProductImage eager image={image} />);
  const doc = new DOMParser().parseFromString(html, "text/html");
  const hint = doc.querySelector('link[rel="preload"][as="image"]');
  expect(doc.querySelector("img")?.getAttribute("decoding")).toBe("sync");
  expect(hint?.getAttribute("imagesrcset")).toBe(
    doc.querySelector("img")?.getAttribute("srcset"),
  );
  expect(hint?.getAttribute("fetchpriority")).toBe("high");
  expect(
    renderToStaticMarkup(<StoreProductImage image={image} />),
  ).not.toContain('rel="preload"');
});
