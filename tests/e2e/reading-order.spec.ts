/**
 * Skjermlesertest: leserekkefølgen i tilgjengelighetstreet skal følge originalen
 * (https://johanrei78.github.io/populasjonsgenetikkweb/), på bokmål og nynorsk.
 * Medvitne avvik fra originalen: målform og ©-knapp ligger helt sist i DOM.
 */
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import nb from "../../src/i18n/nb.json" with { type: "json" };
import nn from "../../src/i18n/nn.json" with { type: "json" };
import { spokenText } from "../../src/features/simulator/spoken";

type Dict = typeof nb;
const langs: Array<[string, Dict]> = [
  ["nb", nb],
  ["nn", nn as Dict],
];

/** Finner hvert navn i rekkefølge i skjermleserens tekst. Feiler med navnet som er ute av rekkefølge. */
function assertOrder(snapshot: string, names: string[]) {
  let pos = 0;
  for (const name of names) {
    const idx = snapshot.indexOf(name, pos);
    expect(
      idx,
      `«${name}» mangler eller kommer for tidlig i leserekkefølgen`,
    ).toBeGreaterThanOrEqual(0);
    pos = idx + name.length;
  }
}

/** Velger to populasjoner (gir genflyt) og venter til appen er hydrert. */
async function twoPops(page: Page, lang: string, t: Dict) {
  const one = page.getByRole("radio", { name: "1", exact: true });
  const two = page.getByRole("radio", { name: "2", exact: true });
  await page.goto(`/?lang=${lang}`);
  // Klikk før hydrering når ikke React; veksle til appen reagerer.
  await expect(async () => {
    await one.click();
    await two.click();
    await expect(page.getByRole("checkbox", { name: t.useMigration })).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
}

async function readingTree(page: Page) {
  return page.locator("body").ariaSnapshot();
}

for (const [lang, t] of langs) {
  test(`alleltekst har pauser og følger appens språk (${lang})`, async ({ page }) => {
    await page.goto(`/?lang=${lang}`);
    const start = page.getByRole("spinbutton", { name: "Startfrekvens: A 1", exact: true });
    await expect(start).toBeVisible();
    await expect(page.locator(".simulator-frame")).toHaveAttribute("lang", lang);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(start).toHaveAttribute("aria-valuetext", "0,5");
    for (const name of ["Fitness: A 1, A 1", "Fitness: A 1, A 2", "Fitness: A 2, A 2"]) {
      await expect(page.getByRole("spinbutton", { name, exact: true })).toHaveValue("1");
    }
    await expect(page.getByText(t.startFreq, { exact: true })).toBeVisible();
  });

  test(`forklaringsknappene beskrives av overskriftene (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    for (const [id, description, help] of [
      ["selection-h", t.selection, t.selectionHelp],
      ["mutation-h", t.mutation, t.mutationHelp],
      ["drift-h", t.useDrift, t.driftHelp],
      ["migration-h", t.useMigration, t.migrationHelp],
    ]) {
      const explanation = page
        .getByText(t.explain, { exact: true })
        .locator("..")
        .and(page.locator(`[aria-describedby="${id}"]`));
      await expect(explanation).toHaveAccessibleName(t.explain);
      await expect(explanation).toHaveAccessibleDescription(description);
      await explanation.focus();
      await explanation.press("Enter");
      await expect(page.getByText(help, { exact: true })).toBeVisible();
      await explanation.press("Enter");
      await expect(page.getByText(help, { exact: true })).not.toBeVisible();
    }
  });

  test(`tallfeltenes skjermleserverdi følger tallet (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    const generations = page.getByRole("spinbutton", { name: t.generations, exact: true });
    await expect(generations).toHaveAttribute("aria-valuetext", "100");
    await generations.fill("200");
    await expect(generations).toHaveAttribute("aria-valuetext", "200");
    await generations.fill("");
    await expect(generations).not.toHaveAttribute("aria-valuetext");
    await expect(generations).toHaveAttribute("aria-invalid", "true");
    await generations.fill("100");
    await page.getByRole("button", { name: t.run, exact: true }).click();
    const read = page.getByRole("spinbutton", { name: t.readHeading, exact: true });
    await expect(read).toHaveAttribute("aria-valuetext", "0");
    await read.fill("20");
    await expect(read).toHaveAttribute("aria-valuetext", "20");
  });

  test(`fullskjerm og eget vindu (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    const footer = page.getByTestId("iframe-bottom-line");
    const fullscreen = footer.getByRole("button", { name: t.openFullscreen, exact: true });
    const license = footer.getByRole("button", { name: t.licenseButton, exact: true });
    await expect(fullscreen).toBeVisible();
    const framePadding = (target: Page) =>
      target.locator(".simulator-frame").evaluate((el) => ({
        actual: getComputedStyle(el).paddingLeft,
        expected: getComputedStyle(el).getPropertyValue("--spacing-small").trim(),
      }));
    const standalonePadding = await framePadding(page);
    expect(standalonePadding.actual).toBe(standalonePadding.expected);
    await expect(fullscreen.locator("svg.lucide-maximize-2")).toBeVisible();
    const fullscreenBox = await fullscreen.boundingBox();
    const licenseBox = await license.boundingBox();
    expect(fullscreenBox!.x + fullscreenBox!.width).toBeLessThan(licenseBox!.x);
    await fullscreen.click();
    await expect(footer.getByRole("button", { name: t.exitFullscreen, exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(true);
    const fullscreenPadding = await framePadding(page);
    expect(fullscreenPadding.actual).toBe(fullscreenPadding.expected);
    await footer.getByRole("button", { name: t.exitFullscreen, exact: true }).click();
    await expect(fullscreen).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
    await expect(page.getByRole("radio", { name: "2", exact: true })).toBeChecked();

    await page.goto("/iframe-test");
    await page.setContent(`<iframe title="Evolusjonssimulator" src="/?lang=${lang}"></iframe>`);
    const frame = page.frameLocator('iframe[title="Evolusjonssimulator"]');
    await expect(frame.getByRole("button", { name: t.openWindow, exact: true })).toBeVisible();
    const embeddedPadding = await frame.locator(".simulator-frame").evaluate((el) => ({
      actual: getComputedStyle(el).paddingLeft,
      expected: getComputedStyle(el).getPropertyValue("--spacing-xxsmall").trim(),
    }));
    expect(embeddedPadding.actual).toBe(embeddedPadding.expected);
    // I iframe åpnes et nytt vindu, ikke fullskjerm: ikonet skal vise det.
    await expect(
      frame
        .getByRole("button", { name: t.openWindow, exact: true })
        .locator("svg.lucide-square-arrow-out-up-right"),
    ).toBeVisible();
    const popupPromise = page.waitForEvent("popup");
    await frame.getByRole("button", { name: t.openWindow, exact: true }).click();
    const popup = await popupPromise;
    await expect(popup).toHaveURL(new RegExp(`lang=${lang}`));
    await expect(popup.getByRole("button", { name: t.openFullscreen, exact: true })).toBeVisible();
    await expect(popup.locator("html")).toHaveAttribute("data-simulator-standalone", "");
    const popupPadding = await framePadding(popup);
    expect(popupPadding.actual).toBe(popupPadding.expected);
    await popup.close();
  });

  test(`startfrekvens holder grensene ved gjentatt inntasting (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await page.getByRole("radio", { name: "1", exact: true }).check();
    const frequency = page.getByRole("spinbutton", { name: spokenText(t.startFreq), exact: true });
    for (const value of ["2", "2", "2"]) {
      await frequency.fill(value);
      await expect(frequency).toHaveValue("1");
    }
    for (const value of ["-1", "-1"]) {
      await frequency.fill(value);
      await expect(frequency).toHaveValue("0");
    }
    await frequency.fill("0.25");
    await expect(frequency).toHaveValue("0.25");
    await frequency.fill("");
    await expect(frequency).toHaveAttribute("aria-invalid", "true");
  });

  test.describe(`leserekkefølge (${lang})`, () => {
    test("innstillinger følger originalen, språk og lisens kommer sist", async ({ page }) => {
      await twoPops(page, lang, t);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeVisible();

      const tree = await readingTree(page);
      assertOrder(tree, [
        t.title,
        t.generations,
        t.numPops,
        spokenText(t.startFreq),
        t.selection,
        t.mutation,
        spokenText(t.mu),
        spokenText(t.nu),
        t.useDrift,
        t.useMigration,
        t.run,
        t.reset,
        t.licenseButton,
      ]);
      // ©-knappen er siste interaktive element, så den ikke forstyrrer skjermleseren.
      const last = tree
        .trim()
        .split("\n")
        .filter((l) => /- (button|link)/.test(l))
        .at(-1);
      expect(last).toContain(t.licenseButton);
      // ©-knappen ligger nede til høyre i bunnlinja, på linje med den blå streken.
      const footerBox = await page.getByTestId("iframe-bottom-line").boundingBox();
      const licenseBtn = page.getByRole("button", { name: t.licenseButton });
      await expect(licenseBtn.locator("svg")).toHaveCount(1);
      const licenseBox = await licenseBtn.boundingBox();
      expect(footerBox && licenseBox).toBeTruthy();
      expect(Math.abs(licenseBox!.y - footerBox!.y)).toBeLessThan(2);
      expect(
        Math.abs(licenseBox!.x + licenseBox!.width - (footerBox!.x + footerBox!.width)),
      ).toBeLessThan(2);
    });

    test("resultater følger originalen", async ({ page }) => {
      await twoPops(page, lang, t);
      await page.getByRole("button", { name: t.run, exact: true }).click();
      await expect(
        page.getByRole("heading", { name: t.resultsHeading, exact: true }),
      ).toBeVisible();
      await expect(page.locator("#chart-text-h")).toHaveCount(0);
      // Avlesingsfeltet bruker ledeteksten til venstre som label, utan ekstra «Generasjon»-etikett.
      await expect(
        page.getByRole("spinbutton", { name: t.readHeading, exact: true }),
      ).toBeVisible();
      await expect(page.getByText("Generasjon", { exact: true })).toHaveCount(0);

      assertOrder(await readingTree(page), [
        t.resultsHeading,
        t.viewLegend,
        t.extend,
        t.readHeading,
        t.paramsHeading,
        t.licenseButton,
      ]);

      const extendButton = page.getByRole("button", { name: t.extend, exact: true });
      await expect(
        page.locator("figure").getByRole("button", { name: t.extend, exact: true }),
      ).toBeVisible();
      await extendButton.focus();
      await expect(extendButton).toBeFocused();
      await expect(extendButton).toHaveAccessibleDescription(
        t.displayedGenerations.replace("{n}", "100"),
      );
      const resultAnnouncement = page.locator('p[aria-live="polite"]').filter({
        hasText: t.simDone.replace("{n}", "100"),
      });
      await expect(resultAnnouncement).toHaveCount(1);
      await extendButton.press("Enter");
      // Beskrivinga må vere oppdatert òg når lesemodus ikkje utløyser blur/focus.
      await expect(extendButton).toHaveAccessibleDescription(
        t.displayedGenerations.replace("{n}", "200"),
      );
      await expect(resultAnnouncement).toHaveCount(0);
      await expect(
        page.locator('p[aria-live="polite"]').filter({
          hasText: t.displayedGenerations.replace("{n}", "200"),
        }),
      ).toHaveText(t.displayedGenerations.replace("{n}", "200"));
      for (const n of [300, 400, 500, 600, 700]) {
        await extendButton.press("Enter");
        await expect(extendButton).toBeFocused();
        await expect(extendButton).toHaveAccessibleDescription(
          t.displayedGenerations.replace("{n}", String(n)),
        );
        await expect(
          page.locator('p[aria-live="polite"]').filter({
            hasText: t.displayedGenerations.replace("{n}", String(n)),
          }),
        ).toHaveText(t.displayedGenerations.replace("{n}", String(n)));
      }
      await extendButton.blur();
      await extendButton.focus();
      await expect(extendButton).toHaveAccessibleDescription(
        t.displayedGenerations.replace("{n}", "700"),
      );
      await expect(
        page.locator('p[aria-live="polite"]').filter({
          hasText: t.displayedGenerations.replace("{n}", "700"),
        }),
      ).toHaveText(t.displayedGenerations.replace("{n}", "700"));
      await page.getByRole("button", { name: t.backToSettings, exact: true }).click();
      await page.getByRole("button", { name: t.run, exact: true }).click();
      await expect(resultAnnouncement).toHaveCount(1);

      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(axe.violations).toEqual([]);
      // Forsøk: parameterknappen står utanfor graframma, under utvidingsknappen.
      const paramsBox = await page.getByRole("button", { name: t.paramsHeading }).boundingBox();
      const readBox = await page
        .getByRole("button", { name: t.readButton, exact: true })
        .boundingBox();
      const licenseBox = await page.getByRole("button", { name: t.licenseButton }).boundingBox();
      const figureBox = await page.locator("figure").boundingBox();
      expect(paramsBox && readBox && licenseBox).toBeTruthy();
      expect(paramsBox!.y).toBeGreaterThan(figureBox!.y + figureBox!.height);
      expect(paramsBox!.y).toBeCloseTo(readBox!.y, 0);
      expect(paramsBox!.x + paramsBox!.width).toBeCloseTo(figureBox!.x + figureBox!.width, 0);
      expect(paramsBox!.y + paramsBox!.height).toBeLessThanOrEqual(licenseBox!.y);
      const paramsButton = page.getByRole("button", { name: t.paramsHeading, exact: true });
      const textStyle = (element: HTMLElement) => {
        const style = getComputedStyle(element);
        return { size: style.fontSize, weight: style.fontWeight, family: style.fontFamily };
      };
      expect(await paramsButton.evaluate(textStyle)).toEqual(
        await extendButton.evaluate(textStyle),
      );
      await paramsButton.click();
      const paramsDialog = page.getByRole("dialog", { name: t.paramsHeading, exact: true });
      await expect(paramsDialog).toBeVisible();
      await expect(
        paramsDialog.getByRole("heading", { name: t.paramsHeading, exact: true }),
      ).toBeFocused();
      expect(await paramsButton.boundingBox()).toEqual(paramsBox);
      await paramsDialog.press("Escape");
      await expect(paramsDialog).not.toBeVisible();
      await expect(paramsButton).toBeFocused();
    });
  });
}

for (const [lang, t] of langs) {
  test(`resultatvisning nullstilles og grafene er responsive (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await page.getByRole("radio", { name: t.viewGenotypes, exact: true }).check();
    await page.getByRole("button", { name: t.backToSettings, exact: true }).click();
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await expect(page.getByRole("radio", { name: t.viewAlleles, exact: true })).toBeChecked();

    // 100 generasjoner gir merking 0, 10, 20 … 100, ikke 0, 13, 26 …
    await expect(page.locator(".xtick text").first()).toBeVisible();
    const ticks = await page.locator(".xtick text").allTextContents();
    expect(ticks).toEqual(expect.arrayContaining(["0", "10", "20", "100"]));
    expect(ticks).not.toContain("13");

    const pop1 = page.getByText(t.population.replace("{n}", "1"), { exact: true });
    const pop2 = page.getByText(t.population.replace("{n}", "2"), { exact: true });
    const wide1 = await pop1.boundingBox();
    const wide2 = await pop2.boundingBox();
    expect(wide1 && wide2 && Math.abs(wide1.y - wide2.y) < 2).toBe(true);

    await page.setViewportSize({ width: 400, height: 900 });
    await expect(async () => {
      const narrow1 = await pop1.boundingBox();
      const narrow2 = await pop2.boundingBox();
      expect(narrow1 && narrow2 && narrow2.y > narrow1.y + narrow1.height).toBe(true);
    }).toPass();
  });
}

for (const [lang, t] of langs) {
  test(`felt med feil blir markert (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await page.getByRole("checkbox", { name: t.useMigration }).click();
    const open = page.getByRole("button", { name: t.migrationSettings });
    const plainBorder = await open.evaluate((el) => getComputedStyle(el).borderTopColor);
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await expect(open).toHaveAccessibleDescription(t.errInSettings);
    // Raud ramme rundt knappen markerer feilen. Teksten står att, så fargen er ikkje åleine (WCAG 1.4.1).
    const errorColor = await page
      .getByText(t.errInSettings, { exact: true })
      .evaluate((el) => getComputedStyle(el).color);
    // toHaveCSS ventar til fargeovergangen er ferdig.
    await expect(open).toHaveCSS("border-top-color", errorColor);
    expect(plainBorder).not.toBe(errorColor);
    // Tastatur: fokusringen på same knapp skal ha feilfargen.
    await page.getByRole("checkbox", { name: t.useMigration }).focus();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      if (await open.evaluate((el) => el === document.activeElement)) break;
    }
    const shadow = await open.evaluate((el) => getComputedStyle(el).boxShadow);
    expect(shadow).toContain(errorColor);
    await open.click();
    const dialog = page.getByRole("dialog", { name: t.migrationSettings });
    await expect(dialog).toBeVisible();
    for (const name of [spokenText(t.m12), spokenText(t.m21)]) {
      const field = page.getByRole("spinbutton", { name });
      await expect(field).toHaveAttribute("aria-invalid", "true");
      await expect(field).toHaveAccessibleDescription(t.errOneValueAboveZero);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(axe.violations).toEqual([]);
  });
}

for (const [lang, t] of langs) {
  test(`flaskehalsfeltene viser feilmeldinga si (${lang})`, async ({ page }) => {
    await page.goto(`/?lang=${lang}`);
    // Klikk før hydrering når ikke React; veksle til appen reagerer.
    const drift = page.getByRole("checkbox", { name: t.useDrift });
    const open = page.getByRole("button", { name: t.driftSettings });
    await expect(async () => {
      await drift.click();
      await expect(open).toBeVisible({ timeout: 1000 });
    }).toPass();
    // Flaskehalsfeltene ligg i modalen: slå dei på og set feil verdiar der.
    await open.click();
    const dialog = page.getByRole("dialog", { name: t.driftSettings });
    await expect(dialog).toBeVisible();
    await page.getByRole("checkbox", { name: t.useBottleneck }).click();
    // Startgenerasjon 100 av 100 gir feil på start, varighet og storleik.
    await page.getByRole("spinbutton", { name: t.bottleneckStart }).fill("100");
    await page.getByRole("spinbutton", { name: t.bottleneckSize }).fill("200");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await open.click();
    await expect(dialog).toBeVisible();
    for (const [name, msg] of [
      [t.bottleneckStart, t.err_bottleneckStart],
      [t.bottleneckDuration, t.err_bottleneckDuration],
      [t.bottleneckSize, t.err_bottleneckSize],
    ]) {
      const field = page.getByRole("spinbutton", { name });
      await expect(field).toHaveAttribute("aria-invalid", "true");
      await expect(field).toHaveAccessibleDescription(msg);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(axe.violations).toEqual([]);
  });
}

for (const [lang, t] of langs) {
  test(`feil som ikkje lenger høyrer til skjemaet, forsvinn (${lang})`, async ({ page }) => {
    await page.goto(`/?lang=${lang}`);
    const drift = page.getByRole("checkbox", { name: t.useDrift });
    const open = page.getByRole("button", { name: t.driftSettings });
    await expect(async () => {
      await drift.click();
      await expect(open).toBeVisible({ timeout: 1000 });
    }).toPass();
    // Flaskehalsfeil ved éin populasjon.
    await open.click();
    const dialog = page.getByRole("dialog", { name: t.driftSettings });
    await expect(dialog).toBeVisible();
    await page.getByRole("checkbox", { name: t.useBottleneck }).click();
    await page.getByRole("spinbutton", { name: t.bottleneckStart }).fill("100");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: t.run, exact: true }).click();
    // Attributtsjekkar finn også den skjulte boksar (getByRole filtreter vekk usynlege).
    const alert = page.locator('[role="alert"]');
    await expect(alert).toContainText(t.err_bottleneckStart);
    // To populasjonar: flaskehals er ikkje lenger ein del av skjemaet.
    await page.getByRole("radio", { name: "2", exact: true }).click();
    await expect(alert).not.toContainText(t.err_bottleneckStart);
    await expect(open).not.toHaveAccessibleDescription(t.errInSettings);
    // Genflytfeil ved to populasjonar, og bort att ved éin.
    await page.getByRole("checkbox", { name: t.useMigration }).click();
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await expect(alert).toContainText(t.err_migrationZero);
    await page.getByRole("radio", { name: "1", exact: true }).click();
    await expect(alert).not.toContainText(t.err_migrationZero);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(axe.violations).toEqual([]);
  });
}

for (const [lang, t] of langs) {
  test(`startfrekvensfeltet har ikkje duplikattekst (${lang})`, async ({ page }) => {
    const settings = page.locator('section[aria-labelledby="settings-h"]');
    await page.goto(`/?lang=${lang}`);
    // Én populasjon: feltet får overskrifta som ledetekst, og den dupliserte teksten burt.
    await expect(
      settings.getByRole("spinbutton", { name: spokenText(t.startFreq), exact: true }),
    ).toBeVisible();
    await expect(settings.getByText("Allelfrekvens A₁")).toHaveCount(0);

    // To populasjonar: overskrifta står att, og kvart felt heiter sin populasjon.
    await twoPops(page, lang, t);
    for (const n of ["1", "2"]) {
      await expect(
        settings.getByRole("spinbutton", { name: t.population.replace("{n}", n) }),
      ).toBeVisible();
    }
    await expect(settings.getByText("Allelfrekvens A₁")).toHaveCount(0);
  });
}

for (const [lang, t] of langs) {
  test(`tabellen har egen side (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await page.getByRole("button", { name: t.tableToggle }).click();
    await expect(page.getByRole("heading", { name: t.tableCaption })).toBeVisible();
    const heading = page.getByRole("heading", {
      level: 2,
      name: `${t.tableCaption} (${t.tableAll})`,
      exact: true,
    });
    await expect(heading).toBeFocused();
    await expect(page.getByRole("region", { name: t.tableCaption })).toHaveCount(0);
    await expect(
      page.getByRole("region", { name: spokenText(t.chartAlleles), exact: true }),
    ).toHaveAttribute("tabindex", "0");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: t.showExcerptRows, exact: true })).toBeFocused();
    // Uutilsynet: synleg caption gir tabellen namn, og th med scope koplar cellene til overskriftene.
    const table = page.getByRole("table", { name: spokenText(t.chartAlleles) });
    await expect(table).toBeVisible();
    await expect(table.locator("caption")).toBeVisible();
    await expect(table.locator('thead th[scope="col"]').first()).toHaveText(t.axisGeneration);
    await expect(table.locator('tbody th[scope="row"]').first()).toHaveText("0");
    expect(await table.locator("th:empty").count()).toBe(0);
    // Ved inngang vises alle generasjoner, inkludert generasjon 0.
    await expect(table.locator("tbody tr")).toHaveCount(101);
    await expect(table.locator('tbody th[scope="row"]').last()).toHaveText("100");
    const showExcerpt = page.getByRole("button", { name: t.showExcerptRows, exact: true });
    const back = page.getByRole("button", { name: t.backToResults });
    await expect(async () => {
      const settingsWidth = await page
        .getByRole("button", { name: t.backToSettings, exact: true })
        .evaluate((button) => button.getBoundingClientRect().width);
      const resultsWidth = await back.evaluate((button) => button.getBoundingClientRect().width);
      expect(resultsWidth).toBeCloseTo(settingsWidth, 1);
    }).toPass();
    const excerptBox = await showExcerpt.boundingBox();
    const backBox = await back.boundingBox();
    expect(excerptBox && backBox && excerptBox.x < backBox.x).toBe(true);
    const excerptElement = await showExcerpt.elementHandle();
    await showExcerpt.click();
    // Den aktiverte knappen skal fjernast utan å endre namn medan han har fokus.
    expect(await excerptElement?.evaluate((element) => element.isConnected)).toBe(false);
    expect(await excerptElement?.textContent()).toBe(t.showExcerptRows);
    await expect(table.locator("tbody tr")).toHaveCount(40);
    const excerptHeading = page.getByRole("heading", {
      level: 2,
      name: `${t.tableCaption} (${t.tableExcerpt})`,
      exact: true,
    });
    await expect(excerptHeading).toBeFocused();
    await expect(table.locator('tbody th[scope="row"]').first()).toHaveText("0");
    await expect(table.locator('tbody th[scope="row"]').last()).toHaveText("100");
    const allButton = page.getByRole("button", { name: t.showAllRows, exact: true });
    const allElement = await allButton.elementHandle();
    await allButton.press("Enter");
    expect(await allElement?.evaluate((element) => element.isConnected)).toBe(false);
    expect(await allElement?.textContent()).toBe(t.showAllRows);
    await expect(table.locator("tbody tr")).toHaveCount(101);
    await expect(heading).toBeFocused();
    await expect(showExcerpt).toBeVisible();
    const bottomLine = page.getByTestId("iframe-bottom-line");
    await expect(bottomLine).toBeVisible();
    const beforeScroll = await bottomLine.boundingBox();
    await table.locator("tbody tr").last().scrollIntoViewIfNeeded();
    await expect(bottomLine).toBeVisible();
    const afterScroll = await bottomLine.boundingBox();
    expect(beforeScroll && afterScroll && Math.abs(beforeScroll.y - afterScroll.y) < 1).toBe(true);
    expect(afterScroll && afterScroll.y + afterScroll.height).toBe(page.viewportSize()?.height);
    await expect(
      page.getByRole("heading", { name: `${t.tableCaption} (${t.tableAll})` }),
    ).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(axe.violations).toEqual([]);
    await page.getByRole("button", { name: t.backToResults }).click();
    await expect(page.getByRole("heading", { name: t.resultsHeading, exact: true })).toBeVisible();
    // Et tidligere valgt utdrag skal ikke følge med ved ny inngang fra grafen.
    await page.getByRole("button", { name: t.tableToggle, exact: true }).click();
    await showExcerpt.click();
    await back.click();
    await page.getByRole("button", { name: t.tableToggle, exact: true }).click();
    await expect(table.locator("tbody tr")).toHaveCount(101);
    await expect(heading).toBeFocused();
  });
}

for (const [lang, t] of langs) {
  test(`navigasjon følger simuleringen (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    const header = page.locator("header");
    const back = header.getByRole("button", { name: t.backToSettings, exact: true });
    await expect(header.getByRole("button")).toHaveCount(0);
    await page.getByLabel(t.generations, { exact: true }).fill("50");
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await expect(page.getByRole("heading", { name: t.resultsHeading, exact: true })).toBeVisible();
    await expect(back).toBeEnabled();
    await expect(header.getByRole("button")).toHaveCount(1);
    await back.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByLabel(t.generations, { exact: true })).toHaveValue("50");
    await expect(header.getByRole("button")).toHaveCount(0);
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await page.getByRole("button", { name: t.tableToggle, exact: true }).click();
    await expect(back).toBeVisible();
    await back.click();
    await expect(page.getByLabel(t.generations, { exact: true })).toHaveValue("50");
  });

  test(`språklenker skjules ved eksplisitt målform (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await expect(page.getByRole("navigation", { name: t.language, exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: t.licenseButton, exact: true })).toBeVisible();
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: nb.language, exact: true })).toBeVisible();
    await page
      .getByRole("link", { name: lang === "nn" ? "Nynorsk" : "Bokmål", exact: true })
      .click();
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.getByRole("navigation", { name: t.language, exact: true })).toHaveCount(0);
    await page.goto("/?lang=ukjent");
    await expect(page.getByRole("navigation", { name: nb.language, exact: true })).toBeVisible();
  });
}

for (const [lang, t] of langs) {
  test(`tilbakestill spør først (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    const gens = page.getByLabel(t.generations, { exact: true });
    await gens.fill("50");
    const reset = page.getByRole("button", { name: t.reset, exact: true });
    const dialog = page.getByRole("dialog", { name: t.resetConfirm });
    const headingBefore = await page
      .getByRole("heading", { name: t.settingsHeading, level: 2, exact: true })
      .elementHandle();

    // Avbryt (og Escape) lèt alt stå.
    await reset.click();
    await expect(dialog).toBeVisible();
    const dialogBefore = await dialog.elementHandle();
    await expect(dialog.getByRole("button", { name: t.resetCancel })).toBeFocused();
    await dialog.getByRole("button", { name: t.resetCancel }).click();
    await expect(dialog).toBeHidden();
    await expect(gens).toHaveValue("50");
    await expect(reset).toBeFocused();
    await reset.click();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(gens).toHaveValue("50");
    await expect(reset).toBeFocused();

    // OK set alt tilbake til standard.
    await reset.click();
    const resetElement = await reset.elementHandle();
    await reset.evaluate((button) => {
      button.addEventListener("focus", () => {
        button.dataset.resetFocusName =
          button.getAttribute("aria-label") ?? button.textContent ?? "";
      });
    });
    await dialog.getByRole("button", { name: t.resetOk }).click();
    await expect(dialog).toBeHidden();
    await expect(gens).toHaveValue("100");
    const title = page.getByRole("heading", { name: t.settingsHeading, level: 2, exact: true });
    await expect(title).toBeFocused();
    await expect(title).toHaveAccessibleName(t.settingsHeading);
    await expect(title).toHaveAccessibleDescription("");
    await expect(title).toHaveAttribute("tabindex", "-1");
    expect(await resetElement?.getAttribute("data-reset-focus-name")).toBe(t.resetStatus);
    await expect(reset).toHaveAccessibleName(t.reset);
    await expect(reset).not.toHaveAttribute("aria-label");
    expect(await headingBefore?.evaluate((element) => element.isConnected)).toBe(true);
    expect(await dialogBefore?.evaluate((element) => element.isConnected)).toBe(true);
    // Også når innstillingene allerede står på standardverdiene.
    await gens.fill("");
    await expect(gens).toHaveAttribute("aria-invalid", "true");
    await reset.click();
    await dialog.getByRole("button", { name: t.resetOk, exact: true }).press("Enter");
    await expect(title).toBeFocused();
    await expect(gens).toHaveValue("100");
    await expect(gens).not.toHaveAttribute("aria-invalid", "true");
    expect(await resetElement?.getAttribute("data-reset-focus-name")).toBe(t.resetStatus);
    await expect(reset).toHaveAccessibleName(t.reset);
  });
}

