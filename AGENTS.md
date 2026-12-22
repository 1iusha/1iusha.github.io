# 课程阅读页

新建或维护讲义时，默认参考本站 `discrete-math/`，优先保留用户明确提出的例外。网页使用浅薄荷色几何封面、青绿主色、宋体标题和浅色细分隔线。宽屏目录在左，工具在右，窄屏工具在前，正文支持深色模式。

1. 读取 [ppt2notes 工作流](https://github.com/1iusha/ppt2notes/blob/main/SKILL.md) 和 [内容格式与验收要求](https://github.com/1iusha/ppt2notes/blob/main/references/reader.md)。即使没有自动技能加载功能，也可直接使用该仓库的模板与 Python 脚本。
2. 用源讲义填充 `templates/notes.html`，执行 `scripts/build.py` 生成 PDF 和静态目录。使用该仓库的 `assets/reader/`，无需从截图推测样式。勿复制课程专有内容、旧的存储键或首页里的排版代码。
3. 在站外的临时目录运行 `scripts/check_reader.py`，检查 PDF 逐页标题、公式、课件来源、六种宽度、深浅色、搜索、自测与本地进度。新课使用独立 slug，保留其他课程、首页入口与已有深链接。
4. 仅在用户要求部署时发布。只拷贝目标目录的 index.html、style.css、reader.js、mark.svg、surface.svg 和 notes.pdf。检查互链、部署结果与线上 PDF。不要把验证截图、课件原件或答题数据放进站点。
