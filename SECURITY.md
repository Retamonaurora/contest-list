# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `1.x` (main) | :white_check_mark: Active |

## Reporting a Vulnerability or Secret Exposure

**赛脉 · HackRadar** 是一个纯静态前端 + GitHub Actions 离线数据管道项目。如果你发现以下安全问题：

- 网站存在 XSS、开放重定向、恶意 URL 注入或依赖安全漏洞；
- GitHub Actions 工作流（例如 `issue-add-url.yml` 或 `sync-contests.yml`）存在权限提升或命令注入风险；
- 仓库历史或数据文件中意外包含敏感凭据或明文密钥。

**请勿直接提交公开 Issue 披露利用细节。** 请通过以下方式私密反馈：

1. 优先使用 GitHub 仓库的 **Security → Advisories → Report a vulnerability**（Private Vulnerability Reporting）提交报告；
2. 若该功能未开启，请提交仅说明“需要联系维护者处理安全事宜”的简短 Issue 并 `@Retamonaurora`，切勿在公开正文附带 PoC 或任何密钥。

我们会在 **72 小时内** 确认收到并评估修复方案，修复发布后会致谢报告者（如你希望署名）。

## Contributor Secret Hygiene

- `OPENAI_API_KEY` 等环境变量仅用于本地运行 `npm run add-url` 或配置在 GitHub Actions Secrets 中。
- 严禁将 `.env` 文件、个人 Token 或任何明文 API Key 提交至代码库。