for (const [lang, t] of langs) {
  test(`grafane stable på smal skjerm (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await page.getByRole("button", { name: t.run, exact: true }).click();
    const graphs = page.locator("div.h-64.w-full");
    await expect(graphs).toHaveCount(2);

    // Under 981 px (inkludert NDLA-artikkelramma på 744 px) ligg grafane under kvarandre.
    await page.setViewportSize({ width: 980, height: 700 });
    let g1 = await graphs.nth(0).boundingBox();
    let g2 = await graphs.nth(1).boundingBox();
    expect(g2!.y).toBeGreaterThan(g1!.y + g1!.height - 2);

    // Frå 981 px (NDLA desktop-knekkpunkt) står grafane ved sida av kvarandre.
    await page.setViewportSize({ width: 981, height: 700 });
    g1 = await graphs.nth(0).boundingBox();
    g2 = await graphs.nth(1).boundingBox();
    expect(g2!.x).toBeGreaterThan(g1!.x + g1!.width - 2);
  });
}

for (const [lang, t] of langs) {
  test(`dekorativ illustrasjon bare før første kjøring (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await expect(page.getByTestId("start-illustration")).toHaveCount(1);
    await expect(page.getByTestId("start-illustration")).toHaveAttribute("alt", "");
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await expect(page.getByTestId("start-illustration")).toHaveCount(0);
    await page.getByRole("button", { name: t.backToSettings, exact: true }).click();
    await expect(page.getByTestId("start-illustration")).toHaveCount(0);
  });
}

