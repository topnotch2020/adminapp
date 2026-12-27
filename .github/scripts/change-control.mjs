// Checks the rules in CONTRIBUTING.md. Uses only the GitHub API and this folder.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const TRUSTED = ["OWNER", "MEMBER", "COLLABORATOR"];

export const parseCoreList = (text) =>
  text.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));

/** An entry ending in "/" covers a folder; any other entry is one exact file. */
export const isCore = (file, list) =>
  list.some((entry) => (entry.endsWith("/") ? file.startsWith(entry) : file === entry));

/** The line that points to the architecture update, which lives in another repository. */
const ARCHITECTURE_LINK =
  /^\s*Architecture:\s*(?:topnotch2020\/brokerloop#|https:\/\/github\.com\/topnotch2020\/brokerloop\/pull\/)\d+/im;

/** Returns the broken rules; an empty array means the pull request passes. */
export function findProblems({ files, reviews, author, body, coreList }) {
  const problems = [];
  if (!files.includes("CHANGELOG.md")) problems.push("CHANGELOG.md not updated");
  if (files.some((file) => isCore(file, coreList)) && !ARCHITECTURE_LINK.test(body ?? "")) {
    problems.push("core file changed without an Architecture: link in the description");
  }

  // Only each person's latest decision counts. Reviews arrive oldest first.
  const latest = new Map();
  for (const review of reviews) {
    if (review.state === "COMMENTED" || review.state === "PENDING") continue;
    if (review.user?.type !== "User" || review.user.login === author) continue;
    if (!TRUSTED.includes(review.author_association)) continue;
    latest.set(review.user.login, review);
  }
  const decisions = [...latest.values()];
  if (decisions.some((review) => review.state === "CHANGES_REQUESTED")) {
    problems.push("changes requested");
  }
  return problems;
}

async function main() {
  const { GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_EVENT_NAME, GITHUB_EVENT_PATH } = process.env;
  const base = `${process.env.GITHUB_API_URL || "https://api.github.com"}/repos/${GITHUB_REPOSITORY}`;
  const event = JSON.parse(readFileSync(GITHUB_EVENT_PATH, "utf8"));
  const coreList = parseCoreList(readFileSync(new URL("../core-files.txt", import.meta.url), "utf8"));

  const request = async (path, options = {}) => {
    const response = await fetch(base + path, {
      ...options,
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
    });
    if (!response.ok) throw new Error(`GitHub API ${path}: ${response.status}`);
    return response.json();
  };
  const all = async (path) => {
    const items = [];
    for (let page = 1; ; page++) {
      const batch = await request(`${path}?per_page=100&page=${page}`);
      items.push(...batch);
      if (batch.length < 100) return items;
    }
  };
  const check = async (pr) => {
    const [files, reviews] = await Promise.all([
      all(`/pulls/${pr.number}/files`),
      all(`/pulls/${pr.number}/reviews`),
    ]);
    return findProblems({
      files: files.flatMap((f) => [f.filename, f.previous_filename].filter(Boolean)),
      reviews,
      author: pr.user.login,
      body: pr.body,
      coreList,
    });
  };

  if (GITHUB_EVENT_NAME === "push") {
    const pulls = await request(`/commits/${event.after}/pulls`);
    const pr = pulls.find((p) => p.merged_at && p.base.ref === event.ref.replace("refs/heads/", ""));
    const problems = pr ? await check(pr) : ["pushed without a pull request"];
    if (problems.length) {
      console.log(`::error::Change control: ${problems.join("; ")}`);
      process.exitCode = 1;
    }
    return;
  }

  // Both pull request events write one shared status, so the newest result wins.
  const pr = event.pull_request;
  const problems = await check(pr);
  console.log(problems.length ? `Not ready: ${problems.join("; ")}` : "All rules met.");
  await request(`/statuses/${pr.head.sha}`, {
    method: "POST",
    body: JSON.stringify({
      context: "change-control",
      state: problems.length ? "failure" : "success",
      description: (problems.join("; ") || "Documented; ready for a human to read and merge").slice(0, 140),
    }),
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
