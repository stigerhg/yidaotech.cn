# 同行网站流量筛查与首页调整（2026-12-22）

## 范围与方法

- 目标站：`yidaotech.xyz`，国际 B2B 路面养护材料制造商，主营冷补料、路面封层和沥青添加剂。
- 用五组英文搜索发现候选：cold mix asphalt manufacturer supplier、cold patch asphalt manufacturer、asphalt pavement sealcoat manufacturer、asphalt additive manufacturer supplier、pavement maintenance products manufacturer。
- 从结果中选取 20 个产品直接相关的制造商、品牌或专业供应商。排除阿里巴巴/亚马逊/Thomasnet 等市场平台，纯设备商、本地施工商，以及 Sika、Cargill、Nouryon、Brenntag 等产品跨度远大于路面养护的多元化集团；大型集团流量不能直接代表专业同行的网站竞争基线。
- 访问量使用 [TrafLens](https://traflens.com/) 公共域名报告在 2026-12-22 返回的 **2026 年 11 月估算值**。它是第三方模型估算，不是 Google Analytics；部分站点注明置信区间，较小流量可能低估或显示为 0。Semrush 公共页面在这些专业域名上大多没有报告。

## 访问量排序

| 排名 | 域名 | 2026-11 估算访问 | 环比/备注 |
| ---: | --- | ---: | --- |
| 1 | sealmaster.net | 20,074 | +22.2% |
| 2 | ingevity.com | 11,655 | +32.2% |
| 3 | ezstreetasphalt.com | 9,170 | -53.5%；报告区间 6,602–11,738 |
| 4 | mcasphalt.com | 8,063 | +4.2% |
| 5 | crafco.com | 7,768 | +34.4% |
| 6 | lakesideindustries.com | 6,018 | +283.6% |
| 7 | uniquepavingmaterials.com | 5,458 | -24.5% |
| 8 | pavemade.com | 4,620 | -20.8% |
| 9 | sripath.com | 4,133 | -27.6% |
| 10 | neyra.com | 3,856 | +3.5% |
| 11 | permapatch.com | 3,074 | -13.6% |
| 12 | gemsealproducts.com | 2,374 | +16.9% |
| 13 | asphaltchem.com | 534 | +129.2% |
| 14 | coldasphalt.com | 129 | 小流量估算 |
| 15 | acesealcoat.com | 56 | 小流量估算 |
| 16 | vabren.com | 0 | 模型视为过小 |
| 17 | pmg-sm.com | 0 | 模型视为过小；显示 -100% |
| 18 | guardtop.com | 0 | 模型视为过小 |
| 19 | greenpatch.com | 0 | 模型视为过小 |
| 20 | go-green.co | 0 | 模型视为过小 |

前三名在本样本中稳定入选，但第 3 名与第 4 名只差约 1.1K，流量模型更新后名次可能变化。

## 前三名页面拆解

### 1. SealMaster — 20,074

- 首屏先按访问者身份分流：Sealcoating Contractors、Property Managers、Road Maintenance、Architect/Engineer、Franchise Opportunity。
- 主张是 “The One-Stop Source”，用视频、制造网络和产品宽度建立规模感。
- 产品不是纯文字列表，而是大幅照片类别卡：封层、添加剂、裂缝填充、修补、设备等。
- 信任内容包含近 160 个制造/分销点、承包商查找、信息库、App 与新闻。
- 可借鉴：按用户任务和产品线快速分流，主行动明确，分类可扫读。

### 2. Ingevity — 11,655

- 顶部用 Markets / Products 双层导航，Asphalt Pavement 下直接列出 Evotherm、Pavement Preservation 和加料系统。
- 首页以企业品牌影片和可持续发展叙事为主，并展示 Customer Success Stories。
- 页脚提供英语、巴西葡萄牙语、中文入口，服务全球市场。
- 可借鉴：行业 → 子领域 → 产品的层级清楚，案例和资源内容形成支撑。
- 局限：这是多元化上市集团的品牌站，不能照搬其视频和投资者关系结构。

### 3. EZ Street — 9,170

- 首屏以 “THE FUTURE OF ASPHALT IS AMBIENT” 品牌主张配视频，直接给出 SHOP NOW。
- 导航按任务组织：产品技术、用量计算器、How to Use、Applications、SDS、Shop。
- 展示 50 lb 袋、1 吨袋和批量吨位，并有生产者 Logo 墙、视频社区和购买按钮。
- 页面直接提供生产商 Logo、第三方背书式内容、WhatsApp 悬浮入口和电话。
- 可借鉴：产品/应用直达、联系入口持续可见、WhatsApp 等即时沟通方式突出。
- 局限：电商、购物车、SDS 下载、计算器和品牌视频都依赖真实库存、法规文件、计算口径或视频素材，本站当前不具备这些已验证资产。

## 本次落地到 yidaotech.xyz 的调整

### 1. 首屏改为“询价优先”

- 新增 `src/components/HeroActions.astro`，英文和四种本地化首页共用。
- 主按钮改为 Request Quote（各语言已有文案），次按钮为 WhatsApp Mark Shang，View Products 降为第三级文字链接。
- 参考 EZ Street 的强主行动和 SealMaster 的清晰路径，但以本站 B2B 询盘为目标，不增加无法履行的在线购买。

### 2. 桌面导航增加持续询价入口

- `BaseLayout.astro` 在 1280px 及以上显示 Request Quote 按钮，使用五语言现有 `actions.requestQuote`。
- 1280px 五种语言逐页测量无重叠、无横向溢出；更窄的桌面/平板仍保留原导航与首屏 CTA，避免挤压。

### 3. 修复并启用手机导航

- 原站有移动端菜单按钮，但没有对应菜单和点击逻辑；这是参考前三名移动导航后确认的实际断点。
- 新增折叠菜单、六条导航链接、询价按钮、`aria-expanded`/`aria-controls` 状态与切换脚本。
- Chrome 验证点击后菜单从隐藏变为可见，按钮状态由 false 变为 true。

### 4. 全站悬浮 WhatsApp

- 参考 EZ Street 的 WhatsApp 常驻入口，在 `BaseLayout.astro` 增加固定悬浮按钮。
- LTR 位于右下，RTL 位于左下；按钮含本地化无障碍标签和联系人姓名。
- WhatsApp 图标由通用电话听筒改为可识别的 WhatsApp 对话气泡标志。

### 5. 产品分类卡增加下一步提示

- 英文与本地化首页的三张产品族卡片都增加 View Products / 本地化等价文案与箭头，强化从首页到产品页的行动线索。

### 6. 修复询盘路径的实际缺陷

- `src/pages/[lang]/products/[slug].astro` 的邮件主题改为真正求值；28 个非英语产品页现在输出符合预期的 URL 编码主题，不再出现字面 `${encodeURIComponent(title)}`。
- 四种本地化联系页的询盘类型加入空默认项和 Become a Distributor 本地化选项，减少默认误选普通产品询盘。

## 未照搬的内容

- 未复制客户/生产者 Logo 墙、认证标志、覆盖率、服务国家数、案例数字或第三方推荐：本站尚缺可审计证据，不能为了转化放大未经验证的声明。
- 未加入购物车、在线付款、用量计算器、SDS 下载或品牌视频：缺少已验证的库存/交易、计算依据、法规文件和视频资产。
- 未做十几个类别的大型 Mega Menu：本站只有 7 个产品、3 个产品族，简单清晰的三卡入口更适合当前目录规模。

## 验证

- `npm run build`：通过，106 个 Astro 内容页生成完成。
- 106/106 个内容页含全站悬浮 WhatsApp 与移动菜单；统计不把 65 个跳转页、2 个搜索验证文件计作内容页。
- Chrome 159 本地预览、DPR1：
  - 英文桌面 1440：页头询价按钮可见；首屏行动顺序为 Request Quote → Chat on WhatsApp → View Products；悬浮按钮位于右下。
  - 英文手机 390：页面宽度与视口同为 390，无横向溢出；菜单关闭时 6 个链接隐藏，点击后按钮 `aria-expanded=true`、菜单可见；悬浮按钮位于右下。
  - 阿拉伯语桌面 1440：`lang=ar dir=rtl`，页头询价按钮与首屏本地化文案正常；悬浮按钮位于左下，无重叠或溢出。
- 五语言 1280px 页头测量：均在视口内，无导航文字与按钮重叠。
- 28/28 个非英语产品页输出已编码 mailto 主题，含未展开模板字符串的页面为 0。
- 中文、俄文、阿拉伯文、印尼文联系页均含空默认项和 distributor 值。

## 发布状态

已推送并部署。2026-12-22 Cloudflare Pages 对提交 `297a4cd` 的检查为 `success`；`yidaotech.xyz` 与 `yidaotech.pages.dev` 均返回 200。线上首页含 `data-whatsapp-float`、`id="mobile-menu"`、哈希 AVIF 与 “Chat on WhatsApp”；中文联系页含 1 个 WhatsApp 卡片、空默认项和 distributor 选项；中文产品页邮件主题已 URL 编码且不再含字面模板。