for (const [lang, t] of langs) {
  test(`Enter leser av valgt generasjon uten å flytte fokus (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await page.getByRole("button", { name: t.run, exact: true }).click();
    const field = page.getByRole("spinbutton", { name: t.readHeading, exact: true });
    const readout = page.locator('p[aria-live="polite"]:not(.sr-only)');
    await field.fill("25");
    await field.press("Enter");
    await expect(readout).toContainText("Generasjon 25:");
    await expect(field).toBeFocused();
    await field.fill("101");
    await expect(field).toHaveValue("100");
    await field.press("Enter");
    await expect(readout).toContainText("Generasjon 100:");
    await field.fill("30");
    await field.press("Tab");
    const button = page.getByRole("button", { name: t.readButton, exact: true });
    await expect(button).toBeFocused();
    await button.press("Enter");
    await expect(readout).toContainText("Generasjon 30:");
    await field.fill("");
    await field.press("Enter");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(readout).not.toContainText("Generasjon 30:");
  });

  test(`avlesningen nullstilles når visningen byttes (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await page.getByRole("radio", { name: t.viewGenotypes, exact: true }).check();
    await page.getByRole("button", { name: t.readButton, exact: true }).click();
    const readout = page.locator('p[aria-live="polite"]:not(.sr-only)');
    await expect(readout).toContainText("A₁A₂");
    await page.getByRole("radio", { name: t.viewAlleles, exact: true }).check();
    await expect(readout).toBeEmpty();
    await page.getByRole("button", { name: t.readButton, exact: true }).click();
    await expect(readout).toContainText("A₁ (");
    await expect(readout).not.toContainText("A₁A₂");
  });
}

