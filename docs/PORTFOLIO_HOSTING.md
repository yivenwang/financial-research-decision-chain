# Beacon 展示站与完整服务

[体验 Beacon](https://yivenwang.github.io/financial-research-decision-chain/) · [公开源码](https://github.com/yivenwang/financial-research-decision-chain) · [发布记录](https://github.com/yivenwang/financial-research-decision-chain/actions/workflows/portfolio-pages.yml)

求职或申请材料可直接使用展示站。安克创新 2026Q1（S-05）是完整验证案例。访客可以导入原始 PDF，审核三条证据，核对确定性计算，再保存、导出或追加回滚版本。PDF 和访客操作留在当前浏览器。问答与备忘录展示既有真实模型输出，公开部署只提供静态文件。

## 体验路径

| 入口 | 可以核对的内容 |
| --- | --- |
| [材料审核](https://yivenwang.github.io/financial-research-decision-chain/changes/) | 打开登记的 S-05 官方 PDF，下载后选择文件，接受或修订候选证据，预览影响，填写审核人并保存。也可直接选择标明合成坐标的教学样例。 |
| [工作台](https://yivenwang.github.io/financial-research-decision-chain/workspace/)与[证据](https://yivenwang.github.io/financial-research-decision-chain/evidence/) | 查看刚保存的研究版本，回到原文页码，核对归母、扣非和非经常性损益的关系。 |
| [版本记录](https://yivenwang.github.io/financial-research-decision-chain/versions/) | 刷新后重新打开版本，导出 JSON。回滚会追加版本，保留原记录。 |
| [真实案例回放](https://yivenwang.github.io/financial-research-decision-chain/questions/) | 三条问答依次为 PARTIAL、ANSWER_READY、PARTIAL。三份独立备忘录保留 AI 原稿、引用、修改理由及负责人确认稿。EG-01、EG-02 专业复核仍待完成。 |

[系统范围](SYSTEM_SCOPE.md)与[项目时间线](PROJECT_STATE.md)记录研究链、版本和历史决策。[公牛验证](CROSS_COMPANY_VALIDATION_BULL_2026Q1.md)是独立的解析迁移案例。原竞赛的界面、演示脚本和人工复核材料见[产品设计](UI_PRODUCT_DESIGN_V1.md)、[演示脚本](COMPETITION_DEMO_SCRIPT_QUESTION_V0.2.md)与[专业复核包](PROFESSIONAL_REVIEW_PACKET_V0.1.md)。

## 从公开源码重建展示站

依赖为 Git、Node.js 22.16.0、npm。下面使用 Python 3 的静态服务器本地预览。从干净目录执行。

```sh
git clone https://github.com/yivenwang/financial-research-decision-chain.git
cd financial-research-decision-chain/apps/web
npm ci --no-audit --no-fund
BEACON_BASE_PATH='' npm run build:showcase
python3 -m http.server 4179 --bind 127.0.0.1 --directory showcase/out
```

浏览器打开 `http://127.0.0.1:4179/`。省略 `BEACON_BASE_PATH` 时，导出使用本项目的 GitHub Pages 路径。发布到其他静态主机时，根据目标路径重新构建，并保留目录索引、`_next` 和 PDF worker。生产站的 [release.json](https://yivenwang.github.io/financial-research-decision-chain/release.json) 给出实际提交。复现特定发布时，在安装前运行 `git checkout <该提交 SHA>`。

七个展示页复用完整应用的材料核验、冻结计算、浏览器存储与版本组件。三个问答和三份备忘录的公开摘录已进入 [replay.json](../apps/web/showcase/replay.json)，日常构建直接使用仓库中的数据。构建核对问答来源记录、原稿与确认稿哈希。需要从原附件逐字节重新提取时，从[问答批次](https://github.com/yivenwang/financial-research-decision-chain/actions/runs/38525841233)与[备忘录批次](https://github.com/yivenwang/financial-research-decision-chain/actions/runs/34342481369)取出相应目录。

```sh
# 在 apps/web 运行。参数分别是含 request-02.json、含 sample-01/ 的目录。
node scripts/extract-showcase-replay.mjs /path/to/question-files /path/to/memo-files
git diff --exit-code -- showcase/replay.json
```

## 完整自托管应用

在同一干净副本的 `apps/web` 下运行。下面的预览仅监听本机，自动签发当日访客会话，关闭两个真实提供方。原应用和 API 均按生产模式启动。

```sh
npm ci --no-audit --no-fund
npm test
npm run build
npm run release:preflight
npm run test:runtime
npm run preview:local
```

打开 `http://127.0.0.1:3000/`。完整问答和备忘录交互另有可复跑的[浏览器工作流](../.github/workflows/web.yml)，使用标明模拟传输的响应。真实历史输出见公开回放。

要接通实际模型，在受控 Node 主机由部署者单独配置 [服务端变量](../apps/web/.env.example)，设定准确的 HTTPS origin、未来的会话截止时间、独立签名密钥、提供方凭据及私有持久目录，运行 `npm run build` 和 `npm run start`。Question 和 Memo 的处理窗口为 180 秒。预算账本和操作收据需要跨发布持久保存。新环境的初始化、备份与旧环境恢复分别遵循[费用与额度](PRODUCTION_MODEL_BUDGET.md)及[收据、claims 和恢复](PR35_SESSION_RECOVERY_RC.md)。已有服务迁移时应恢复同一份可信账本，避免重置已用额度。真实模型的费用与输出取决于提供方。

## 发布、核验与恢复

公开仓库使用 GitHub Pages 的 Actions 发布源与平台 HTTPS。按当前 GitHub Free 条款，公开仓库可使用 Pages。低流量作品展示无需租用云主机。服务适用平台使用额度。[GitHub Pages 说明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [使用限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

1. 在 PR 中查看 **Beacon portfolio / build** 和原有 Web CI。展示构建使用锁文件，无需模型凭据。浏览器会检查七条路由、移动布局、回放和样例核验至导出、回滚的流程。
2. 合入 `main` 后，[工作流](../.github/workflows/portfolio-pages.yml)重新构建，部署已验收产物并核对线上 SHA。公网浏览器探活使用全新浏览器上下文和固定 SHA-256 的官方 S-05 PDF 走同一操作链，禁止模型 API 请求。
3. 恢复旧发布时，通过 PR 还原引发故障的修改，使 `main` 重新发布。也可按旧 SHA 检出并构建，使用独立的 HTTPS 静态主机提供同一导出。源仓库的 **Settings → Pages → Source** 应保持 **GitHub Actions**。首次在另一个仓库复制发布时，启用这一选项并运行工作流。
4. 原竞赛网址为到期主机的裸 IP。新站是不同的浏览器来源。历史研究版本可由原浏览器或既有 JSON 导出保留，当前产品没有跨域自动接管或导入历史账本的功能。私有服务器收据、密钥、预算账本不进入公开展示。
