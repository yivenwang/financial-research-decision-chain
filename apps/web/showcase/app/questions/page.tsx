import { BeaconShell } from "@/components/beacon/shell";
import { sitePath } from "@/lib/site-path";
import replay from "../../replay.json";
import edits from "../../../../../docs/demo/run-10-revision-proposals.json";
import decisions from "../../../../../docs/demo/run-10-owner-review.json";
import styles from "./replay.module.css";

export const metadata = { title: "真实案例回放 · Beacon｜研灯", icons: { icon: sitePath("/beacon-mark.svg") } };

const repo = "https://github.com/yivenwang/financial-research-decision-chain";
const sectionNames: Record<string, string> = {
  directAnswer: "直接回答", inference: "推论", counterEvidence: "反向证据", uncertainty: "未知与限制",
};
const memoSections = ["摘要", "支持依据", "反证", "待验证的解释", "研究问题一", "研究问题二"];
type Point = { text: string; citations: string[] };
type Memo = { summary: Point; supporting: Point[]; counter: Point[]; alternatives: Point[]; questions: Point[] };
function paragraphs(memo: Memo) {
  return [memo.summary, ...memo.supporting, ...memo.counter, ...memo.alternatives, ...memo.questions];
}

export default function QuestionsReplay() {
  return <BeaconShell eyebrow="Research archive" title="真实案例回放" description="重看安克创新 2026 年一季报的三次研究问答，以及三份备忘录从 AI 原稿到人工修订的过程。这里展示已归档的结果。">
    <div className={styles.replay}>
      <nav aria-label="案例目录"><a href="#questions">研究问答</a><a href="#memos">备忘录与修订</a><a href={sitePath("/changes")}>亲自核验材料 ↗</a></nav>
      <section id="questions">
        <h2>研究问答</h2>
        <p>每个案例都经过任务规划与确认执行。两项任务只获得部分回答，可逐项检查当时的依据与未决事项。</p>
        {replay.questions.map((entry, index) => <details key={entry.caseId} open={index === 0}>
          <summary><small>{entry.status === "PARTIAL" ? "部分回答" : "草稿就绪"} · {entry.status}</small><strong>{entry.question}</strong></summary>
          <div className={styles.body}>
            {entry.sections.map(section => <article key={section.key}><h3>{sectionNames[section.key]}</h3><p>{section.text}</p>
              <div className={styles.refs}>{section.citations.map(id => <a key={id} href={`#${entry.caseId}-${id}`}>{id}</a>)}</div>
            </article>)}
            <h3>引用记录</h3>
            <dl>{entry.references.map(ref => <div key={ref.id} id={`${entry.caseId}-${ref.id}`}><dt>{ref.id} · {ref.label}</dt><dd>{ref.excerpt} {ref.url && <a href={ref.url}>登记来源 ↗</a>}</dd></div>)}</dl>
          </div>
        </details>)}
        <p><a href={repo + "/actions/runs/" + replay.questionRun}>查看原始运行</a> · <a href={repo + "/blob/main/docs/step19-20261016/existing-live-verified.json"}>核对文件摘要与状态</a></p>
      </section>
      <section id="memos">
        <h2>备忘录与修订</h2>
        <p>同一材料独立生成了三份原稿。项目负责人于 {decisions.recordedAt} 确认修订稿，共修改 {decisions.summary.revised} 段、保留 {decisions.summary.retained} 段。会计与估值专业复核仍待完成。</p>
        {replay.memos.map(entry => {
          const revision = edits.samples.find(sample => sample.runId === entry.runId)!;
          const revised = paragraphs(revision.memo);
          return <details key={entry.runId}><summary><small>原稿与确认稿</small><strong>备忘录样本 {revision.index}</strong></summary><div className={styles.body}>
            {paragraphs(entry.memo).map((original, i) => <article key={memoSections[i]}><h3>{memoSections[i]}</h3>
              <div className={styles.compare}><div><h4>AI 原稿</h4><p>{original.text}</p><small>{original.citations.join(" · ")}</small></div>
                <div><h4>确认稿</h4><p>{revised[i].text}</p><small>{revised[i].citations.join(" · ")}</small></div></div>
              <p className={styles.reason}>{revision.paragraphs[i].reason}</p>
            </article>)}
          </div></details>;
        })}
        <p><a href={repo + "/actions/runs/" + replay.memoRun}>查看原始运行</a> · <a href={repo + "/blob/main/docs/MEMO_OWNER_REVIEW_RUN_10.md"}>核对负责人确认记录</a></p>
      </section>
    </div>
  </BeaconShell>;
}
