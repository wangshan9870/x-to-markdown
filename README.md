# X to Markdown

<img src="./public/icons/icon-128.png" alt="X to Markdown 图标" width="96">

将你有权访问的单条 X 帖子保存为 Markdown，方便个人阅读、研究和知识整理。

- [产品首页](https://wangshan9870.github.io/x-to-markdown/)
- [使用支持](https://wangshan9870.github.io/x-to-markdown/support/)
- [隐私政策](https://wangshan9870.github.io/x-to-markdown/privacy/)

X to Markdown 是本地优先的 Chrome 扩展：不需要账号、后端或数据库，帖子解析、图片下载和归档均在你的浏览器中完成。

> [!IMPORTANT]
> 本项目是格式转换工具，不提供帖子内容，也不代表用户取得了帖子的复制、传播、改编、训练或商业使用授权。请仅处理你有权访问和使用的内容。

## 功能

- 根据当前 URL 精确识别单条帖子，避免误存回复或推荐内容
- 提取作者、用户名、发布时间、正文、来源、头像和帖子图片
- 导出设置支持三种格式：Markdown（保留网络图片）、完整帖子（.md + `images/` ZIP）、帖子图片（整帖 PNG 卡片）
- 帖子图片卡片：白底卡片，含作者头像、昵称、@handle、正文、原图与来源水印，适合直接分享
- 个别图片失败时保留网络地址并显示失败数量
- 在帖子页面右下角提供快捷保存入口
- 支持 `Alt+Shift+X` 快捷键直接保存当前帖子
- 所有处理均在本地完成，不上传帖子内容

当前版本不提供时间线批量抓取、自动遍历、登录或付费绕过、私密内容解锁、视频下载及访问控制规避能力。

## 快捷键

在 X 帖子详情页按 `Alt+Shift+X`，可以直接触发与右下角“存”按钮相同的保存流程。快捷键会沿用 Popup 中的导出格式偏好。

如需修改快捷键，请打开 `chrome://extensions/shortcuts`。如果扩展刚更新但当前帖子页尚未刷新，快捷保存会通过扩展图标提示刷新页面后重试。

当前版本：`v0.3.0`。

## 安装

需要 Node.js 20 或更高版本。

```bash
npm install
npm test
npm run build
```

打开 `chrome://extensions`，开启开发者模式，点击“加载已解压的扩展程序”，选择生成的 `dist` 目录。

打开 `x.com/{username}/status/{id}` 或旧版 `twitter.com` 帖子详情页。你可以在扩展 Popup 的导出设置中切换格式（Markdown / 完整帖子 / 帖子图片），也可以使用页面右下角的“存”按钮。快捷按钮会沿用 Popup 中保存的导出格式偏好。

## ZIP 结构

```text
username-statusId.zip
├── username-statusId.md
└── images/
    ├── 001.jpg
    └── 002.png
```

## 权限和隐私

- `activeTab`：读取用户当前主动打开的帖子。
- `downloads`：把 Markdown 或 ZIP 保存到本地。
- `storage`：只保存导出格式的本地偏好。
- `x.com` 和 `twitter.com`：识别、读取当前帖子。
- `pbs.twimg.com`：仅在用户选择图片归档后获取帖子图片。

项目不设置服务器，不收集账号、Cookie、Token、浏览历史或导出内容。导出 Markdown 若保留远程图片，阅读器打开文件时仍可能向 X 图片服务器发起请求。

Chrome Web Store 上架材料：

- [商店名称、摘要、详细描述和审核说明](./docs/store/listing-zh-CN.md)
- [隐私政策](./docs/legal/privacy-policy-zh-CN.md)
- [使用条款](./docs/legal/terms-of-use-zh-CN.md)

## 合规使用

- 仅保存你能够正常访问且有权使用的帖子；
- 保留作者、用户名和来源链接；
- 未经权利人许可，不公开转载、再次分发、出售或建立商业内容库；
- 不将导出内容用于超出授权范围的 AI 训练、微调、数据集或 RAG；
- 不绕过登录、付费、频率限制、技术保护措施或平台访问控制；
- 遵守所在地法律、权利人的授权条件及 X 适用的服务条款和开发者政策。

个人保存不等于获得公开传播或商业使用授权。如涉及组织共享、商业产品、批量处理、AI 数据集或跨境传输，请先取得必要授权并咨询专业法律人士。

## 商标声明

X、Twitter 及相关名称、商标和标识归其各自权利人所有。本项目是独立开源项目，与 X Corp. 不存在隶属、合作、授权、认可或背书关系；项目名称仅用于说明兼容对象。

## 免责声明

项目按“现状”提供。X 的页面结构可能随时变化，本项目不保证持续兼容，也不保证导出结果完整、准确或适合特定用途。维护者不对用户保存或使用第三方内容作出授权，也不为具体行为提供法律意见。

## 开发结构

```text
src/content/     页面识别、帖子定位、快捷入口和整帖图片卡片
src/background/  图片下载、ZIP、PNG 和浏览器下载
src/core/        导出偏好、Markdown、纯文本与文件名规则
src/popup/       扩展弹窗（导出设置）
tests/           单元测试
```

## 交流与反馈

欢迎添加我的微信，交流插件使用、开发和知识管理。添加时请备注 `X to Markdown`，方便我识别来意。

<img src="./public/wechat.jpg" alt="作者王帅的微信二维码" width="280">

功能缺陷和可复现的问题仍建议提交 Issue，便于公开跟踪和帮助其他使用者。涉及权利或隐私的问题，请勿通过微信发送身份证件、访问凭据等敏感材料。

## License

项目源代码采用 [MIT License](./LICENSE) 开源。

该许可证仅覆盖项目作者提供的源码和原创材料，不适用于用户通过本工具访问或导出的第三方帖子、图片、商标及其他内容；这些内容的权利仍归各自权利人所有。

## 致谢

感谢 [Linux.do](https://linux.do/) 社区的支持与反馈。
