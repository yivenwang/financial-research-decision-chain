import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { storageKeys } from "../lib/research-versions.ts";

const { chromium } = await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_PACKAGE_PATH, "index.mjs")).href);
const base = new URL(process.env.BEACON_SHOWCASE_URL ?? "http://127.0.0.1:4179/financial-research-decision-chain/");
assert.ok(base.pathname.endsWith("/"), "Supply a base URL ending in a slash");
const route = path => new URL(path, base).href;
const pdfHash = "88d2ab7c603a94b7e0943ef07e219235ee59b9048e1dfa8e38bd6ebac99b6d03";

test("published portfolio serves every route under its base path and completes a local research cycle", { timeout: 180000 }, async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
    const issues = [];
    await context.route("**/*", async intercepted => {
      const request = intercepted.request();
      const url = new URL(request.url());
      if (url.origin !== base.origin || request.method() !== "GET" || url.pathname.includes("/api/")) {
        issues.push(request.method() + " " + url.origin + url.pathname);
        return intercepted.abort();
      }
      return intercepted.continue();
    });
    const page = await context.newPage();
    page.on("pageerror", e => issues.push(e.message));
    page.on("response", response => {
      if (response.status() >= 400) issues.push(response.status() + " " + response.url());
    });
    const releaseResponse = await context.request.get(route("release.json"));
    assert.equal(releaseResponse.status(), 200);
    const release = await releaseResponse.json();
    assert.equal(release.mode, "public-replay");
    if (process.env.BEACON_EXPECT_COMMIT) assert.equal(release.commit, process.env.BEACON_EXPECT_COMMIT);

    for (const path of ["", "workspace/", "changes/", "evidence/", "versions/", "help/", "questions/"]) {
      assert.equal((await page.goto(route(path))).status(), 200);
      await page.locator("h1").waitFor();
      const localPaths = await page.locator("a[href],link[rel=stylesheet],script[src]").evaluateAll(elements =>
        elements.map(el => new URL(el.href || el.src, location.href))
          .filter(url => url.origin === location.origin).map(url => url.pathname));
      assert.ok(localPaths.every(pathname => pathname.startsWith(base.pathname)), path + " has an unprefixed link");
    }
    const memo = page.locator("#memos details").first();
    await memo.locator("summary").click();
    await memo.getByRole("heading", { name: "确认稿", exact: true }).first().waitFor();
    assert.equal(await page.locator("#questions details").count(), 3);
    assert.equal(await page.locator("#memos details").count(), 3);
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.goto(route(""));
    await page.getByRole("link", { name: "体验材料审核" }).click();
    const upload = process.env.BEACON_S05_PDF;
    if (upload) {
      const buffer = await readFile(upload);
      assert.equal(createHash("sha256").update(buffer).digest("hex"), pdfHash);
      await page.getByLabel("选择财报 PDF").setInputFiles({ name: "S-05.pdf", mimeType: "application/pdf", buffer });
    } else {
      await page.getByRole("button", { name: /载入 S-05 已验证样例/ }).click();
    }
    for (const key of ["attributable_np", "adjusted_np", "non_recurring_total"]) {
      await page.getByTestId("candidate-" + key).getByRole("button", { name: "接受证据", exact: true }).click();
    }
    await page.getByRole("button", { name: "预览研究影响" }).click();
    await page.getByTestId("chain-result").waitFor();
    await page.getByLabel("证据审核人（自行填写）").fill("Portfolio browser test");
    await page.getByRole("button", { name: "保存为新版本" }).click();
    await page.getByRole("heading", { name: /V-02 已保存/ }).waitFor();
    await page.goto(route("evidence/"));
    await page.getByTestId("current-evidence").getByText("V-02", { exact: true }).waitFor();
    await page.goto(route("versions/"));
    await page.reload();
    await page.getByTestId("chain-result").waitFor();
    const downloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "导出当前快照" }).click();
    const download = await downloadEvent;
    const { version } = JSON.parse(await readFile(await download.path(), "utf8"));
    assert.equal(version.versionId, "V-02");
    assert.equal(version.source.mode, upload ? "pdf" : "sample");
    if (upload) assert.equal(version.source.sha256, pdfHash);
    await page.getByRole("button").filter({ hasText: "V-01" }).click();
    await page.getByRole("button", { name: "回滚到此版本" }).click();
    await page.getByRole("button", { name: "确认并创建回滚版本" }).click();
    const key = storageKeys().versions;
    await page.waitForFunction(k => JSON.parse(localStorage.getItem(k) ?? "[]").length === 2, key);
    const [original, restored] = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
    assert.deepEqual(original, version);
    assert.equal(restored.restoredFrom, "V-01");
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
});
