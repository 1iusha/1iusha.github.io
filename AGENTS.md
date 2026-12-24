# 课程阅读页

新建或维护课程网站时，读取 [ppt2web 制作步骤](https://github.com/1iusha/ppt2notes/blob/main/ppt2web/SKILL.md) 与 [网页输入和验收规则](https://github.com/1iusha/ppt2notes/blob/main/ppt2web/references/reader.md)。使用该目录下的 templates/course.html、assets/reader/ 和 scripts/build_web.py。网页直接从课件内容生成，默认不打印 PDF。

## 布局

- 容器居中，最大宽度 1120px。白色页面，主色 #087462。封面从 #e8f7f1 渐变至 #d3f0e6，圆角 22px，左侧为宋体标题与课程统计，右侧为占宽 56% 的 SVG 网格曲面。
- 宽屏目录在左，复习工具在右。正文最大宽 790px、17px 无衬线文本，段落间留白，表格用细线。800px 以下工具移到目录前，阅读目录改抽屉。手机正文 16px，表格内部滚动。
- 使用稳定的独立课程标识，保留配套视频、搜索、速查、深浅模式和本地进度。网页不提供独立自测、答题框或计时器。用户未要求附加 PDF 时，隐藏预览、下载和页码链接。仅需打印资料时直接使用 [ppt2notes](https://github.com/1iusha/ppt2notes/blob/main/SKILL.md)，不改动站点。

## 同一模板与课程来源

- 读取[三门课程的内容源稿与构建参数](https://github.com/1iusha/ppt2notes/blob/main/examples/README.md#在线阅读页)。根目录数字逻辑使用 19 页配套视频版，离散数学位于 discrete-math/，计算机系统基础位于 computer-systems/，使用 35 页精讲与标识 computer-systems-notes。配套题库单独位于 computer-systems/bank/，保留 442 页 PDF 和原标识 computer-systems。通过 --related 连接三门课程，精讲和题库相互链接。保留已发布的 PDF、课程切换链接、各节 PDF 页码和原有课程标识。
- 模型只编辑内容稿。三门课程必须运行同一版本的生成器，禁止重写首页或手改输出。相同命令追加 --check，核对首页和全部资源。对比三门课的 style.css、reader.js、mark.svg、surface.svg，四个文件都应逐字节相同。
- 更新时只替换目标课程的生成文件，不要清空根目录或覆盖其他课程。

## 检查与发布

在临时目录运行 ppt2web/scripts/check_reader.py，检查六种宽度、交互、图表、公式、来源和站内链接。仅在用户要求部署时更新对应课程子目录，保留原入口和其他课程。发布 index.html、style.css、reader.js、mark.svg、surface.svg。只在用户要求附加现有讲义时增加 notes.pdf。不要上传课件原件、草稿、截图和作答。等待部署完成，核对实际网址与可选附件。
