# X to Markdown 项目规范

## 产品目标

把用户当前打开且有权访问的单条 X 帖子按需保存为 Markdown、Markdown 与图片 ZIP，或一张整帖 PNG 卡片。项目采用本地浏览器扩展，不引入账号、后端或数据库。

## 产品边界

- 只处理用户主动打开的单条帖子详情页
- 不做时间线批量抓取、自动遍历、登录绕过、访问控制规避或视频下载
- 导出设置提供三种格式：Markdown（保留网络媒体地址）、完整帖子（Markdown + `images/` ZIP）、帖子图片（整帖 PNG 卡片）
- 图片失败时保留网络地址并报告失败数量，不静默丢失内容
- 帖子图片卡片为自绘白底卡片（作者头像、昵称、@handle、正文、原图与来源水印），不使用 X 官方 logo 或品牌配色

## 技术约定

- Chrome Extension Manifest V3
- TypeScript + Vite，UI 使用原生 DOM API
- Content Script 负责识别、提取、注入 Shadow DOM 快捷入口，以及 Canvas 绘制整帖图片卡片
- Background 负责跨域图片获取、ZIP 打包、PNG 下载和浏览器下载
- Chrome `commands` 快捷键由 Background 路由到当前标签页，并复用 Content Script 的保存流程
- Popup 负责偏好设置、导出触发和状态反馈
- `chrome.storage.local` 只保存导出格式偏好 `exportFormat`（`markdown` / `archive` / `image`，读取时归一化，兼容旧 `downloadImages`）
- 页面按钮、快捷键与 Popup 必须使用同一保存函数，并阻止并发重复导出
- 所有解析和归档均在用户浏览器本地完成

## 目录约定

- `src/content/`：X 页面识别、帖子定位与提取，整帖图片卡片渲染
- `src/background/`：图片下载、ZIP 归档、PNG 下载和文件下载
- `src/core/`：领域类型、导出偏好、Markdown、纯文本与文件名规则
- `src/popup/`：扩展弹窗
- `public/icons/`：扩展图标母版及 16/32/48/128 像素 PNG，不使用平台官方商标
- `site/`：Chrome Web Store 使用的公开首页、支持页和隐私政策静态站点，不加载第三方脚本或统计服务
- `.github/workflows/`：GitHub Pages 自动部署流程
- `tests/`：与核心源码对应的单元测试
- `dist/`：构建产物，不提交 Git

## 质量门槛

- 修改后运行 `npm test` 和 `npm run build`
- UI 必须有加载、成功、不支持、进行中和失败状态
- 文件名兼容 Windows 和 macOS
- 页面入口使用 Shadow DOM，支持键盘焦点和 reduced motion
- 不记录或上传帖子、Cookie、Token 或浏览历史
- 公开站点必须提供可直接访问的 `/`、`/support/` 和 `/privacy/`，法律说明与扩展真实行为一致
- 提交前检查最终差异，只提交当前任务文件

## Git 约定

- Commit message 使用简洁英文
- 不自动 push
- 不提交 `node_modules/`、`dist/`、日志和编辑器配置
