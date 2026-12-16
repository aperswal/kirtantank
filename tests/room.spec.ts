import { expect, test, type Page } from "@playwright/test";

async function ready(page: Page) {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Kirtan Tank, return to room overview" }),
  ).toBeVisible({ timeout: 35_000 });
  await expect(page.locator("canvas")).toBeVisible({ timeout: 35_000 });
  await expect(page.locator(".room-loading")).toHaveCount(0, {
    timeout: 35_000,
  });
}
async function openIndex(page: Page) {
  if (!(await page.locator(".room-index").isVisible())) {
    await page.getByRole("button", { name: "Sections", exact: true }).click();
  }
}

test("loads the room without uncaught errors and exposes all six sections", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await ready(page);
  await expect(
    page.getByRole("button", { name: "Kirtan Tank, return to room overview" }),
  ).toBeVisible();
  await expect(page.locator(".room-intro")).toHaveCount(0);
  await expect(page.locator(".room-index")).toBeHidden();
  await openIndex(page);
  await expect(page.locator(".room-index-item")).toHaveCount(6);
  await expect(page.locator(".room-index-item").first()).toBeVisible();
  await expect(page.locator(".room-ui-fallback")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("every portfolio card opens, gets focus, and closes with Escape", async ({
  page,
}) => {
  await ready(page);
  const sections = [
    ["DSP", "DSP"],
    ["Engineering", "Engineering"],
    ["Cooking", "Cooking"],
    ["Notes", "Notes"],
    ["Bunny", "Bunny"],
    ["Contact", "Contact"],
  ];
  for (const [label, heading] of sections) {
    await openIndex(page);
    await page.locator(".room-index-item").filter({ hasText: label }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeFocused();
    await expect(dialog.getByRole("heading", { level: 2 })).toHaveText(
      heading!,
    );
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  }
  await expect(
    page.getByRole("button", { name: "Sections", exact: true }),
  ).toBeFocused();
});

test("DSP sampler distinguishes under-sampling and the exact sampling limit", async ({
  page,
}) => {
  await ready(page);
  await openIndex(page);
  await page.locator(".room-index-item").filter({ hasText: "DSP" }).click();
  await expect(page.locator(".signal-note")).toContainText(
    "Keep the sample rate above twice",
  );
  await page.getByRole("slider", { name: "Signal frequency" }).fill("12");
  await expect(page.locator(".signal-note")).toContainText("At exactly twice");
  await page.getByRole("slider", { name: "Sample rate" }).fill("6");
  await expect(page.locator(".signal-note")).toContainText("This is aliasing");
  await page.getByRole("slider", { name: "Sample rate" }).fill("60");
  await expect(page.locator(".signal-note")).toContainText(
    "Keep the sample rate above twice",
  );
  await expect(
    page.getByRole("img", { name: /Sine wave at 12 hertz, sampled 60/ }),
  ).toBeVisible();
});

test("kitchen controls and ingredients persist when the card reopens", async ({
  page,
}) => {
  await ready(page);
  await openIndex(page);
  await page.locator(".room-index-item").filter({ hasText: "Cooking" }).click();
  const stove = page.getByRole("button", { name: "Stove", exact: true });
  const tap = page.getByRole("button", { name: "Tap", exact: true });
  await expect(stove).toHaveAttribute("aria-pressed", "true");
  await expect(tap).toHaveAttribute("aria-pressed", "false");
  await stove.click();
  await tap.click();
  await page.getByRole("button", { name: "Warm", exact: true }).click();
  await expect(page.locator(".ingredient-list")).toContainText("brown butter");
  await page.keyboard.press("Escape");
  await openIndex(page);
  await page.locator(".room-index-item").filter({ hasText: "Cooking" }).click();
  await expect(stove).toHaveAttribute("aria-pressed", "false");
  await expect(tap).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("button", { name: "Warm", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("walking, orbit guidance, reset, lighting, and quality share one mode", async ({
  page,
}, testInfo) => {
  await ready(page);
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Walk", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Look around", exact: true }),
  ).toHaveCount(0);
  if (testInfo.project.name === "phone") {
    await expect(
      page.getByRole("button", { name: "Move forward" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Jump", exact: true }),
    ).toBeVisible();
  } else {
    await expect(page.locator(".room-dpad")).toBeHidden();
  }
  await page.getByRole("button", { name: "How to explore" }).click();
  await expect(page.locator(".room-help")).toContainText("Shift to run");
  await expect(page.locator(".room-help")).toContainText("Space to jump");
  await page.keyboard.press("Escape");
  await page.keyboard.down("ArrowUp");
  await page.waitForTimeout(200);
  await page.keyboard.up("ArrowUp");
  await page.getByRole("button", { name: "Reset room view" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await page.getByRole("button", { name: "Room settings" }).click();
  const light = page.locator(".room-setting-row").filter({ hasText: /^Light/ });
  await light.click();
  await expect(light).toContainText("Day");
  const quality = page.getByRole("button", { name: /Graphics/ });
  const before = await quality.innerText();
  await quality.click();
  await expect(quality).not.toHaveText(before);
  await page.keyboard.press("Escape");
  await expect(page.locator(".room-settings")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Room settings" }),
  ).toBeFocused();
});

test("deep links and browser navigation keep cards in sync", async ({
  page,
}) => {
  await page.goto("/#kitchen");
  await expect(page.locator(".room-loading")).toHaveCount(0, {
    timeout: 35_000,
  });
  await expect(page.getByRole("dialog")).toContainText("Cooking");
  await page.getByRole("button", { name: "Next room section" }).click();
  await expect(page).toHaveURL(/#books$/);
  await page.goBack();
  await expect(page.getByRole("dialog")).toContainText("Cooking");
  await page.getByRole("button", { name: "Close detail card" }).click();
  await expect(page).not.toHaveURL(/#/);
});

test("clipboard failure gives the visitor a useful fallback", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("Clipboard denied")) },
    });
  });
  await page.goto("/#contact");
  await expect(page.locator(".room-loading")).toHaveCount(0, {
    timeout: 35_000,
  });
  await page.getByRole("button", { name: "Copy room link" }).click();
  await expect(page.getByRole("status")).toContainText("Copy the address");
});

test("small portrait viewports keep controls and cards within the screen", async ({
  page,
}) => {
  for (const size of [
    { width: 390, height: 844 },
    { width: 320, height: 568 },
  ]) {
    await page.setViewportSize(size);
    await ready(page);
    await openIndex(page);
    await page.locator(".room-index-item").filter({ hasText: "DSP" }).click();
    await expect(
      page.getByRole("button", { name: "Close detail card" }),
    ).toBeInViewport();
    await expect(
      page.getByRole("button", { name: "Reset room view" }),
    ).toBeInViewport();
    const card = await page.getByRole("dialog").boundingBox();
    const controls = await page.locator(".room-controls").boundingBox();
    expect(card).not.toBeNull();
    expect(controls).not.toBeNull();
    expect(card!.x).toBeGreaterThanOrEqual(0);
    expect(card!.x + card!.width).toBeLessThanOrEqual(size.width);
    expect(card!.y + card!.height).toBeLessThanOrEqual(controls!.y);
    expect(controls!.x).toBeGreaterThanOrEqual(0);
    expect(controls!.x + controls!.width).toBeLessThanOrEqual(size.width + 1);
    for (const control of await page
      .locator(".room-controls button:visible, .room-controls select:visible")
      .all()) {
      const box = await control.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(size.width + 1);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  }
});

test("WebGL failure keeps the accessible portfolio usable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      ...args: Parameters<typeof original>
    ) {
      if (String(args[0]).includes("webgl")) return null;
      return original.apply(this, args);
    } as typeof original;
  });
  await page.goto("/");
  await expect(page.locator(".room-loading")).toHaveCount(0, {
    timeout: 35_000,
  });
  await expect(page.locator(".room-fallback-message")).toBeVisible();
  await openIndex(page);
  await page
    .locator(".room-index-item")
    .filter({ hasText: "Engineering" })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Engineering");
});

test("captures the finished room for sharing", async ({ page }, testInfo) => {
  const desktop = testInfo.project.name === "desktop";
  await page.setViewportSize(
    desktop ? { width: 1440, height: 900 } : { width: 390, height: 844 },
  );
  await ready(page);
  await expect(page.locator(".room-index")).toBeHidden();
  await page.waitForTimeout(1500);
  await page.screenshot({
    path: desktop
      ? "test-results/room-desktop.png"
      : "test-results/room-mobile.png",
  });
});

test("the character walks to bed, sleeps, and wakes up", async ({ page }) => {
  await ready(page);
  const sleep = page.locator(".hotspot").filter({ hasText: "Sleep" });
  await expect(sleep).toBeVisible();
  await sleep.click();
  const wake = page.locator(".activity-prompt").filter({ hasText: "Wake up" });
  await expect(wake).toBeVisible({ timeout: 15_000 });
  await wake.click();
  await expect(wake).toHaveCount(0);
});

test("the television switches off and back on", async ({ page }) => {
  await ready(page);
  await page.getByRole("button", { name: "Turn TV off", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Turn TV on", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Turn TV on", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Turn TV off", exact: true }),
  ).toBeVisible();
});
