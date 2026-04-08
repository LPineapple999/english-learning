# Data 目录说明

这个目录是资料库入口，`app_english.jsx` 会直接读取以下文件：

- `vocab.json`：词汇数据
- `reading.json`：阅读文章与题目
- `listening.json`：听力文本与题目
- `writing.json`：写作题目、模板、短语、规则
- `speaking.json`：口语题目与参考回答
- `templates/schema.template.json`：统一字段示例

## 你需要准备的资源（优先级）

1. 词汇（最高优先）
- 建议先扩到 300~500 词。
- 必填字段：`word`, `meaning`, `example`, `category`。

2. 阅读
- 每篇至少 2~4 题，题型先固定为四选一。
- 建议覆盖科技、教育、环境、社会、经济。

3. 听力
- 目前是 transcript 模式。
- 你后续可在 `listening.json` 里追加 `audioUrl` 字段接入音频。

4. 写作与口语
- 写作建议每周新增 2 题。
- 口语建议每个主题保留 `tips` 和 `sampleAnswer`。

## 建议的数据维护流程

1. 先复制 `templates/schema.template.json` 的结构。
2. 每次只新增少量数据并在页面手动验证。
3. 保持 `id` 唯一，避免覆盖旧数据。
