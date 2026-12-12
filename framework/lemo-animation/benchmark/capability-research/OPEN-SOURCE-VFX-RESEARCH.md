# Open-source VFX research

Rà ngày 2026-12-12. Mỗi mục đọc license, README và source/example đủ để mô tả cơ chế, rồi ghi quyết định **ADOPT**, **ADAPT**, **LEARN** hoặc **REJECT**. Lemo không copy mã, không thêm runtime dependency và không đưa asset ngoài vào toolkit; manifest license ở [VFX-LICENSE-MANIFEST.json](VFX-LICENSE-MANIFEST.json).

## Tiêu chí chọn

1. Chạy được bằng frame/age truyền vào, không đọc wall clock hoặc `requestAnimationFrame`.
2. Không cần WASM, editor riêng hoặc asset nhị phân để render một frame.
3. Mô tả hiệu ứng bằng dữ liệu để model yếu chọn preset thay vì viết particle code.
4. License cho phép dùng thương mại và không buộc phải tái phân phối toàn bộ engine.
5. Có bằng chứng trực quan trong Remotion Studio mà không tạo hàng trăm video preview trong Git.

## Kết quả

### sunjiali/motion-primitives · MIT · ADAPT concept, LEARN architecture

Primitive motion cho **video do AI tạo**: entrance, flight, transition, paper-cut pack và SFX engine, kèm renderer headless-Chrome + ffmpeg. Mỗi primitive là **hàm thuần của số frame** — cùng frame, cùng hình — nên render song song và seek đều đúng. Repo không dùng React, không build step; API nhận intent (`at`, `dur`, `from`, `to`, `arc`) thay vì để model viết easing/spring.

