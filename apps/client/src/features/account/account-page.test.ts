import { expect, test } from "bun:test";

const page = await Bun.file(new URL("./AccountPage.tsx", import.meta.url)).text();
const css = await Bun.file(new URL("./account.css", import.meta.url)).text();

test("account presents available reader defaults using the reader's existing local key", () => {
  expect(page).toContain('localStorage.getItem("khatmine-reader-display")');
  expect(page).toContain('localStorage.setItem("khatmine-reader-display"');
  expect(page).toContain('showTranslation: readerPrefs.showTranslation !== false');
  expect(page).toContain('showLatin: readerPrefs.showLatin === true');
  expect(page).toContain('[90, 100, 115]');
});

test("account exposes only wired prayer city setting and labels unsupported controls", () => {
  expect(page).toContain('updateState({ demoCity: e.currentTarget.value })');
  expect(page).toContain("ALL_CITIES.map");
  expect(page).toContain("per-prayer alerts");
  expect(page).toContain("pengingat lokal");
});

test("account stylesheet styles segmented controls and responsive settings without shared files", () => {
  expect(page).toContain("./account.css");
  expect(css).toContain(".account-scale button[aria-pressed=\"true\"]");
  expect(css).toContain("@media (max-width: 480px)");
  expect(css).toContain("border-radius: 999px");
});

test("account support links use verified support URL and safe external-link attributes", () => {
  expect(page).toContain("https://trakteer.id/khatmine/tip");
  expect(page).toContain("rel=\"noopener noreferrer\"");
});
