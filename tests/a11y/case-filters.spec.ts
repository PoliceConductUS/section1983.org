import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import { failures } from "./axe-results";
import { expect, test } from "./pages";

const visibleCards = (page: Page) => page.locator(".case-card:visible");

/** The count a filter button shows, as in "QI Denied (53)". */
async function buttonCount(button: Locator): Promise<number> {
  const match = (await button.innerText()).match(/\((\d+)\)\s*$/);
  expect(match, "button shows a count").not.toBeNull();
  return Number(match![1]);
}

/** Each visible card's values for one data attribute. */
async function cardValues(page: Page, attribute: string): Promise<string[][]> {
  return visibleCards(page).evaluateAll(
    (cards, name) =>
      cards.map((card) => (card.getAttribute(name) || "").split(",")),
    attribute,
  );
}

test("removing a case filter keeps keyboard focus in the filters", async ({
  page,
}) => {
  await page.goto("/cases/?tags=texas&outcome=qi-denied");

  await page
    .getByRole("button", { name: "Remove filter texas", exact: true })
    .focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Remove filter QI Denied", exact: true }),
  ).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page.locator('[data-tag="all"]')).toBeFocused();
  await expect(page.locator("#active-filters")).toBeHidden();
});

test("clearing case filters returns focus to All and clears the URL", async ({
  page,
}) => {
  await page.goto("/cases/?tags=texas&outcome=qi-denied&level=district");
  await page
    .getByRole("button", { name: "Clear all filters", exact: true })
    .focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-tag="all"]')).toBeFocused();
  await expect(page).toHaveURL(/\/cases\/$/);
});

