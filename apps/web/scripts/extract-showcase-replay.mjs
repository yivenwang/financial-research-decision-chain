// Rebuild the public excerpts from the two archived runs. Only display fields leave this script.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [questionsDir, memosDir] = process.argv.slice(2);
if (!questionsDir || !memosDir) throw new Error("Usage: node extract-showcase-replay.mjs QUESTION_ARCHIVE_DIR MEMO_ARCHIVE_DIR");
const docs = new URL("../../../docs/", import.meta.url);
const readJson = async path => JSON.parse(await readFile(path, "utf8"));
const questionsManifest = await readJson(new URL("step19-20261016/existing-live-verified.json", docs));
const memosManifest = await readJson(new URL("demo/run-10-archive-manifest.json", docs));

async function readVerified(path, digest) {
  const raw = await readFile(path);
  assert.equal(createHash("sha256").update(raw).digest("hex"), digest, path);
  return JSON.parse(raw);
}

const questions = [];
for (const entry of questionsManifest.records.filter(record => record.phase === "execute")) {
  const { caseId, record: { run } } = await readVerified(join(questionsDir, entry.file), entry.sha256);
  assert.equal(run.status, entry.status);
  const sections = ["directAnswer", "inference", "counterEvidence", "uncertainty"].map(key => {
    const { text, citations } = run.answer.explanation[key];
    return { key, text, citations };
  });
  const cited = new Set(sections.flatMap(section => section.citations));
  const references = run.answer.evidence.context.references
    .filter(ref => cited.has(ref.id))
    .map(({ id, label, excerpt, url, page }) => ({ id, label, excerpt, url, page }));
  assert.equal(references.length, cited.size);
  questions.push({ caseId, question: run.queryRaw, status: run.status, file: entry.file, sha256: entry.sha256, sections, references });
}

const memos = [];
for (const entry of memosManifest.files.filter(file => file.path.endsWith("/S-05-live-deepseek-model-call.json"))) {
  const { run } = await readVerified(join(memosDir, entry.path), entry.sha256);
  assert.equal(run.status, "completed");
  memos.push({ runId: run.runId, file: entry.path, sha256: entry.sha256, memo: run.memo });
}
assert.equal(questions.length, 3);
assert.equal(memos.length, 3);
const data = { questionRun: questionsManifest.run, memoRun: memosManifest.workflowRun, questions, memos };
await writeFile(new URL("../showcase/replay.json", import.meta.url), JSON.stringify(data, null, 2) + "\n");