Đây là nguồn gần bài toán Lemo nhất và xác nhận ba lựa chọn của toolkit: primitive thuần frame, composition từ khối có tên, và renderer tách khỏi authoring. Lemo **mượn ý tưởng** primitive-theo-frame và trail/fly có tham số, nhưng giữ sampler SVG riêng trong Remotion, không dùng package hay renderer của repo. [Repo](https://github.com/sunjiali/motion-primitives) · [License](https://github.com/sunjiali/motion-primitives/blob/main/LICENSE).

### Pixerate/flair · MIT · LEARN taxonomy, REJECT runtime

Catalog visual effect cho web: 787 effect (515 shader WebGL2, 239 SVG động), motion primitive, editor headless, export qua headless Chrome; `svgFrame` thuần tại timestamp và có test harness WebGL giả cho CI. Điểm đáng học là **catalog + control schema + preset** tách khỏi engine, và cách chia shader/SVG theo nhu cầu. Lemo không dùng vì 787 effect và WebGL shader là runtime nặng, không cần cho lớp juice SVG; toolkit giữ 26 preset gốc. [Repo](https://github.com/Pixerate/flair) · [License](https://github.com/Pixerate/flair/blob/main/LICENSE).

### GovinduSasanka/opus-motion-library · MIT · LEARN

Thư viện motion graphic lớn nhất cho Remotion/React: 616 motion có props JSON, 97 transition, 148 style, 33 recipe, CLI `suggest`/`render`, MCP server; mỗi motion là **hàm thuần của thời gian**, deterministic, seed cố định, không timer. Bài học trực tiếp: recipe có tên, style engine one-line, registry JSON + schema, và CLI gợi ý theo intent. Lemo đã có recipe/energy riêng và không kéo 616 motion vào bundle; chỉ đối chiếu cấu trúc catalog và cách đặt tên recipe. [Repo](https://github.com/GovinduSasanka/opus-motion-library) · [License](https://github.com/GovinduSasanka/opus-motion-library/blob/main/LICENSE).

### sochen.dev/motion · không công bố license · LEARN only

Playground 9 effect anime cho web/video: speed lines, impact frame, snap zoom, flash cut/light leak, dithered sky, grain, drifters, kinetic type. Điểm cốt lõi giống Lemo: mỗi effect là `frame(t, options)` thuần, có `seed`, có test fail nếu đọc clock/random không seed; drawing giữ "on twos" (boil 8–12 hình/giây), và `region` giới hạn hiệu ứng vào vùng cụ thể để không phủ toàn khung. Lemo học **vùng giới hạn, boil theo nhịp và seek theo frame**; không dùng code vì trang chỉ có playground, chưa có package/license công bố, và không có repo để kiểm. [Site](https://sochen.dev/motion).

### effekseer/EffekseerForWeb · MIT · REJECT runtime, LEARN semantics

Runtime JS/WASM phát file `.efkefc`, chọn backend WebGL/WebGPU, tải texture/model/audio rời. Đây là pipeline authoring mạnh nhưng kéo theo WASM, asset rời và vòng đời tài nguyên khó kiểm bằng frame hash. Lemo giữ cách **event recipe → component** và sampler thuần JS. [Repo](https://github.com/effekseer/EffekseerForWeb) · [License](https://github.com/effekseer/EffekseerForWeb/blob/master/LICENSE).

### Alchemist0823/three.quarks · MIT · LEARN

Engine particle 3D cho three.js, TypeScript, batch renderer, editor và import hệ particle Unity. Điểm đáng học là tách **định nghĩa hiệu ứng** khỏi **runtime sampling**, và cho phép xem/sửa preset trong editor. Lemo chưa cần emitter 3D tổng quát: nước đã có module riêng và phần lớn juice là lớp 2D. Không thêm package để tránh hai runtime hạt và chi phí deterministic. [Repo](https://github.com/Alchemist0823/three.quarks) · [License](https://github.com/Alchemist0823/three.quarks/blob/master/LICENSE).

### motion-canvas/motion-canvas · MIT · LEARN

Generator + editor timeline cho motion graphics, preview thời gian thực và export. Bài học là timeline/seek và preview có kiểm soát; Lemo đã có Remotion Studio và SVG sampler. Không chuyển sang framework này vì phải viết lại pipeline camera/3D. [Repo](https://github.com/motion-canvas/motion-canvas) · [License](https://github.com/motion-canvas/motion-canvas/blob/main/LICENSE).

### airbnb/lottie-web · MIT · ADAPT concept, REJECT runtime

Render animation After Effects JSON bằng SVG/canvas/HTML. Lemo **mượn ý tưởng** catalog vector khai báo và xem trước bằng JSON, nhưng không dùng Bodymovin, không yêu cầu After Effects và không nhúng engine. Preset của Lemo là mã SVG gốc, không phải file Lottie. [Repo](https://github.com/airbnb/lottie-web).

### reunono/MMFeedbacksPublic · CC BY-NC 4.0 · REJECT

Bộ feedback cho Unity, giàu taxonomy cảm giác (camera, transform, particle, âm thanh). License cấm redistribute và dùng thương mại, nên **không dùng mã**. Chỉ học cách đặt tên và phân nhóm feedback; implementation Lemo tự viết. [Repo](https://github.com/reunono/MMFeedbacksPublic) · [License section](https://github.com/reunono/MMFeedbacksPublic#license).

### oxinosa/juicee · MIT · LEARN

Game-feel cho Godot 4: 94 effect, preset một dòng (`preset_hit`, `preset_explosion`), graph editor Trigger/Split/Loop/Random, curve parameter và xử lý concurrent effect. Bài học là **preset có tên theo nghĩa** và đồ thị composition; Lemo dùng recipe + energy thay vì port GDScript. [Repo](https://github.com/oxinosa/juicee) · [License](https://github.com/oxinosa/juicee/blob/main/LICENSE).

### kezhihao/godot-game-feel-flow · MIT · LEARN

77 effect, 24 combo, spring family, shaker, sequencer, channel/event, preview trong Inspector. Điểm mạnh là **combo có tên** và channel tách nguồn phát khỏi nơi nhận. Lemo đã có recipe và `audioCues`; chưa cần sequencer/editor riêng. [Repo](https://github.com/kezhihao/godot-game-feel-flow) · [License](https://github.com/kezhihao/godot-game-feel-flow/blob/main/addons/game_feel_flow/LICENSE).

### ibelick/motion-primitives · MIT · REJECT for film

Trùng tên nhưng khác mục tiêu: bộ component UI React + Motion + Tailwind cho web interface, phụ thuộc DOM/Tailwind và tương tác người dùng, không render frame tất định. Không dùng; mục `sunjiali/motion-primitives` ở trên mới là nguồn theo đề bài. [Repo](https://github.com/ibelick/motion-primitives) · [License](https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md).

### m4bwav/game-juice · MIT · LEARN

Skill audit "juice" cho codebase game, sinh đề xuất có dẫn nguyên tắc và engine reference. Lemo dùng cùng cách tiếp cận: audit trước, chọn preset theo nghĩa, rồi mới sửa. Không dùng code vì đây là skill/checklist, không phải renderer. [Repo](https://github.com/m4bwav/game-juice).

### Kenney asset packs · CC0 · REJECT for v1

Nguồn texture/sprite CC0 hữu ích nếu sau này cần asset bitmap. Toolkit hiện vẽ bằng SVG để giữ deterministic, không cần file ngoài; giữ Kenney làm nguồn đã duyệt nếu có yêu cầu mới. [Kenney](https://kenney.nl/assets).

## Tổng hợp quyết định

| Quyết định | Dự án | Lý do |
| --- | --- | --- |
| ADAPT | sunjiali/motion-primitives, lottie-web | Primitive thuần frame; catalog vector + preview, không dùng runtime |
| LEARN | Pixerate/flair, opus-motion-library, sochen.dev/motion, three.quarks, EffekseerForWeb, motion-canvas, Juicee, Game Feel Flow, game-juice | Catalog/schema, recipe/style, vùng giới hạn và boil, kiến trúc sampling |
| REJECT | MMFeedbacks | CC BY-NC, không dùng thương mại/redistribute |
| REJECT | EffekseerForWeb, lottie-web runtime | WASM/asset/AE coupling, khó deterministic |
| REJECT | ibelick/motion-primitives | UI web, không phải render phim |
| Không dùng code | sochen.dev/motion | Không công bố license/package; chỉ học cơ chế |
| Chưa dùng | Kenney | Không cần bitmap asset ở v1 |

## Vì sao toolkit tự viết

- **Event-first**: mọi hiệu ứng phải gắn `{id,type,frame,at}`; timestamp đơn lẻ bị từ chối.
- **Data-driven**: catalog JSON + recipe; model yếu chọn ID thay vì sáng tác particle.
- **Frame-addressable**: sampler thuần; seek, random access và render song song cho cùng instance.
- **Có ngân sách**: energy profile và gate chặn spam, che caption, lingering và mask lỗi hình.
- **Không dependency mới**: giữ bundle Remotion/Three hiện tại, tránh hai engine hạt và license phức tạp.