test("case filter URLs render markup as text", async ({ page }) => {
  const tag =
    '<img src=x onerror="document.documentElement.dataset.injected=1">';
  await page.goto(`/cases/?tags=${encodeURIComponent(tag)}`);

  const filters = page.locator("#active-tags-list");
  await expect(filters.getByRole("button")).toHaveText(`${tag} ✕`);
  await expect(filters.locator("img")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-injected");

  await filters.getByRole("button").click();
  await expect(page.locator("#active-filters")).toBeHidden();
  await expect(visibleCards(page).first()).toBeVisible();
});

test("shared case filters retain their selections", async ({ page }) => {
  await page.goto("/cases/?tags=texas&outcome=qi-denied");

  await expect(page.locator('[data-tag="texas"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator('[data-outcome="qi-denied"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await visibleCards(page).count()).toBeGreaterThan(0);
  for (const tags of await cardValues(page, "data-tags")) {
    expect(tags).toContain("texas");
  }
  for (const outcomes of await cardValues(page, "data-outcomes")) {
    expect(outcomes).toContain("qi-denied");
  }

  await page
    .getByRole("button", { name: "Clear all filters", exact: true })
    .click();
  await expect(page).toHaveURL(/\/cases\/$/);
  await expect(page.locator('[data-tag="all"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("an outcome filter shows only cases with that in-force outcome", async ({
  page,
}) => {
  await page.goto("/cases/?outcome=qi-denied");
  const outcomes = await cardValues(page, "data-outcomes");
  expect(outcomes.length).toBeGreaterThan(0);
  for (const values of outcomes) expect(values).toContain("qi-denied");
  expect(outcomes.length).toBe(
    await buttonCount(page.locator('[data-outcome="qi-denied"]')),
  );
});

test("two selected outcomes match either one", async ({ page }) => {
  await page.goto("/cases/?outcome=qi-denied,survived-dismissal");
  const shown = (await cardValues(page, "data-outcomes")).length;
  const either = await page.locator(".case-card").evaluateAll(
    (cards) =>
      cards.filter((card) => {
        const values = (card.getAttribute("data-outcomes") || "").split(",");
        return (
          values.includes("qi-denied") || values.includes("survived-dismissal")
        );
      }).length,
  );
  expect(shown).toBe(either);
  expect(shown).toBeGreaterThan(
    await buttonCount(page.locator('[data-outcome="survived-dismissal"]')),
  );
});

test("an outcome and a court level must both match", async ({ page }) => {
  await page.goto("/cases/");
  await page.locator("summary", { hasText: "Outcome" }).click();
  await page.locator('[data-outcome="qi-denied"]').click();
  const outcomeOnly = await visibleCards(page).count();
  await page.locator("summary", { hasText: "Court" }).click();
  await page.locator('[data-level="district"]').click();
  await expect(page).toHaveURL(/outcome=qi-denied/);
  await expect(page).toHaveURL(/level=district/);

  const both = await visibleCards(page).evaluateAll((cards) =>
    cards.map((card) => ({
      outcomes: (card.getAttribute("data-outcomes") || "").split(","),
      levels: (card.getAttribute("data-court-levels") || "").split(","),
    })),
  );
  expect(both.length).toBeGreaterThan(0);
  expect(both.length).toBeLessThan(outcomeOnly);
  for (const card of both) {
    expect(card.outcomes).toContain("qi-denied");
    expect(card.levels).toContain("district");
  }
});

test("each court level button counts the cards it selects", async ({
  page,
}) => {
  await page.goto("/cases/");
  await page.locator("summary", { hasText: "Court" }).click();
  const buttons = await page.locator("[data-level]").all();
  expect(buttons.length).toBeGreaterThan(0);
  for (const button of buttons) {
    await button.click();
    expect(await visibleCards(page).count()).toBe(await buttonCount(button));
    await button.click();
  }
});

test("the Louisiana button counts the cards it selects", async ({ page }) => {
  await page.goto("/cases/");
  await page.locator("summary", { hasText: "State" }).click();
  const louisiana = page.locator('[data-tag="louisiana"]');
  await louisiana.click();
  expect(await visibleCards(page).count()).toBe(await buttonCount(louisiana));
});

test("an outcome value with no button shows a removable pill", async ({
  page,
}) => {
  await page.goto("/cases/?outcome=not-a-value");
  const pill = page.locator("#active-tags-list").getByRole("button");
  await expect(pill).toHaveText("not a value ✕");
  await expect(pill).toHaveAttribute("aria-label", "Remove filter not a value");
  await expect(page.locator("#active-count")).toHaveText(
    "No cases match the selected filters. Remove a filter, or select Clear all filters.",
  );

  await pill.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-tag="all"]')).toBeFocused();
  await expect(page.locator("#active-filters")).toBeHidden();
});

test("Rulings for the Plaintiff lists its groups in order", async ({
  page,
}) => {
  await page.goto("/cases/topic/plaintiff-won/");
  const order = ["Final wins", "Appeals won", "Motions won or survived"];
  const headings = (await page.locator("main h2").allInnerTexts()).filter(
    (text) => order.includes(text),
  );
  expect(headings.length).toBeGreaterThan(0);
  expect(headings).toEqual(order.filter((h) => headings.includes(h)));

  const listed = await page
    .locator("main section a.interactive-card")
    .evaluateAll((links) =>
      links.map((link) => new URL((link as HTMLAnchorElement).href).pathname),
    );
  const itemList = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) => {
      const page = scripts
        .map((script) => JSON.parse(script.textContent || "{}"))
        .find((data) => data["@type"] === "CollectionPage");
      return page.mainEntity.itemListElement.map(
        (item: { url: string }) => new URL(item.url).pathname,
      );
    });
  expect(listed.length).toBeGreaterThan(0);
  expect(itemList).toEqual(listed);
});

test("a case page shows each outcome hub chip once", async ({ page }) => {
  await page.goto("/cases/adams-v-metiva/");
  const chips = await page
    .locator("a.tag-chip--outcome")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(chips).toContain("/cases/topic/qualified-immunity-denied/");
  expect(new Set(chips).size).toBe(chips.length);
});

test("a case with no opinion URL shows no source line", async ({ page }) => {
  await page.goto("/cases/barnes-v-felix/");
  const header = page.locator("article > div").first();
  await expect(header).toContainText("Barnes v. Felix");
  await expect(header.getByText("Read the opinion")).toHaveCount(0);
  await expect(header.getByText("Read the docket entry")).toHaveCount(0);
  await expect(
    header.getByText("We have not found a public copy of this ruling."),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Decision", exact: true }),
  ).toBeVisible();
});

const TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

for (const path of [
  "/cases/?outcome=qi-denied&level=district",
  "/cases/kostic-v-texas-am/",
  "/cases/topic/plaintiff-won/",
]) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(await failures(page, results)).toEqual([]);
  });
}
