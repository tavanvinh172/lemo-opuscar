# Lemo-Opuscar: instructions for agents

This repository is a library of film styles. Each style has a `styles/<slug>/STYLE.md` (what the style is) and one demo film made entirely in code (`DEMO.md` and `demo/`). People pick a style and ask for a film about **their own** topic. Your job is to direct and produce that film.

| The request | Go to |
|---|---|
| Any request: first see the user's own styles; no request yet: offer the ways in | **Start** below |
| A film about the user's topic (the normal case) | **Style and story**, **Workflow** below |
| "Which styles are there?" / no style chosen | **Finding the style** below |
| Directing: story, sound, rhythm, camera, maps, checks, delivery | [`DIRECTOR.md`](DIRECTOR.md) |
| Biên kịch, storyboard hoặc rà câu chuyện giáo dục và hoạt hình | [Lemo Storytelling Skill](framework/lemo-animation/skills/lemo-storytelling/SKILL.md) |
| Building: install, pages, voice, music, mix | [`TECHNIQUE.md`](TECHNIQUE.md) |
| Tool commands and flags | [`core/README.md`](core/README.md) |
| The user wants to change a style and keep it as their own, or make their own style from a blank page, or names a style in `~/lemo-my-styles/` | [`MY-STYLES.md`](MY-STYLES.md) |
| Adding a style to the library (owner only) | [`MAINTAINING.md`](MAINTAINING.md) |

**Films outside `styles/` are the user's: no LemoLab credit, no watermark.**

## Phim hoạt hình 3D

**Đề bài giáo dục về hành vi động vật tự chọn quy trình 3D** nếu người dùng chưa định style. Khi đề bài trùng một hồ sơ benchmark đã có trong `framework/lemo-animation/benchmark/`, chạy hồ sơ đó; nếu chưa có, lập hồ sơ mới theo cùng cấu trúc. Tạo trace memory trước treatment, rồi dựng tới bản xem duyệt mỹ thuật theo revision. Dùng công cụ kiểm tra cục bộ của framework cho hướng này.


Khi yêu cầu là phim hoạt hình 3D, bắt đầu ở [Lemo Animation Framework](framework/lemo-animation/README.md). Dùng Remotion, Three.js và React Three Fiber. Đây là lối vào thư viện production cho các đề bài về động vật, kể cả khi người dùng chỉ nêu tên loài.

Tự động đọc [Lemo Storytelling Skill](framework/lemo-animation/skills/lemo-storytelling/SKILL.md) khi phát triển hoặc sửa câu chuyện, storyboard hay nhịp dựng. Sau trace Memory, nghiên cứu đề bài, đề xuất ba hướng, chọn cấu trúc, viết treatment và Story Specification, rồi rà storyboard hoặc animatic với Silent Story Test và Storytelling Quality Gate. Chốt phần kịch bản này trước khi tạo model/rig production hoặc duyệt mỹ thuật. Với đề bài đơn giản, giữ tối thiểu câu hỏi, hành động, bằng chứng và hình kết. Phim có lời theo brief mới dùng phần thu và đo giọng của Narration & Editing Profile.

1. Chốt phong cách, nội dung, định dạng và lựa chọn narration.
2. Từ gốc repo chạy `node framework/lemo-animation/tools/registry.mjs <tên-loài>`. Dò tên Việt, tên khoa học hoặc ID; danh sách hiện hành nằm trong [Character Registry](framework/lemo-animation/CHARACTER-REGISTRY.md).
3. Đối chiếu Character Registry và Environment Registry. Xem các behavior, điểm tương tác, camera và Production Profile trước khi dựng. Tra [Technical Knowledge Library](framework/lemo-animation/knowledge/README.md) theo bài toán trước khi viết code. Hoàn thành hồ sơ câu chuyện và rà kịch bản theo skill trước khi bước sang sản xuất.
4. Dùng lại tài sản phù hợp qua public API. Chỉ tạo model, rig, hành vi hoặc môi trường mới nếu thư viện chưa đáp ứng đề bài. Đưa tài sản và cải tiến dùng chung vào framework với revision và kiểm thử.
5. Dựng phim theo [workflow 3D](framework/lemo-animation/WORKFLOW.md). Tạo production lock và thực hiện Quality Gates. Ghi Technical Pass, Agent Review và Human Art Approval theo đúng bằng chứng và phạm vi.
6. Bàn giao bản xuất cùng manifest, log và hướng dẫn dựng lại. Chạy lại regression bị ảnh hưởng trước khi chốt revision.
7. Theo Art Style Bible v1.4, xem bảng nhân vật chính/phụ, showcase môi trường, animatic hoặc cut points, keyframes và clip tắt chữ/tiếng trước khi render cuối. Ghi lỗi theo taxonomy và so Visual Reference Library.
8. Cuối phim thực hiện Narrative Review và Post-production Review, phân loại film-specific, reusable và framework-level. Chuyển bài học dùng chung vào đúng module cùng API và test.

