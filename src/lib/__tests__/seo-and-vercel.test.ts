import { describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import {
  CONTACT_EMAIL,
  GITHUB_REPO_URL,
  SITE_NAME,
  SITE_URL,
  buildLandingJsonLd,
} from "@/lib/site-config";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";

describe("SEO & Non-Commercial Metadata Configuration", () => {
  it("uses canonical faithful.rondev.io.vn domain by default", () => {
    expect(SITE_URL).toBe("https://faithful.rondev.io.vn");
    expect(SITE_NAME).toBe("Faithful — Trung Tín");
  });

  it("emits non-commercial Schema.org JSON-LD without exposing personal phone numbers", () => {
    const graph = buildLandingJsonLd();
    const serialized = JSON.stringify(graph);

    expect(graph["@context"]).toBe("https://schema.org");
    expect(graph["@graph"]).toHaveLength(3);

    const org = graph["@graph"][0];
    const software = graph["@graph"][2];

    expect(org["@type"]).toBe("Organization");
    expect(org.email).toBe(CONTACT_EMAIL);
    expect(org.sameAs).toContain(GITHUB_REPO_URL);
    expect(org.publishingPrinciples).toBe(`${SITE_URL}/policies`);

    expect(software["@type"]).toBe("SoftwareApplication");
    expect(software.isAccessibleForFree).toBe(true);
    expect(software.offers?.price).toBe("0");
    expect(software.offers?.priceCurrency).toBe("VND");

    expect(serialized).not.toContain("0348877258");
    expect(serialized).not.toContain("034 88 77 258");
    expect(serialized).not.toContain("roncodes.site");
  });

  it("generates a clean public sitemap including policy routes and excluding auth/donate pages", () => {
    const entries = sitemap();
    const urls = entries.map((item) => item.url);

    expect(urls).toContain(`${SITE_URL}`);
    expect(urls).toContain(`${SITE_URL}/install`);
    expect(urls).toContain(`${SITE_URL}/policies`);
    expect(urls).toContain(`${SITE_URL}/privacy`);
    expect(urls).toContain(`${SITE_URL}/terms`);

    expect(urls).not.toContain(`${SITE_URL}/donate`);
    expect(urls).not.toContain(`${SITE_URL}/login`);
    expect(urls).not.toContain(`${SITE_URL}/register`);
    expect(urls).not.toContain(`${SITE_URL}/profile`);
    expect(urls.every((u) => u.startsWith(SITE_URL))).toBe(true);
  });

  it("configures robots.txt with canonical sitemap and disallows /donate & auth routes", () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    const disallow = Array.isArray(rules.disallow)
      ? rules.disallow
      : [rules.disallow];

    expect(config.host).toBe(SITE_URL);
    expect(config.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(disallow).toEqual(
      expect.arrayContaining([
        "/api/",
        "/admin/",
        "/profile/",
        "/login",
        "/register",
        "/donate",
        "/m/",
      ])
    );
  });
});

describe("Vercel Ignored Build Step (scripts/vercel-ignore-build.sh)", () => {
  const scriptPath = resolve(process.cwd(), "scripts/vercel-ignore-build.sh");

  function runGit(cwd: string, args: string[]): string {
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: "Test",
        GIT_AUTHOR_EMAIL: "test@example.com",
        GIT_COMMITTER_NAME: "Test",
        GIT_COMMITTER_EMAIL: "test@example.com",
      },
    }).trim();
  }

  function commitFile(cwd: string, relPath: string, content: string, msg: string): string {
    const full = join(cwd, relPath);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
    runGit(cwd, ["add", "-A"]);
    runGit(cwd, ["commit", "-m", msg]);
    return runGit(cwd, ["rev-parse", "HEAD"]);
  }

  function runIgnoreScript(cwd: string, previousSha?: string) {
    const env = { ...process.env };
    if (previousSha === undefined) {
      delete env.VERCEL_GIT_PREVIOUS_SHA;
    } else {
      env.VERCEL_GIT_PREVIOUS_SHA = previousSha;
    }
    return spawnSync("sh", [scriptPath], { cwd, env, encoding: "utf8" });
  }

  it("skips build (exit 0) for native-only/iOS-CI/test-only updates and builds (exit 1) for web or Expo Web app changes", () => {
    const rootTmp = mkdtempSync(join(tmpdir(), "faithful-vercel-ignore-"));
    const repoDir = join(rootTmp, "repo");
    const shallowDir = join(rootTmp, "shallow");

    try {
      mkdirSync(repoDir);
      runGit(repoDir, ["init"]);

      // Initial commit
      const baseSha = commitFile(repoDir, "src/app/page.tsx", "v1", "init web");

      // Case 1: Empty VERCEL_GIT_PREVIOUS_SHA -> build (exit 1)
      expect(runIgnoreScript(repoDir, "").status).toBe(1);

      // Case 2: Redeploy same SHA -> build (exit 1)
      expect(runIgnoreScript(repoDir, baseSha).status).toBe(1);

      // Case 3: iOS CI workflow or mobile unit test only -> skip (exit 0)
      const ciOnlySha = commitFile(
        repoDir,
        ".github/workflows/ios-unsigned-ipa.yml",
        "name: ci",
        "ios ci only"
      );
      expect(runIgnoreScript(repoDir, baseSha).status).toBe(0);

      // Case 4: Shared mobile/src app change (updates /m Expo Web) -> build (exit 1)
      const mobileAppSha = commitFile(
        repoDir,
        "mobile/src/app/(tabs)/index.tsx",
        "expo web update",
        "mobile src change"
      );
      expect(runIgnoreScript(repoDir, ciOnlySha).status).toBe(1);

      // Case 5: Multi-commit push (web commit followed by mobile test-only commit) -> MUST build (exit 1)
      const webSha = commitFile(repoDir, "src/app/page.tsx", "v2", "web change");
      commitFile(
        repoDir,
        "mobile/src/__tests__/sample.test.ts",
        "test",
        "mobile test after web"
      );
      expect(runIgnoreScript(repoDir, mobileAppSha).status).toBe(1);

      // Case 6: Only native iOS/Android & test changes since webSha -> skip (exit 0)
      commitFile(repoDir, "mobile/ios/Podfile", "pod", "native ios only");
      expect(runIgnoreScript(repoDir, webSha).status).toBe(0);

      // Case 7: Shallow clone where BASE_SHA is outside depth -> fail-safe build (exit 1)
      runGit(rootTmp, ["clone", "--depth=1", `file://${repoDir}`, shallowDir]);
      expect(runIgnoreScript(shallowDir, baseSha).status).toBe(1);
    } finally {
      rmSync(rootTmp, { recursive: true, force: true });
    }
  });
});
