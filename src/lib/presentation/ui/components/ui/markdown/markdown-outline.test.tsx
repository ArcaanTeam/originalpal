import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import MarkdownRenderer from "./markdown-renderer";

afterEach(cleanup);

it("links to unique rendered headings and skips quoted or fenced headings", () => {
  render(
    <MarkdownRenderer
      outlineLabel="در این مطلب"
      content={[
        "## انتخاب **شارژر**",
        "### توان و کابل",
        "## انتخاب شارژر",
        "> ## نقل قول",
        "```md\n## نمونه کد\n```",
      ].join("\n\n")}
    />,
  );
  const outline = screen.getByRole("navigation", { name: "در این مطلب" });
  const links = within(outline).getAllByRole("link");
  const headings = screen
    .getAllByRole("heading")
    .filter((heading) => heading.id.startsWith("article-section-"));
  expect(links.map((link) => link.textContent)).toEqual([
    "انتخاب شارژر",
    "توان و کابل",
    "انتخاب شارژر",
  ]);
  expect(
    links.map((link) => decodeURIComponent(link.getAttribute("href") ?? "")),
  ).toEqual(headings.map(({ id }) => "#" + id));
  expect(new Set(headings.map(({ id }) => id)).size).toBe(3);
});

it("does not show an outline for a one-section article or an ordinary markdown renderer", () => {
  const { rerender } = render(
    <MarkdownRenderer outlineLabel="در این مطلب" content="## یک بخش" />,
  );
  expect(screen.queryByRole("navigation")).toBeNull();
  rerender(<MarkdownRenderer content={"## First\n\n## Second"} />);
  expect(screen.queryByRole("navigation")).toBeNull();
  expect(screen.getByRole("heading", { name: "First" })).not.toHaveAttribute(
    "id",
  );
});
