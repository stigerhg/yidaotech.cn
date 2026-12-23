# yidaotech.xyz GEO / SEO 技术与内容基础优化（2026-12-22）

## 结论

本轮把 GEO（Generative Engine Optimization，生成式引擎优化）落在可验证的搜索与抓取基础上，而不是追逐未被 Google 支持的“AI 专用文件”。Google 官方明确说明其生成式 AI 搜索仍依赖核心搜索排名、RAG 与 query fan-out，且不需要 `llms.txt`、AI 专用 Markdown、特殊 schema 或为 AI 重写页面。因此本轮优先修复真实 301、实体与结构化数据、重复标记、语言标记、语义 HTML 和确定性审计。

## 权威资料

### Google Search Central 官方文档

- [AI search features and your site](https://developers.google.com/search/docs/appearance/ai-features)：生成式搜索仍用核心排名、RAG、query fan-out；强调独特且有价值的非商品化内容、准确性与新鲜度、清晰章节、技术可抓取、页面体验、减少重复内容。文档明确说 Google Search 不使用 `llms.txt` 或其他特殊 AI 标记，也不要求为 AI “chunking” 或重写内容。
- [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)：内容应易读、组织清晰、独特、及时且以人为先；标题与摘要应准确描述页面；不要堆关键词。
- [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization)：Organization 最适合放在首页或单一机构介绍页，不需要每个页面重复；可用 `name`、`url`、`logo`、`description`、`email`、`telephone`、`address`、`contactPoint` 等。
- [301 redirects](https://developers.google.com/search/docs/crawling-indexing/301-redirects)：永久迁移应优先服务器端重定向；301/308 是让 Google 把目标页视为规范版本的最佳方式。
- [Spam policies](https://developers.google.com/search/docs/essentials/spam-policies)：关键词堆砌、规模化低价值内容、误导功能等不会被本轮用作增长手段。

### GitHub 项目

以下星标与说明来自 2026-12-22 GitHub 公共搜索/README：

- [onvoyage-ai/gtm-engineer-skills](https://github.com/onvoyage-ai/gtm-engineer-skills)（★1,390）：强调直接答案、清晰结构、来源与可引用段落、表格/文字化图表、JSON-LD、可复现 audit，并明确要求不得捏造统计或第三方声明。其思路已吸收到语义化规格与确定性审计中，没有安装整套技能。
- [elmohq/elmo](https://github.com/elmohq/elmo)（★946）：开源 AI visibility 平台，按 prompt 跟踪 ChatGPT、Google AI Mode/Overviews、Gemini、Perplexity、Claude 等提及、引用、情感和 query fan-out。它需要额外模型/抓取服务，适合后续测量，不是本次静态站改造依赖。
- [AnswerDotAI/llms-txt](https://github.com/AnswerDotAI/llms-txt)（★2,749）：`llms.txt` v2.1 是 Jeremy Howard 提出的约定，主要服务文档型网站和编码代理；它是 proposal，不是 W3C/IETF 标准。Google 又明确说 Google Search 不使用它，所以本站本轮不增加该文件。
- [google/schemarama](https://github.com/google/schemarama)（★152）：Google 的 Schema.org 验证实验，README 说明尚不建议生产使用；因此只借用“按信息需求验证结构化数据”的思路，没有引入依赖。
- [amplifying-ai/awesome-generative-engine-optimization](https://github.com/amplifying-ai/awesome-generative-engine-optimization)（★553）：GEO 资料索引，收录 KDD 2024 GEO 论文、平台指南和测量工具。社区研究可用于提出假设，但证据强度低于 Google 官方搜索文档，未把其中未经证实的技巧直接加入网站。

## 优化前基线

构建产物 106 个内容页，自动只读审计发现：

- 40 页有两个 `BreadcrumbList`：7 个英文产品页、28 个本地化产品页、5 个英文文章页。
- 12 个本地化分类页 `<html lang>` 仍是 `en`，其中 3 个阿拉伯语页 `dir` 也是 `ltr`。
- 5 个语言首页均没有 `Organization` / `WebSite` 实体；产品页还带文本价格 “Contact for pricing” 的无效 Offer 形态。
- `404.html` 同时 `noindex` 又声明 canonical 与 hreflang。
- 65 个旧产品 URL 仍输出 200 meta-refresh；`robots.txt` 禁止抓取其中两个 URL，会妨碍 Google 看到并整合服务器重定向。
- 60 个标题超过 65 字符、6 个描述超过 160 字符（长度只是提示，Google 没有硬性字符上限，需结合像素宽度和 CTR 复盘）。

## 已实施改动

### 1. 实体与站点级结构化数据

- `src/utils/seo.ts` 新增统一 `Organization` + `WebSite` `@graph`，同一 `@id` 绑定 `https://yidaotech.xyz/#organization` 与 `#website`。
- 只放在五个语言首页，符合 Google “首页或机构介绍页”的建议。
- 使用已验证的公开信息：Shining Road Technology、英文法定名、中文名、裸域 URL、180×180 图标、Shenyang/Liaoning/CN、企业邮箱、Mark Shang 的 WhatsApp 电话与联系 URL、产品领域 `knowsAbout`。
- 没有填街道、邮编、税号、DUNS、员工数、成立年份、社交账号等未确认信息。

### 2. 清理重复和失真的 Schema

- 产品页不再各自手写第二份 `Product` 与 `BreadcrumbList`；`BaseLayout.astro` 统一生成一份 Product、自动生成一份面包屑。
- 移除产品 Offer 中的文本价格 `"Contact for pricing"`：本站没有公开数值价格，不应伪装成可解析的交易 Offer。保留产品名称、描述、分类、品牌、制造商、语言、规格 `additionalProperty`。
- 文章 Schema 的作者从错误的 `Person` 改为 `Organization`；补充 `mainEntityOfPage`、`inLanguage`、publisher `@id` 与 logo。
- 面包屑从路径自动生成，产品/文章最后一级使用真实标题；分类页只生成 Home → Products → Category，不再虚构无页面的 `/products/category/` 中间层，并使用本地化分类名。

### 3. 404、canonical 与 hreflang

- `noindex` 页面不再输出 canonical 或 hreflang；因此 404 不再声明会重定向的 `/404.html` 规范地址，也不生成无意义的 404 多语言替代表。
- 105 个可索引页仍逐个输出唯一 canonical 与 6 条 hreflang（五语言 + x-default），并全部与 sitemap 对应。

### 4. 本地化分类与产品语义

- 12 个本地化分类页现在输出正确 `lang`；阿拉伯语为 `dir=rtl`。分类标题和描述改用现有本地化解决方案文案，不再把英文分类描述发给俄/阿/印尼/中文用户。
- 产品详情的 Key Features / Specifications 从 `h3` 改为有 `aria-labelledby` 的 `section + h2`；规格从普通 `div/span` 改为 `dl/dt/dd`。原有产品参数文字完全未改，只提高可访问性、可提取性和答案引擎的表格化理解。

### 5. 真正的服务器 301

- 新增 `public/_redirects`，为 13 个旧 slug × 5 条语言路径写入 65 条 Cloudflare Pages `301`。
- 删除 `robots.txt` 对两个旧 slug 的 Disallow，让抓取器能够看到永久重定向。
- sitemap 不含任何旧 URL，只含最终规范页面。

### 6. 可重复的回归审计

- 新增零依赖 `scripts/seo-audit.mjs` 与 `npm run seo:audit`。
- 检查每个内容页的 title、description、唯一 H1、html lang/dir、唯一 canonical、6 条 hreflang、sitemap 包含关系、JSON-LD 可解析性、重复/缺失 Breadcrumb、首页 Organization/WebSite、产品与文章 Schema、`_redirects` 数量/语法/目标/旧 URL 不在 sitemap，以及 robots 是否阻挡旧 URL。

## 验证结果

- `npm run build`：通过，106 个 Astro 页面在约 1.1 秒内生成。
- `npm run seo:audit`：通过；106 个内容页、105 个 sitemap URL；JSON-LD、canonical、hreflang、语言、标题层级、sitemap、robots、65 条重定向规则 0 errors。
- 非阻断长度提示：60 个标题 >65 字符、2 个描述 >160 字符。它们不阻止索引，后续应结合 Google 实际展示宽度和 Search Console CTR 逐页决定，避免为凑长度破坏产品关键词。
- 样例验证：
  - 英文首页 JSON-LD 为 `Organization + WebSite`，无重复。
  - 中文标准冷补料页为一份 `Product + BreadcrumbList`，Product 无 offers、含 6 项规格属性；面包屑为 首页 → 产品展示 → 中文产品名。
  - 阿拉伯语添加剂分类页为 `lang=ar dir=rtl`，面包屑为 首页 → 产品 → 全阿拉伯语分类名。
  - 英文文章为 `Article + BreadcrumbList`，作者为 Organization。
  - 404 无 canonical、无 hreflang、无 JSON-LD，仅 noindex。
- `dist/_redirects` 含 65 条，目标文件均存在；旧 slug 在 sitemap 命中 0；robots 只保留允许抓取与 sitemap 声明。

## 尚需部署后验证

- 本地没有安装 Wrangler，Astro preview 也不会执行 Cloudflare `_redirects`；65 条规则的真实 HTTP 301 必须在部署后逐条或脚本核验，确认单跳、语言前缀、尾斜杠和最终 200 正常。
- Google Rich Results Test 与 URL Inspection 只能对公网 URL 做最终验收。部署后应提交 sitemap，检查 Organization/Product/Article 是否有错误，并等待重新抓取；本报告不宣称排名或 AI 引用已提升。
- GEO 的最终成绩需接入 Search Console Generative AI performance report、Cloudflare Analytics/日志与表单真实询盘，再决定是否自建或采用 Elmo 类可见性测量。当前没有 AI 搜索流量或引用提升的实测数据。

## 发布状态

已推送提交 `52dff95`，Cloudflare Pages 构建 `success`。自定义域名与 `pages.dev` 均返回 200，线上结构化数据、语言标记、404、robots 仓内规则、sitemap 与 65 条重定向已完成生产复验。Google 官方不要求 `llms.txt`，本轮没有添加或伪装“快速提升 AI 排名”。

## 生产验收（2026-12-23 UTC）

- GitHub `Cloudflare Pages` 对 `52dff95` 为 `success`；已知旧的 `Workers Builds: yidaotech` 失败不是线上发布通道。
- `yidaotech.xyz/` 与 `yidaotech.pages.dev/`：HTTP 200，各为 `Organization + WebSite`、1 个 canonical、6 条 hreflang。
- 随机不存在路径：真实 404；`robots=noindex`，canonical=0、hreflang=0、JSON-LD=0。
- 中文标准冷补料页：HTTP 200；`Product + BreadcrumbList` 各一份；Product 无 offers、6 项规格、`inLanguage=zh`；面包屑为中文并指向正确本地化 URL；线上 HTML 含语义规格 `dl/dt/dd`。
- 阿拉伯语添加剂分类页：HTTP 200；`lang=ar dir=rtl`；本地化标题、描述与三层面包屑正确。
- 英文冷补 vs 热拌文章：HTTP 200；`Article + BreadcrumbList`；作者 Organization，publisher 指向 `#organization`，`inLanguage=en`。
- 旧 URL：65/65 返回单跳 HTTP 301，Location 与预期目标完全一致；65/65 目标页直接 HTTP 200。首轮并发出现 1 个瞬时 200 和 1 个瞬时连接 000，分别单独与带有限重试复测均正常；最终全量结果 65/65 通过。
- 自定义域名 sitemap 返回 200，105 个 canonical URL，旧 slug 命中 0。

## Cloudflare 托管 robots 的 GEO 调整记录

- `yidaotech.pages.dev/robots.txt` 是仓库原文件，仅 `User-agent: * / Allow: / / Sitemap` 共 73 字节。
- 初始生产验收发现 `yidaotech.xyz/robots.txt` 被 Cloudflare 在边缘追加约 2.7KB “Cloudflare Managed content”：`Content-Signal: search=yes,ai-train=no,use=reference`，并禁止 GPTBot、ClaudeBot、Google-Extended、Applebot-Extended、CCBot、Bytespider、GoogleOther 等；Googlebot、OAI-SearchBot、PerplexityBot 当时未被禁止。
- 用户随后明确要求调整该设置。2026-12-23 UTC 在 Cloudflare 控制台进入 `yidaotech.xyz → AI Crawl Control → 首选项`，仅关闭 **Enable Bot Preference Sync**；刷新后开关保持 `0`，未改 DNS、SSL、安全、缓存或其他规则。
- 调整后带防缓存参数回读 `https://yidaotech.xyz/robots.txt`：HTTP 200、73 字节，只含 `User-agent: * / Allow: / / Sitemap: https://yidaotech.xyz/sitemap-index.xml`。Cloudflare Managed content、GPTBot、ClaudeBot、Google-Extended、`search=yes,ai-train=no` 命中均为 0。
- 因此自定义域名现在允许所有遵守通配规则的搜索与 AI 爬虫抓取，包括 GPTBot、ClaudeBot、Google-Extended、OAI-SearchBot、PerplexityBot；Sitemap 声明保留。此设置是账户层配置，不在 Git 中，日后关闭站点抓取或重新开启偏好同步时需同步复核。
