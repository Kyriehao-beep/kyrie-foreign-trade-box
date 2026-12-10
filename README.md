# Kyrie的外贸盒子

面向中国外贸业务员、SOHO 卖家和中小企业的本地优先制单与效率工具。

**线上地址**：https://kyriehao-beep.github.io/kyrie-foreign-trade-box/ （GitHub Pages，`gh-pages` 分支）

## 本地运行

```bash
npm install
npm run dev
```

完整验证：

```bash
pnpm test:all
pnpm build
pnpm build:edgeone
```

## 技术栈

- React 18 + TypeScript + Vite
- Tailwind CSS + shadcn/ui 风格组件 + Radix UI
- React Router
- EdgeOne Makers Cloud Functions + Pages Blob
- Vitest + Testing Library + Node.js Test Runner
- ExcelJS、jsPDF 与 html2canvas

## 已实现

- 首页、外贸单据中心、贸商工具箱、会员中心、登录注册和管理后台。
- 报价单、形式发票、销售合同、商业发票、装箱单、报关信息六类单据。
- 中文、英文、双语预览，本地草稿和买卖方资料模板。
- 六类单据 PDF 与 Excel 导出。
- AI 粘贴识别区域、加载状态、确定性示例解析与人工核对标记。
- 20 个外贸城市世界时间和工作时间判断。
- 在线汇率与带日期的离线参考汇率回退。
- 服务器账号、HttpOnly 会话、72 小时试用、到期付费墙。
- 月度 29 元 / 30 天、年度 199 元 / 365 天、永久买断 599 元。
- 微信或支付宝扫码后提交付款核对，管理员人工开通会员。
- 最多三个环境变量邀请制管理员，支持收款码上传、订单审核、账号停用、密码重置、手工开通与审计记录。

## 多语言

站点默认**英文**（面向 LinkedIn 等海外渠道），可在右上角 / 侧栏底部切换：

| 代号 | 语言 | 说明 |
|---|---|---|
| `en` | English | 默认语言，同时是**完整兜底字典** |
| `zh` | 简体中文 | 完整字典 |
| `es` | Español | 拉美 + 西班牙 |
| `pt` | Português | 巴西 |
| `ru` | Русский | 俄罗斯 / 独联体 |
| `ar` | العربية | 中东，自动切 RTL |
| `fr` | Français | 法国 / 非洲法语区 |

- 语言选择存 `localStorage.ktb_locale_v1`；`?lang=zh` 可直接分享中文链接（并记住选择）。
- 文案分两套字典，最终合并成一张表：
  - `src/i18n/locales/*.ts` —— 营销页、导航、会员、登录付款。
  - `src/i18n/locales/tools/*.ts` —— 工具页：报价助手（含生成的邮件 / WhatsApp 话术 / PI 模板）、单据中心、跟单助手、装箱 CBM、汇率、世界时钟，以及各类服务层报错。
- 组件里用 `const { t } = useI18n()` + `t('home.title')`；纯函数里用 `translate(getLocale(), 'key')`。
- 回退链：当前语言 → 英文 → 中文 → key 本身，缺词不会露出 key。
- **单据内容跟「单据语言」走，不跟界面语言走**：单据是发给客户的，右上角可切 中文 / 英文 / 双语；新建草稿时默认跟随界面语言（中文界面→中文单据，其余→英文单据）。PDF / Excel 导出同理。
- 新增语言：`src/i18n/config.ts` 加一条 → 复制 `locales/en.ts` 和 `locales/tools/en.ts` 翻译 → `dictionaries.ts` 注册。`src/i18n/i18n.test.ts` 会校验各语言 key 与英文完全一致。
- 尚未翻译：`/admin` 管理后台（仅站长使用）。

## 数据边界

- 单据草稿、客户资料、产品明细与导出文件留在用户浏览器与设备中。
- 账号、密码哈希、会话、试用日期、会员权益、付款申请和审计记录保存在 EdgeOne Pages Blob。
- 收款码保存在同一 Blob 命名空间，只有已登录用户可通过接口读取。

## 仍然简化 / 未实现

- 付款为人工核对，尚未接入微信支付或支付宝商户 API 和异步回调。
- 忘记密码由管理员人工重置，尚未接入短信或邮件。
- AI 填单目前为模拟解析；真实 LLM 调用需要服务端代理、密钥保护、用户明确授权和数据处理规则。
- PDF 与 Excel 已在前端生成；印刷级 PDF 字体嵌入、数字签章或服务器归档需要额外库或后端服务。
- 汇率接口失败时使用明确标记日期的静态参考表。

部署和首次上线步骤见 [`docs/deployment/edgeone-launch-runbook.md`](docs/deployment/edgeone-launch-runbook.md)。

## 部署到 GitHub Pages

源码在 `main`，构建产物在 `gh-pages`（Pages 指向该分支根目录，`build_type: legacy`）。

```bash
git push origin main      # 1. 推源码
npm run build             # 2. 构建到 dist/client（含 404.html 的 SPA 回退壳）
node /tmp/deploy-api.mjs  # 3. 用 Git Data API 把 dist/client 推到 gh-pages
gh api -X POST "repos/Kyriehao-beep/kyrie-foreign-trade-box/pages/builds"  # 4. 触发 Pages 构建
```

- 只推构建产物，`gh-pages` 不需要源码；换机器时重建 `/tmp/deploy-api.mjs` 即可（逻辑见脚本注释）。
- 子路径部署，`vite.config.ts` 的 `base` 与 `public/404.html` 的 `pathSegmentsToKeep` 必须都是 1 层。
- `index.html` 里的 `og:url` / `og:image` 是绝对地址，换域名时要同步改。
- 分享缩略图源文件在 `docs/brand/og.html`（1200×630 版式，Chrome 截图 2 倍出 2400×1260），改完覆盖 `public/og.png` 重新构建即可。
