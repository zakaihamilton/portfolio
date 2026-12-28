import { expect, test } from "@playwright/test";
import { getHireContact } from "../../src/data/hire-contact";

test("hire contact uses the configured recipient and never falls back to the portfolio owner", () => {
  const originalEmail = process.env.HIRE_CONTACT_EMAIL;
  const originalBookingUrl = process.env.HIRE_BOOKING_URL;

  try {
    delete process.env.HIRE_CONTACT_EMAIL;
    delete process.env.HIRE_BOOKING_URL;
    expect(getHireContact()).toBeNull();

    process.env.HIRE_CONTACT_EMAIL = "yochanan@example.com";
    expect(getHireContact()?.href).toMatch(/^mailto:yochanan@example\.com\?/);

    process.env.HIRE_BOOKING_URL = "https://example.com/booking";
    expect(getHireContact()).toEqual({
      href: "https://example.com/booking",
      isBookingLink: true,
    });

    process.env.HIRE_BOOKING_URL = "javascript:alert(1)";
    expect(getHireContact()?.href).toMatch(/^mailto:yochanan@example\.com\?/);
  } finally {
    if (originalEmail === undefined) delete process.env.HIRE_CONTACT_EMAIL;
    else process.env.HIRE_CONTACT_EMAIL = originalEmail;
    if (originalBookingUrl === undefined) delete process.env.HIRE_BOOKING_URL;
    else process.env.HIRE_BOOKING_URL = originalBookingUrl;
  }
});

test("hire navigation and introduction action work", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Hire" })
    .click();
  await expect(page).toHaveURL(/\/hire$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Senior engineering\s*for ambitious\s*products\./,
  );
  await expect(
    page.getByRole("navigation", { name: "Studio navigation" }),
  ).toBeVisible();

  const introduction = page
    .getByRole("link", { name: "Book an Introduction" })
    .first();
  const href = await introduction.getAttribute("href");
  expect(href).toMatch(/^(#contact|https:\/\/)/);
  if (href === "#contact") {
    await introduction.click();
    await expect(page).toHaveURL(/\/hire#contact$/);
    const email = page.getByRole("link", { name: "Email Yochanan" });
    if (await email.count()) {
      await expect(email).toHaveAttribute("href", /^mailto:/);
      await expect(email).not.toHaveAttribute(
        "href",
        /zakaihamilton@gmail\.com/,
      );
    } else {
      await expect(
        page.getByText("Introduction booking is being set up."),
      ).toBeVisible();
    }
  }
});

test("mobile portfolio navigation retains Contact and Hire without overflow", async ({
  page,
}) => {
  for (const width of [320, 370, 371, 390, 460, 461, 520, 521, 620]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const navigation = page.getByRole("navigation", {
      name: "Primary navigation",
    });
    await expect(
      navigation.getByRole("link", { name: "Contact" }),
    ).toBeInViewport({ ratio: 1 });
    await expect(navigation.getByRole("link", { name: "Hire" })).toBeInViewport(
      {
        ratio: 1,
      },
    );
    await expect(
      navigation.getByRole("button", { name: /Choose color theme/ }),
    ).toBeInViewport({ ratio: 1 });
    const dimensions = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(dimensions.content).toBe(dimensions.viewport);
  }
});