for (const [lang, t] of langs) {
  test(`punktum skiller verdier bare i opplesningen (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await page.getByRole("button", { name: t.run, exact: true }).click();
    await page.getByRole("radio", { name: t.viewGenotypes, exact: true }).check();
    await page.getByRole("button", { name: t.readButton, exact: true }).click();
    const readout = page.locator('p[aria-live="polite"]');
    const locale = lang === "nn" ? "nn-NO" : "nb-NO";
    // Bruk samme Intl-miljø som appen, ikke Node sin separate locale-støtte.
    const { quarter, one } = await page.evaluate(
      (locale) => ({
        quarter: (0.25).toLocaleString(locale, { minimumFractionDigits: 3 }),
        one: (1).toLocaleString(locale, { minimumFractionDigits: 2 }),
      }),
      locale,
    );
    await expect(readout.locator('[aria-hidden="true"]')).toContainText(
      `A₁A₁ (Populasjon 1) = ${quarter}, A₁A₂`,
    );
    await expect(readout.locator(".sr-only")).toContainText(
      `A 1, A 1 (Populasjon 1) = ${quarter}. A 1, A 2`,
    );
    await expect(readout.locator(".sr-only")).toHaveText(
      new RegExp(`${quarter.replace(".", "\\.")}\\.$`),
    );
    await page.getByRole("button", { name: t.paramsHeading, exact: true }).click();
    const fitness = page.locator("li").filter({ hasText: `${t.fitnessHeading}:` });
    await expect(fitness.locator('[aria-hidden="true"]')).toHaveText([
      `A₁A₁ = ${one}, A₁A₂ = ${one}, A₂A₂ = ${one}`,
      `A₁A₁ = ${one}, A₁A₂ = ${one}, A₂A₂ = ${one}`,
    ]);
    await expect(fitness.locator(".sr-only")).toHaveText([
      `A 1, A 1 = ${one}. A 1, A 2 = ${one}. A 2, A 2 = ${one}.`,
      `A 1, A 1 = ${one}. A 1, A 2 = ${one}. A 2, A 2 = ${one}.`,
    ]);
  });
}

for (const [lang, t] of langs) {
  test(`parameterdialog og lukkeknapp for opphavsrett (${lang})`, async ({ page }) => {
    await twoPops(page, lang, t);
    await page.getByRole("button", { name: t.run, exact: true }).click();
    const trigger = page.getByRole("button", { name: t.paramsHeading, exact: true });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: t.paramsHeading, exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: t.paramsHeading, exact: true })).toBeFocused();
    const done = dialog.getByRole("button", { name: t.done, exact: true });
    await page.keyboard.press("Tab");
    await expect(done).toBeFocused();
    // Native dialog sperrar resten av sida, men Tab kan gå til nettlesaren sine kontrollar.
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await done.click();
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAccessibleName(t.paramsHeading);
    // Fokus blir sett på nytt etter lukkinga, slik at skjermlesaren les namnet på knappen.
    await page.evaluate(() => {
      const w = window as unknown as { refocusCount: number };
      w.refocusCount = 0;
      document.addEventListener("focusin", () => (w.refocusCount += 1));
    });
    await trigger.click();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { refocusCount: number }).refocusCount))
      .toBeGreaterThanOrEqual(3);
    await expect(trigger).toBeFocused();

    const copyright = page.getByRole("button", { name: t.licenseButton, exact: true });
    await copyright.click();
    await expect(page.getByText(t.license, { exact: true })).toBeVisible();
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.getByRole("button", { name: t.close, exact: true }).click();
    await expect(page.getByText(t.license, { exact: true })).not.toBeVisible();
    await expect(copyright).toBeFocused();
    await expect(copyright).toHaveAttribute("aria-expanded", "false");
  });
}
