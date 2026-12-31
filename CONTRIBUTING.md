# 第一次修订文章 / Your first article correction

先查 [Issues](https://github.com/hpoenixf/fundlix-article/issues) 和 [PR](https://github.com/hpoenixf/fundlix-article/pulls)。用文章链接、原句、建议改法和依据说明问题。Fork 后从 `main` 新建分支，一个 PR 只改一处问题。

Search the [issues](https://github.com/hpoenixf/fundlix-article/issues) and [pull requests](https://github.com/hpoenixf/fundlix-article/pulls) first. Link the article, quote the passage and propose a correction with evidence. Fork the repository, branch from `main` and open a small PR for that correction.

## 找到原稿 / Find the source

[中文目录](https://github.com/hpoenixf/fundlix-article/blob/main/book.mjs) 决定文章标识、分类和顺序。[英文登记表](https://github.com/hpoenixf/fundlix-article/blob/main/book.en.mjs) 记录英文标题和完整译文。以一处英文措辞修订为例，在仓库根目录执行以下命令，按同一标识找到[中文原文](articles/open-source-contribution-loop.md)和[英文译文](en/articles/open-source-contribution-loop.md)。

[book.mjs](https://github.com/hpoenixf/fundlix-article/blob/main/book.mjs) owns article IDs, categories and order. [book.en.mjs](https://github.com/hpoenixf/fundlix-article/blob/main/book.en.mjs) records English titles and complete translations. For example, to check English wording against the Chinese original, run these commands at the repository root.

```sh
slug=open-source-contribution-loop
git grep -n -F "$slug" -- book.mjs book.en.mjs
git ls-files --error-unmatch "articles/$slug.md" "en/articles/$slug.md"
```

- 只修译文时，改 `en/articles/` 中对应的段落，核对原文的日期、证据范围和引用。若标识在 `mergedArticles`，沿映射找现行主稿。保留旧链接、`historicalEditions` 历史全文和当时的证据。
- For a translation fix, edit the corresponding passage under `en/articles/`. Preserve dates, evidence limits and citations. Follow `mergedArticles` to the current article. Keep redirects, archived editions in `historicalEditions` and their original evidence intact.

## 自查与提交 / Check and submit

| 改动 / Change | 检查 / Checks |
| --- | --- |
| 措辞或译文 / Wording or translation | 对照双语段落，检查差异。Compare the two passages and run `git diff --check`. |
| 任何正文修改 / Any article edit | 在完整 Git 历史下重新生成两份 README，提交有变化的文件。Use a full checkout, regenerate the READMEs and include any changes. Run `npm run readme:sync` and `npm run check:catalog`. |
| 事实、链接、路由或图表 / Claims, links, routes or diagrams | 另行构建，检查两种语言的页面、跳转和图意。Also run `npm run docs:build` and review both editions, navigation and diagram meaning. |

两份 README 都由工具生成，入口文案改[模板](https://github.com/hpoenixf/fundlix-article/tree/main/data/readme)。参见[维护指南](MAINTENANCE.md)和[检查命令](https://github.com/hpoenixf/fundlix-article/blob/main/package.json)。在 PR 中写明实跑命令、结果及未验证项。

Both READMEs are generated. Edit the [templates](https://github.com/hpoenixf/fundlix-article/tree/main/data/readme) for README copy. See the [maintenance guide](MAINTENANCE.md) and [check scripts](https://github.com/hpoenixf/fundlix-article/blob/main/package.json). Report commands, results and skipped checks in the PR.

## 来源与许可 / Sources and licensing

只提交原创或获授权的材料。保留引文出处，注明作者、原文、许可和改动。逐一确认配图授权，第三方素材不自动适用[本仓库许可](https://github.com/hpoenixf/fundlix-article/blob/main/LICENSE)。使用虚构示例，不上传私密数据或未经授权的媒体。

Contribute original or authorized material. Retain citations, credit the author, link the source and license, and identify changes. Check rights for each diagram. The [repository license](https://github.com/hpoenixf/fundlix-article/blob/main/LICENSE) does not automatically cover third-party assets. Use synthetic examples and omit private data or unlicensed media.