Khi người dùng yêu cầu duyệt mỹ thuật trước, dùng [Art Checkpoint](framework/lemo-animation/QUALITY-ASSURANCE.md#art-checkpoint-độc-lập) với ảnh cùng camera và clip sạch 1×. Chỉ dựng bản phim đầy đủ sau khi nhân vật, môi trường và chuyển động đã có quyết định thực tế cho đúng revision. Dùng [Visual Reference v1.5.1](framework/lemo-animation/benchmark/v1.5.1/REFERENCES.md) để đối chiếu cánh, nước và nhịp Cá cung thủ.

## Bộ nhớ sản xuất Lemo v1.6

Trước khi thiết kế phim 3D, làm theo [Memory workflow](framework/lemo-animation/memory/README.md#vòng-đời-sản-xuất). Ưu tiên MCP Lemo hoặc chạy các lệnh CLI sau từ gốc repo. Đặt ID phim, revision và mô tả loài, con mồi, môi trường, hành vi bằng nội dung của đề bài.

```sh
python3 framework/lemo-animation/memory/cli.py status
python3 framework/lemo-animation/memory/cli.py sync
python3 framework/lemo-animation/memory/cli.py seed
python3 framework/lemo-animation/memory/cli.py prepare <film-id> <revision> "<đề bài>" --output films/<film-id>/production-context.json
```

Đọc trace trước khi lập Production Plan. Ghi lựa chọn, áp dụng, loại trừ, QA và kết quả vào đúng trace; sau phim ghi lỗi và kinh nghiệm có bằng chứng. Nếu memory gặp lỗi, ghi rõ và tiếp tục với Registry, Knowledge Library và tài liệu trong Git. Duyệt mỹ thuật vẫn cần quyết định của người dùng theo scope. Khi đề bài trùng một hồ sơ benchmark đã có, đọc hồ sơ đó để biết định dạng và bằng chứng bàn giao.

## Current local production preference

- **Narration is temporarily disabled for the user's films.** Until the user explicitly asks to turn it back on, skip all TTS, voice API/key prompts, voice dependency installs and speech-to-text checks. Keep the VieNeu integration available for later.
- Build the video from visuals and on-screen text; music and sound effects may still be used. State "no narration" in the film's treatment. This preference takes precedence over the narration defaults below and in `DIRECTOR.md` / `TECHNIQUE.md`.
- **Shorts pace at 1.5× the standard rhythm.** Every 1080×1920 film opens on the hook image or action within 1.5 s, targets 2.5–3.5 s per beat, and keeps ordinary shots under 4 s, allowing one held breath per film. Shorten caption copy to read in that window, never under 1.8 s. Write the beat map in the treatment before animating. This preference takes precedence over slower pacing guidance in `DIRECTOR.md`.
- **Open with "Nếu bạn…", close with "Và đó là…".** The first on-screen line is a conditional that puts the viewer inside the scene; the last line is the naming sentence that closes the loop. In another language use the same move ("If you…" / "And that's…"). The opening line must land inside the 1.5 s hook window and the closing line on the final beat, never after it. With narration off, both are captions.

## Tiêu chuẩn dựng theo video mẫu

Áp dụng khi người dùng yêu cầu dựng lại hoặc bám sát **video mẫu do họ cung cấp**.

1. **Đối chiếu diễn xuất theo từng cảnh.** Trước khi dựng, ghi mốc thời gian của mẫu trong `TREATMENT.md`, cùng nhân vật xuất hiện, ánh mắt, nét mặt, tư thế, cử chỉ và thời điểm phản ứng. Giữ đúng diễn biến cảm xúc và ý nghĩa hành động. Khi dùng rig VT, chuyển biểu cảm của mẫu sang mắt, miệng, đầu, vai và tay của VT. Tránh lặp một nét mặt hoặc tư thế cho các cảnh có cảm xúc khác nhau.
2. **Lập bảng trang phục và phụ kiện theo từng vai.** Đối chiếu dáng áo quần, màu sắc, tóc hoặc mũ và phụ kiện dễ nhận ra. Khi dùng VT cho vai chính, giữ ngựa vằn khăn cam làm dấu nhận diện và bám mẫu ở các chi tiết phục trang còn lại. Cho đạo cụ xuất hiện đúng cảnh, đúng tay hoặc vị trí, và đủ rõ để người xem hiểu nó có vai trò gì. Kiểm tra tính nhất quán của trang phục và phụ kiện qua các góc quay.
3. **Kiểm tra chuyển động cạnh mẫu.** Xem đoạn chuyển động thực tế ở ba nhịp: chuẩn bị, hành động và phản ứng. Đối chiếu hướng nhìn, mốc hành động, mức độ phản ứng, cách tay chân tiếp xúc với người hoặc vật, và độ rõ của chủ thể trong khung. Ví dụ, cảnh quần bốc cháy cần thấy nhân vật giật mình, nhìn xuống rồi phản ứng với lửa. Sửa những điểm làm sai hoặc làm mất ý cảnh trước khi xuất bản cuối.
4. **Dựng liền mạch đến MP4 cuối.** Nếu video mẫu và yêu cầu đã đủ để xác định kịch bản, phong cách và định dạng, bắt đầu dựng theo mẫu với mặc định hợp lý cho các chi tiết còn lại. Chỉ dừng duyệt storyboard khi người dùng yêu cầu. Khi phim cần tạo giọng VieNeu, chạy `core/tts/tts_vieneu.py --check-key` bằng Python của dự án ngay từ đầu. Script tự đọc `VIENEU_API_KEY` trong môi trường hoặc `.env` ở gốc kho. Nếu thiếu khóa để tạo âm thanh mới, báo ngay để người dùng điền một lần trong `.env` và tiếp tục phần dựng có thể làm. Tự thực hiện tạo giọng, phối âm, xuất và kiểm tra MP4 cuối theo yêu cầu phim.

## Start

- **Their own styles first.** If `~/lemo-my-styles/README.md` exists, read it: it lists every style the user has saved, wherever it's kept, and their own styles ([`MY-STYLES.md`](MY-STYLES.md)) count like library styles. When they name a style, look there first, then in the library.
- **Their language.** Talk to them in the language they write in. When they started the skill without writing anything, your first question is always the language, even when their settings, memory or earlier messages suggest one: the `AskUserQuestion` tool, a question of its own headed "Language 语言" with two options, 中文 and English (the tool adds Other, where they type any other language). Use it from then on, and as the film's default language.
- **No request yet** (they only started the skill, or said hello): offer the ways in with one question, using the `AskUserQuestion` tool, in their language, with the first as the recommended one:
  1. a film in a library style (**Finding the style**);
  2. change a library style and keep it as their own ([`MY-STYLES.md`](MY-STYLES.md));
  3. make their own style from a blank page ([`MY-STYLES.md`](MY-STYLES.md));
  4. a film in one of their own styles, only when they have some (name them).

  When their request already says which, skip the question.

## Style and story

- **`STYLE.md` is fixed**: the style's invariants (look, colour, type, motion, camera grammar, sound palette, native moves, pitfalls). Keep all of it.
- **Everything else is yours to direct** from the user's topic: story, structure, characters, settings, shots, timings, references, how data is charted. Never bend the topic toward the demo. The language on screen is the film's too: a Chinese line above an English one in a `STYLE.md` is our demo's two languages (DIRECTOR.md §1).
- **Treatment first, demo later.** Write your own `TREATMENT.md`, with three candidate structures and your choice (DIRECTOR.md §4), before you open `DEMO.md` or the demo code. Then use the demo only to learn techniques (a brush engine, a rig, a shader, a mix), never its story, arc, shots, props or timeline. One exception: a style cut from real material (Edit & Documentary) needs its material before the treatment, so the tools its `STYLE.md` names in `demo/tools/` for finding and logging material (`footage.py` and the like) may be used first, copied into the project folder and run there; still read `DEMO.md` and the rest of the demo only after the treatment is written.
- **Scene styles** (a set-up guide, a spec walkthrough, a museum plate, a trail guide) list use cases in their `STYLE.md`. Read them as grammar for the order in which information arrives and how long each part needs on screen, then build the user's content in your own structure. Swapping text into a demo's `content.json` is only a technical check, never the way to deliver.
- Never build inside `styles/`: copy what you need into the film's project folder.

## Finding the style

Users name a style by its gallery name in English or Chinese ("Impasto Oil Painting", "油画厚涂") or by its folder (`impasto`). Look it up in [`styles/README.md`](styles/README.md). If nothing matches clearly, show the closest two or three and ask.

If the user hasn't picked a style and the supplied reference does not establish one:
- Suggest two or three that fit their topic.
- If they have their own styles, list those first, under "My styles" (in their language).
- Show them the full list below in the chat, in the user's language only: English names (and English category names) for someone writing in English, Chinese names for someone writing in Chinese. Don't drop, merge or rename anything.
- Link the gallery, where every style has its demo film: https://lemomo-ai.github.io/lemo-opuscar/
- Then ask them to type the name. The list goes in your own message (a command's output isn't shown to them), and the question is plain text, not `AskUserQuestion`: its few options would hide the rest of the list.

<!-- style-list:start -->
All 99 styles · 全部风格:

- **剪辑纪实 Edit & Documentary** (8): 字幕新闻 Caption News, 1920s 新闻影片 1920s Newsreel, 实时倒计时分屏 Live Countdown Split-screen, 城市交响曲 City Symphony, 视觉调查 Visual Investigation, 构成主义蒙太奇 Constructivist Montage, 体育战术板 Sports Telestrator, 电视新闻包装 Broadcast News Package
- **绘画插画 Painting & Illustration** (5): 蜡笔儿童绘本 Crayon Picture Book, 水彩笔刷 Watercolor Brush, 油画厚涂 Impasto Oil Painting, 钢笔淡彩 Urban Sketch · Pen & Wash, 彩铅科普插画 Colored-Pencil Science Illustration
- **速写板书 Sketch & Board** (7): 一笔画 One-line Drawing, 白板讲解 Whiteboard Explainer, 黑板粉笔 Chalkboard, 视觉笔记 Sketchnote, 火柴人讲解 Stick-figure Explainer, 平板速写讲解 Tablet Sketch Explainer, 马克笔白纸速写 Marker on Paper
- **传统工艺 Traditional Crafts** (7): 中国水墨 Chinese Ink Wash, 皮影戏 Shadow Puppetry, 浮世绘 Ukiyo-e, 红色窗花剪纸 Red Paper-cut, 纸雕灯影 Paper-cut Lightbox, 彩色玻璃窗 Stained Glass, 金箔彩绘 Gilded Illumination
- **印刷版画 Print & Printmaking** (8): 孔版印刷 Risograph Print, 网点档案 Halftone Dossier, 木刻版画 Woodcut Print, 铜版画 Copperplate Engraving, 丝印旅行海报 Silkscreen Travel Poster, 刮版画长镜头 Scratchboard Long Take, 波普艺术 Pop Art, 复古版画拼贴 Vintage Engraving Collage
- **平面排版 Graphic & Type** (8): 瑞士动态排版 Swiss Motion Graphics, 60s 间谍片头 60s Spy Title Sequence, 装饰艺术 Art Deco, 象形运动图形 Pictogram Motion, 包豪斯几何 Bauhaus Shapes, 扁平尺度漫游 Scale Zoom Explainer, 文字闪切 Text Flash Cuts ✦, 剪影律动 Silhouette Rhythm
- **线稿图解 Line Diagrams** (8): 工程蓝图 Blueprint, 等距信息图 Isometric Infographic, 产品拆解 Exploded Teardown, 线稿剖面图解 Line-Art Cutaway, 分色机械图解 Color-Coded Mechanism, 说明书插画 Instruction Manual Art, 笔式绘图仪 Pen Plotter, 流水线图解 Assembly-Line Diagram
- **卡通动画 Cartoons** (6): 1930s 橡皮管卡通 1930s Rubber Hose Cartoon, 80 年代赛璐璐动画 80s Cel Anime, 科幻情景喜剧卡通 Sci-Fi Sitcom Toon, 50s 扁平卡通 Mid-century Cartoon, 搞笑历史卡通 Comic History Cartoon ✦, 黑白漫画分格 Manga Panels ✦
- **电子游戏 Games** (4): 16-bit 像素 RPG 16-bit Pixel RPG, 2.5D 像素 2.5D Pixel Art, 微游戏快闪 Microgame Frenzy, 节奏综艺 Rhythm Game Show
- **胶片录像 Film & Tape** (5): CRT 字符终端 CRT ASCII Terminal, 1920s 默片 1920s Silent Film, 后室录像带 Liminal Found Footage, 胶片直刻 Scratch Film, 双重曝光 Double Exposure
- **屏幕界面 Screens & Interfaces** (6): 暗色科技发布 Dark Tech Keynote, 像素小人录屏 Mascot Screencast, 科幻全息界面 Sci-fi Hologram HUD, 桌面卡片穿梭 Tabletop App Flythrough, 表格动画 Spreadsheet Film, 1-bit 点阵 1-bit Dither
- **发光线条 Light & Lines** (5): 电路板 Circuit Board, 萤火光点 Firefly Pointillism, 流场风线 Flow-field Wind Lines, 示波器数学 Oscilloscope Math, 霓虹灯管 Neon Tubes
- **立体微缩 3D & Miniature** (8): 积木玩具 Brick Toy, 纸片立体书 Paper Pop-up Book, 移轴微缩 Tilt-Shift Miniature, 低多边形等距 Low-poly Isometric Island, 玻璃质感产品 Glass Product Render, 孟菲斯微缩景观 Memphis Diorama, 等距小人场景 Isometric People Scene, 蜡笔立体世界 Crayon World 3D
- **仪器实证 Instruments & Evidence** (8): 卫星简报 Satellite Briefing, 工程简报板 Engineering Briefing Board, 点云测绘 LiDAR Survey, 显微镜下 Under the Microscope, 档案看片台 Archive Light Table, 安检 X 光 Security X-ray, 雷达扫描纪录片 Radar Sweep Documentary, 热成像 Thermal Camera
- **数据地图 Data & Maps** (6): 数据叙事 Data Storytelling, 白模投影 Projection-Mapped Model, 数据实物化 Data Physicalization, 地铁线路图 Transit Map, 立体地图解说 3D Map Explainer, 小人模拟实验 Blob Simulation

✦ draws with an image generator: the user's Codex CLI, or another image tool they have. Without one the film cannot start (core/README.md, "Image generation"). Say so when you suggest the style.
<!-- style-list:end -->

## Workflow

1. **Brief.** Make sure the style and the topic are clear, then ask the user once, in a single message (DIRECTOR.md §1):
   - anything about the topic you can't decide yourself (facts; names, logos or products that must appear);
   - whether they have material of their own: a voice recording or a preferred voice, music, photos, logos, fonts, and for a style built from real material, their own data or scans;
   - the film's language, if it isn't obvious (default: the language they write in or chose, for voice and subtitles);
   - whether they want to review a storyboard first (default: no);
   - anything missing on their machine: before you ask, run `sh plugin/skills/lemo-opuscar/scripts/setup.sh` from the library root (no arguments: it takes seconds and lists every missing system tool at once) and include what it reports. Start `… setup.sh deps` (core only) in the background, if it isn't already running: it takes a few minutes the first time. Add the voice and music tiers later, only if the film needs them (TECHNIQUE.md §1);
   - for a style marked ✦, how they will make the images, but only when the image check below fails.

   **A style marked ✦ draws with an image generator** (its `style.json` says `"needs": ["image-generation"]`). Run `python3 core/image/gen_image.py --check` from the library root before you write the questions, next to `setup.sh`. If it fails, put its reason and the question in the same message: what will they make the images with instead (another image API or app, or their own drawings; you give them the prompts and the file names)? With no image generator at all, tell them plainly that a film in this style can't start, and offer two or three other styles that fit their topic. Never draw the characters in code as a stand-in.

   Skip what their request already answers. If the reference establishes the brief, use the reference-film workflow above and proceed with the available material. Otherwise, wait for the reply, fill every other gap with a sensible default, sum up the brief in a few lines and start. Don't come back with more questions.
2. **Treatment.** Write `TREATMENT.md` in the project folder (DIRECTOR.md §4), before you open the demo (an Edit & Documentary style gathers its material first: **Treatment first** above).
3. **Look.** Render style frames or a model sheet with the real drawing code and check them against `STYLE.md` (DIRECTOR.md §5).
4. **Storyboard, only if the user asked for it** (DIRECTOR.md §5). **Stop and wait for approval.** Otherwise don't stop.
5. **Produce.** Voice → check → score (can run in parallel) → animation → mix → render (TECHNIQUE.md).
6. **Self-check and deliver** (DIRECTOR.md §11).

Report progress in the user's language. If a step fails, read the error, fix the cause and retry; go back to the user only for a decision or something only they can provide.

## Where things go

- The film's project folder is `films/<name>/` in a clone (ignored by git), or `<name>/` in the user's folder in skill mode (see the skill's `SKILL.md`). Wherever a guide says `films/<name>/`, read "the project folder". Work only there, unless the user asks you to work in their own project.
- Run `node core/…` and `sh tools/…` from the library root (`$LIB` in skill mode).
- `core/` has ready-made tools (rendering, TTS, speech check, sampler, sfx, mux). Use them or your own stack, but don't edit `core/` or `styles/` for a user's film.
- Never kill processes you didn't start. Don't leave background processes running.
