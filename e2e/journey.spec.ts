import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const answers: Record<string, [string, string, number, string]> = {
  Hydrogen: ["Water", "H", 1, "Nonmetal"],
  Carbon: ["Pencil", "C", 6, "Nonmetal"],
  Nitrogen: ["Air", "N", 7, "Nonmetal"],
  Oxygen: ["Lungs", "O", 8, "Nonmetal"],
  Calcium: ["Bones", "Ca", 20, "Alkaline earth metal"],
};
const exact = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
async function accessible(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => [v.id, v.nodes.map((node) => node.target)]),
  ).toEqual([]);
}
async function signIn(page: Page, email: string) {
  const popupPromise = page.waitForEvent("popup");
  await exact(page, "Sign in with Google").click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  await popup.getByText("Add new account").click();
  await popup.locator("input").first().fill(email);
  await popup.getByText("Sign in with Google.com", { exact: true }).click();
}
async function answer(page: Page, width: number) {
  const prompt = await page.getByRole("heading", { level: 1 }).innerText();
  if (prompt.startsWith("Sort")) {
    for (const tile of await page
      .locator("button[aria-pressed][aria-label]")
      .all()) {
      const label = (await tile.getAttribute("aria-label"))!;
      await tile.click();
      await exact(
        page,
        label.endsWith("Calcium") ? "Alkaline earth metal" : "Nonmetal",
      ).click();
    }
    await exact(page, "Check").click();
    return;
  }
  const name = Object.keys(answers).find((name) => prompt.includes(name));
  if (!name) throw Error(`Unexpected prompt ${prompt}`);
  const [picture, symbol, z, family] = answers[name];
  if (prompt.startsWith("Where")) await exact(page, picture).click();
  else if (prompt.startsWith("Meet")) await exact(page, "Next").click();
  else if (prompt.startsWith("Build")) {
    await exact(page, symbol[0]).click();
    await exact(page, "Big slot").click();
    if (symbol[1]) {
      await exact(page, symbol[1]).click();
      await exact(page, "Small slot").click();
    }
    await exact(page, "Check").click();
  } else if (prompt.startsWith("Take"))
    await exact(page, width >= 900 ? String(z) : family).click();
  else if (prompt.startsWith("Which symbol")) await exact(page, symbol).click();
  else if (prompt.startsWith("Which family")) await exact(page, family).click();
  else throw Error(`Unexpected prompt ${prompt}`);
}
for (const width of [1280, 390])
  test(`family learning and parent review at ${width}px`, async ({
    page,
    request,
    baseURL,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const email = `review-${width}-${Date.now()}@example.test`;
    const response = await request.patch(
      "http://127.0.0.1:8080/v1/projects/demo-town/databases/(default)/documents/config/access",
      {
        headers: { Authorization: "Bearer owner" },
        data: {
          fields: {
            ownerEmails: { arrayValue: { values: [{ stringValue: email }] } },
          },
        },
      },
    );
    expect(response.ok()).toBe(true);
    const origins = new Set<string>();
    // The Auth emulator owns its popup and its vendor assets.
    page.on("request", (request) => origins.add(new URL(request.url()).origin));
    await page.clock.setFixedTime(new Date("2027-04-01T00:30:00+05:30"));
    await page.goto("/");
    await accessible(page);
    await signIn(page, email);
    await page.getByLabel("Name 1").fill("Asha");
    await page.getByLabel("Name 2").fill("Ravi");
    await page.getByLabel("PIN", { exact: true }).fill("3141");
    await page.getByLabel("Repeat PIN", { exact: true }).fill("3141");
    await accessible(page);
    await exact(page, "Create family").click();
    await exact(page, "Asha").waitFor();
    await accessible(page);
    await exact(page, "Asha").click();
    await expect(
      page.getByRole("link", { name: "Start Pack 1" }),
    ).toBeVisible();
    await accessible(page);
    await page
      .getByRole("link", { name: "Periodic table", exact: true })
      .first()
      .click();
    await accessible(page);
    await page.locator('[data-z="1"]').click();
    await accessible(page);
    await exact(page, "Close").click();
    await page.getByRole("link", { name: "Element Town" }).click();
    await page.getByRole("link", { name: "Start Pack 1" }).click();
    await exact(page, "Tap the spoon.").click();
    await exact(page, "Round atom 1").click();
    for (const label of [
      "Round atom 1",
      "Round atom 4",
      "Striped atom 2",
      "Striped atom 3",
      "Li",
      "C",
      "Next",
    ])
      await exact(page, label).click();
    await accessible(page);
    await answer(page, width);
    await exact(page, "Asha").click();
    await exact(page, "Ravi").click();
    await expect(
      page.getByRole("link", { name: "Start Pack 1" }),
    ).toBeVisible();
    await exact(page, "Ravi").click();
    await exact(page, "Asha").click();
    await page.getByRole("link", { name: "Continue Pack 1" }).click();
    await expect(
      page.getByRole("heading", { name: "Meet Hydrogen" }),
    ).toBeVisible();
    for (let i = 0; i < 19; i++) await answer(page, width);
    await page.waitForURL("**/test/1");
    await accessible(page);
    for (let i = 0; i < 6; i++) await answer(page, width);
    await expect(page.getByRole("heading", { name: "Got it!" })).toBeVisible();
    await page.getByRole("link", { name: /Back to town/ }).click();
    await page.clock.setFixedTime(new Date("2027-04-02T00:30:00+05:30"));
    // Re-enter the home screen so it reads the new day immediately.
    await exact(page, "Asha").click();
    await exact(page, "Asha").click();
    await page.getByRole("link", { name: /Daily review/ }).click();
    await accessible(page);
    for (let i = 0; i < 10; i++) await answer(page, width);
    await expect(
      page.getByRole("heading", { name: "Review complete!" }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Back to town/ }).click();
    async function openStates() {
      await page.getByRole("link", { name: /States of Matter/i }).click();
    }
    await openStates();
    await exact(page, "Enter the lab →").click();
    await exact(page, "Try the particle challenge →").click();
    await exact(page, "Particles in rows").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await exact(page, "Asha").click();
    await openStates();
    await exact(page, "Resume the particle challenge").click();
    await expect(
      page.getByRole("heading", { name: /shows liquid water/ }),
    ).toBeVisible();
    await exact(page, "Particles close together").click();
    await exact(page, "Particles spread apart").click();
    await expect(
      page.getByRole("heading", { name: "Draw what you noticed" }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Back to Element Town/ }).click();
    await page.getByRole("link", { name: "Inside the atom" }).click();
    await exact(page, "Add one to protons").click();
    await exact(page, "Add one to electrons").click();
    await exact(page, "Check my atom").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Back to Element Town/ }).click();
    await page
      .getByRole("link", { name: "Elements, compounds, mixtures" })
      .click();
    await exact(page, "Try the sorting challenge →").click();
    await exact(page, "Element").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Back to Element Town/ }).click();
    const openBonds = () =>
      page.getByRole("link", { name: "Bonds and formulas" }).click();
    await openBonds();
    await exact(page, "HO₂").click();
    await expect(
      page.getByText(/Try again. Look at which symbol/),
    ).toBeVisible();
    await accessible(page);
    await exact(page, "H₂O").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await exact(page, "Asha").click();
    await openBonds();
    await expect(
      page.getByRole("heading", { name: "Carbon dioxide" }),
    ).toBeVisible();
    await exact(page, "CO₂").click();
    await exact(page, "Next formula →").click();
    await exact(page, "N₂").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await exact(page, "Finish challenge").click();
    await expect(
      page.getByRole("heading", { name: "All three formulas matched!" }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Back to Element Town/ }).click();
    const openReactions = () =>
      page.getByRole("link", { name: "Reactions", exact: true }).click();
    const coefficient = (formula: string, count: string) =>
      page
        .getByRole("combobox", {
          name: `Coefficient for ${formula}`,
          exact: true,
        })
        .selectOption(count);
    await openReactions();
    await accessible(page);
    await exact(page, "Check the equation").click();
    await expect(page.getByText(/Check Oxygen/)).toBeVisible();
    await coefficient("H₂", "6");
    await coefficient("O₂", "3");
    await coefficient("H₂O", "6");
    await exact(page, "Check the equation").click();
    await expect(page.getByText(/Divide each coefficient by 3/)).toBeVisible();
    await coefficient("H₂", "2");
    await coefficient("O₂", "1");
    await coefficient("H₂O", "2");
    await exact(page, "Check the equation").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await exact(page, "Asha").click();
    await openReactions();
    await expect(
      page.getByRole("heading", { name: "Ammonia forms" }),
    ).toBeVisible();
    await coefficient("H₂", "3");
    await coefficient("NH₃", "2");
    await exact(page, "Check the equation").click();
    await exact(page, "Next reaction →").click();
    await coefficient("H₂O₂", "2");
    await coefficient("H₂O", "2");
    await exact(page, "Check the equation").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await exact(page, "Finish challenge").click();
    await expect(
      page.getByRole("heading", { name: "All three reactions balanced!" }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Back to Element Town/ }).click();
    const openAcids = () =>
      page.getByRole("link", { name: "Acids and bases" }).click();
    await openAcids();
    await expect(exact(page, "Acidic")).toBeDisabled();
    await exact(page, "Measure pH").click();
    await expect(page.getByText("Indicator reading: pH 3")).toBeVisible();
    await exact(page, "Basic").click();
    await expect(page.getByText(/Read the evidence again/)).toBeVisible();
    await accessible(page);
    await exact(page, "Acidic").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await exact(page, "Asha").click();
    await openAcids();
    await expect(page.getByRole("heading", { name: "Sample B" })).toBeVisible();
    await exact(page, "Measure pH").click();
    await exact(page, "Neutral").click();
    await exact(page, "Next sample →").click();
    await exact(page, "Measure pH").click();
    await exact(page, "Basic").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await exact(page, "Finish challenge").click();
    await expect(
      page.getByRole("heading", { name: "All three samples classified!" }),
    ).toBeVisible();
    await page.getByRole("link", { name: /Back to Element Town/ }).click();
    const openDetective = () =>
      page.getByRole("link", { name: "Chemistry detective" }).click();
    await openDetective();
    await exact(page, "Oxygen").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await exact(page, "Asha").click();
    await openDetective();
    await expect(
      page.getByRole("heading", { name: "The mixed-up gas sample" }),
    ).toBeVisible();
    for (const answer of ["Mixture", "1", "Basic"]) {
      await exact(page, answer).click();
      await exact(
        page,
        answer === "Basic" ? "Finish challenge" : "Next case →",
      ).click();
    }
    await expect(
      page.getByRole("heading", { name: "All four cases solved!" }),
    ).toBeVisible();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await exact(page, "Asha").click();
    await exact(page, "Ravi").click();
    await openStates();
    await exact(page, "Enter the lab →").click();
    await expect(
      page.getByText("Progress saved", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await page.getByRole("link", { name: "Parents", exact: true }).click();
    await accessible(page);
    await page.getByLabel("Family PIN").fill("3141");
    await exact(page, "Unlock").click();
    const first = page
      .locator("article")
      .filter({ has: page.getByRole("heading", { name: "Asha" }) });
    const second = page
      .locator("article")
      .filter({ has: page.getByRole("heading", { name: "Ravi" }) });
    await expect(
      first.getByText("Particle challenge · 3/3 answered · Complete"),
    ).toBeVisible();
    await expect(
      second.getByText("Lab started", { exact: true }),
    ).toBeVisible();
    const reactions = (panel: typeof first) =>
      panel
        .locator("dl > div")
        .filter({ has: page.getByText("Reactions", { exact: true }) });
    await expect(reactions(first)).toContainText("3/3 complete");
    await expect(reactions(second)).toContainText("0/3 complete");
    for (const [title, total] of [
      ["Acids and bases", 3],
      ["Chemistry detective", 4],
    ] as const) {
      await expect(
        first.locator("dl > div").filter({ hasText: title }),
      ).toContainText(`${total}/${total} complete`);
      await expect(
        second.locator("dl > div").filter({ hasText: title }),
      ).toContainText(`0/${total} complete`);
    }
    const bonds = (panel: typeof first) =>
      panel.locator("dl > div").filter({ hasText: "Bonds and formulas" });
    await expect(bonds(first)).toContainText("3/3 complete");
    await expect(bonds(second)).toContainText("0/3 complete");
    await expect(
      first.locator("dl > div").filter({ hasText: "Inside the atom" }),
    ).toContainText("1/3 complete");
    await expect(
      first
        .locator("dl > div")
        .filter({ hasText: "Elements, compounds, mixtures" }),
    ).toContainText("1/6 complete");
    await expect(second.getByText(/Particle challenge/)).toHaveCount(0);
    await expect(first.getByText("Mission · In You")).toBeVisible();
    await expect(first.getByText("Pack test · In You")).toBeVisible();
    await expect(
      first.getByText("Daily review", { exact: true }),
    ).toBeVisible();
    await expect(first.getByText("5 / 30")).toBeVisible();
    await expect(first.getByText(/2 days · /)).toBeVisible();
    await expect(second.getByText("Not started yet")).toBeVisible();
    await accessible(page);
    await page.getByText("Add a child", { exact: true }).click();
    await page
      .getByRole("textbox", { name: "Child’s name", exact: true })
      .fill("Mira");
    await exact(page, "Save child").click();
    await expect(page.getByRole("heading", { name: "Mira" })).toBeVisible();
    await page.getByRole("link", { name: /Who is playing/ }).click();
    await expect(exact(page, "Mira")).toBeVisible();
    await page.getByRole("link", { name: "Parents", exact: true }).click();
    await expect(page.getByLabel("Family PIN")).toBeVisible();
    await page.evaluate(() => {
      const pack = {
        startedOn: "2027-01-01",
        learned: true,
        bestScore: 6,
        tries: 1,
        testPassedOn: "2027-01-09",
      };
      localStorage.setItem(
        "town.preview.v1.1",
        JSON.stringify({
          cards: [],
          packs: Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [n, pack])),
        }),
      );
    });
    await page.goto("/?preview#/who");
    await exact(page, "Asha").click();
    await page
      .getByRole("link", { name: "Take the test", exact: true })
      .click();
    await expect(
      page.getByText("Big Town Test", { exact: true }),
    ).toBeVisible();
    await accessible(page);
    expect(
      [...origins].filter(
        (origin) =>
          ![
            baseURL,
            "http://127.0.0.1:8080",
            "http://127.0.0.1:9099",
            "https://apis.google.com",
          ].includes(origin),
      ),
    ).toEqual([]);
  });
test("production scripts contain no child names or local preview fixture", () => {
  const roots = [
    "dist/index.html",
    ...readdirSync("dist/assets")
      .filter((file) => file.endsWith(".js"))
      .map((file) => join("dist/assets", file)),
  ];
  for (const file of roots)
    expect(readFileSync(file, "utf8")).not.toMatch(
      /\b(?:Asha|Ravi|Rehaan|Jahaan|Mira)\b|demo-town|127\.0\.0\.1:9099/i,
    );
});
