import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { canonicalJson } from "../lib/research-memo.ts";

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const replay = await read("../showcase/replay.json");
const questions = await read("../../../docs/step19-20261016/existing-live-verified.json");
const sources = await read("../../../docs/demo/run-10-archive-manifest.json");
const proposals = await read("../../../docs/demo/run-10-revision-proposals.json");
const decisions = await read("../../../docs/demo/run-10-owner-review.json");
const digest = value => createHash("sha256").update(canonicalJson(value)).digest("hex");
assert.equal(replay.questionRun, questions.run);
assert.deepEqual(replay.questions.map(({ file, sha256, status }) => ({ file, sha256, status })),
  questions.records.filter(r => r.phase === "execute").map(({ file, sha256, status }) => ({ file, sha256, status })));
assert.equal(replay.memoRun, sources.workflowRun);
assert.deepEqual(replay.memos.map(m => m.runId), decisions.samples.map(m => m.runId));
for (const entry of replay.memos) {
  const decision = decisions.samples.find(m => m.runId === entry.runId);
  const proposal = proposals.samples.find(m => m.runId === entry.runId);
  assert.equal(decision.decision, "accepted");
  assert.equal(entry.sha256, sources.files.find(f => f.path === entry.file).sha256);
  assert.equal(digest(entry.memo), decision.sourceMemoSha256);
  assert.equal(digest(proposal.memo), decision.proposalSha256);
}
console.log("Verified three archived question records and three original/revised memo bindings.");
