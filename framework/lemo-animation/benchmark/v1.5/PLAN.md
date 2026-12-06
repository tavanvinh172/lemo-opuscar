# Lemo Animation Framework v1.5 · Kế hoạch thực thi

Baseline: commit `7eb0896`, xem [Baseline Audit](BASELINE-AUDIT.md). Mục tiêu: nâng năng lực animation, tương tác, VFX và môi trường lên ngang hoặc trên Cá Cung, rồi chứng minh bằng Production Test 004 — và biến mọi kỹ thuật đã nhận thành năng lực tái dùng của framework.

## Nguyên tắc

1. Không dựng lại thứ v1.4 đã làm đúng. Nâng cấp bằng revision mới, giữ baseline khóa.
2. Mọi kỹ thuật phải đi qua: đọc mã nguồn → PoC → benchmark có đối chứng → mới tích hợp.
3. Không thêm dependency nếu PoC không vượt budget và không có lợi ích thị giác rõ.
4. Tính xác định là điều kiện tích hợp, không phải tối ưu sau: frame-based, seeded, không state tích lũy.
5. Mỗi checkpoint có bằng chứng nghiệm thu (ảnh, clip, JSON đo, test) trước khi sang bước sau.
6. Không dùng feedback “Cá Cung đẹp và mượt” như Human Art Approval cho revision khác.

## Lộ trình checkpoint

| CP | Nội dung | Đầu ra | Điều kiện ra |
| --- | --- | --- | --- |
| CP0 | Baseline Audit | [BASELINE-AUDIT.md](BASELINE-AUDIT.md); SHA, test 18/18, kiểm kê | Đã xong |
| CP1 | EXT-02/03/04 · Nghiên cứu nguồn ngoài | [RESEARCH.md](RESEARCH.md); [TRANSFER-MATRIX.md](TRANSFER-MATRIX.md) | Đã xong 2026-12-06: 10 repo, commit/license/sao, 29 kỹ thuật, chưa có PoC |
| CP2 | EXT-05 · Animation Lab (ưu tiên cao nhất) | Benchmark A (aquatic), B (adaptive/IK), C (interaction + landmark API); clip trước/sau; test liên tục vị trí–vận tốc | Hành vi nhận diện được khi tắt chữ/tiếng; seek/sequential/parallel khớp; không hồi quy phim khóa |
| CP3 | EXT-06 · Visual Lab | Benchmark D (nước/VFX), E (ba môi trường), F (loài mới), G (kể chuyện/camera); bảng trước–sau cùng camera | Cải thiện đo được, không vượt budget; silhouette và chất liệu đạt rubric ở cỡ xuất |
| CP4 | EXT-08/09 · Tích hợp | API công khai, revision mới, ví dụ, test, Technical Knowledge Library, skills, cập nhật AGENTS/CLAUDE | Test cũ + mới xanh; ví dụ chạy được; không có back-edge film→runtime |
| CP5 | Production Test 004 | Phim 60–90 s, 1080×1920, nhân vật mới, ≥2 đối tượng tương tác, clean mode, no narration | G0–G6 theo STANDARD.md; QA hình học/tiếp xúc; decode MP4; production lock |
| CP6 | EXT-10 + Bàn giao | Regression, performance report, IP record, changelog, commit | 20 mục bàn giao có đường dẫn; giới hạn được ghi rõ |

## CP1 · Nghiên cứu nguồn ngoài

Ưu tiên đọc sâu ít repo thay vì lướt nhiều:

| Nhóm | Repo | Câu hỏi nghiên cứu chính |
| --- | --- | --- |
| Giải phẫu tham số | `majidmanzarpour/threejs-procedural-animals`, `threejs-procedural-spider` | Làm sao tham số hóa anatomy để thêm loài mới mà không viết lại hình học/chuyển động? |
| IK & skinning | `sketchpunklabs/ossos`, `jsantell/THREE.IK` | Landmark, chain, foot placement, skin weights tối thiểu đủ cho stylized 3D |
| Toon & VFX | `cortiz2894/stylized-components`, three.js examples (water, particles) | Water surface, ripple, splash, outline, color ramp không cần postprocessing nặng |
| Môi trường | `brunosimon/folio-2025`, `dgreenheck/ez-tree`, `IceCreamYou/THREE.Terrain` | Vì sao hình học đơn giản vẫn có chiều sâu: art direction, lớp, scatter, ánh sáng |
| Kể chuyện | `remotion-dev/remotion`, `theatre-js/theatre`, `3b1b/manim` | Sequencing, easing, visual explanation; chỉ giữ phần tương thích frame-based |
| Skills | `CloudAI-X/threejs-skills` + tìm thêm | Đối chiếu skill nội bộ, chỉ bổ sung phần thiếu |

Quy trình mỗi repo: ghi stars/ngày/commit/license → xem demo → đọc entry point → truy vết module kỹ thuật → đọc trực tiếp hàm/shader → giải thích thuật toán → so với v1.4 → kết luận Adopt/Adapt/Reimplement/Reference/Reject.

**Ma trận chuyển giao** dùng đúng 15 cột của EXT-04: Repository · Stars · Commit · License · Source path · Function/component · Phương pháp upstream · Phương pháp Lemo · Hạn chế · Lợi ích · Rủi ro · Dependency · Tương thích Remotion · Module Lemo · Kết quả PoC · Kết luận.

## CP2 · Animation Lab (trọng tâm)

### Benchmark A · Aquatic locomotion

- Thử trên Cá Cung và Cam, không đổi model Cá Cung đã duyệt: **revision hành vi mới**, không ghi đè `archer-1.0`/`cam-1.2`.
- Nghiệm thu: tăng/giảm tốc, quay, hãm, hover, chuẩn bị, phục hồi; đuôi–thân–vây phối hợp theo pha; follow-through khi dừng.
- Đo: vị trí/vận tốc liên tục qua mốc đổi hành vi (không nhảy vị trí > ngưỡng, không đảo chiều vận tốc ngoài ý đồ), độ trôi tiếp xúc, so clip tắt chữ/tiếng.

### Benchmark B · Adaptive locomotion

- Đối tượng: Lá/Kẹp hoặc loài bốn chân mới (quyết định ở CP3-F, dùng sớm nếu chọn).
- Thử: terrain-aware, adaptive IK, foot placement, contact, gait transition, balance.
- Bắt buộc: cùng một rig chạy trên ≥3 bề mặt (cành nghiêng, đất gồ ghề, mép nước), ≥2 hướng, ≥2 tốc độ.

### Benchmark C · Actor interaction

- Xây `landmarks(id)` công khai: mouth, eyes, head, feet, claws, tail, attachment, contact.
- Xây `InteractionSequence` tái dùng: look-at, aim-at, grasp, strike, projectile, impact, fall, catch, avoidance, recovery.
- Tiêu chí: phim không import hàm nội bộ của model; timeline riêng tách khỏi cơ chế tương tác; không physics engine nếu hàm deterministic đủ.

### Tiến độ CP2

| PoC | Nội dung | Bằng chứng | Trạng thái |
| --- | --- | --- | --- |
| 01 | Landmark công khai + `InteractionSequence` | [PROOF](poc/01-landmarks/PROOF.md), [evidence](poc/01-landmarks/evidence.json) | Đạt 2026-12-06: 1.152 frame, miệng lệch 1,11e-16, tip trong cửa sổ tia lệch 5,55e-17, 4 lane pha khớp tuyệt đối |
| 02 | IK hai xương + toe curl đậu cành | [PROOF](poc/02-ik/PROOF.md), [evidence](poc/02-ik/evidence.json) | Đạt 2026-12-06: 2.880 lời giải, sai số đầu cuối 1,78e-16, bước gối 0,0107/frame, ~5 µs/lời giải |
| 03 | Tia nước / splash / giọt / gợn | [PROOF](poc/03-water/PROOF.md), [render](lab/water/render.json) | Đạt một phần 2026-12-06: tia liền + đầu tròn khép khoảng hở impact; 22 giọt seeded; gợn parity. Shader ripple chuyển sang PoC 05; chưa có splash sheet/caustic |
| 04 | Contact shadow + bảng màu ngập mặn | [PROOF](poc/04-palette/PROOF.md), [contact](poc/04-palette/evidence-contact.json), [palette](poc/04-palette/evidence.json) | Đạt 2026-12-06: studio A/B giảm 28–32 mức sáng ở quầng, vật/trời Δ=0; palette tăng salience cá +5,52 (frame 300) và +3,28 (frame 1000). Contact cho ruồi đậu lá bị che/grazing — không dùng |

### Nghiệm thu animation chung

Clip tắt chữ/âm; nhận diện hành vi bằng hình; khung trước/sau chuyển hành vi; liên tục vị trí và vận tốc; pha bộ phận; tiếp xúc/không xuyên hình; nhiều tốc độ và thời lượng; seek/sequential/parallel; không phụ thuộc frame trước.

## Quyết định sản xuất

- **Nhân vật mới cho Benchmark F và Production Test 004: Bói cá** (chim bói cá, họ Alcedinidae). Lý do: giải phẫu chim chưa có trong thư viện; đòn bẩy cho IK đậu cành, secondary motion của cánh/đuôi, camera lao xuống và VFX nước nâng cấp; tái dùng được môi trường rừng ngập mặn của phim 003. Chốt ngày 2026-12-06.

## CP3 · Visual Lab

- **D · Water & organic VFX:** thay primitive bằng (a) tia cong liên tục có tiết diện biến thiên, (b) giọt tách dọc quỹ đạo có seeded jitter, (c) splash sheet/impact burst, (d) gợn nước shader, (e) caustic dưới nước, (f) mặt nước có fresnel/glint giảm quanh tia. So trực tiếp frame 24–35 s của phim 003, cùng camera/ánh sáng/thời lượng.
- **E · Environment:** nâng ba set ngập mặn/rạn/rừng bằng contact shadow, lớp sương, scatter biến thể, vật liệu; đo độ nổi bật nhân vật. Không đổi anchor/seed của set đã khóa nếu không tạo revision.
- **F · Character modeling:** chọn loài mới có giải phẫu khác thư viện (bốn chân hoặc chim). So Procedural / SDF / Parametric / GLB / Hybrid trên silhouette, giải phẫu, rig, bề mặt, animation, thời gian sản xuất, tái dùng.
- **G · Cinematography:** hook, thứ bậc thị giác, diễn xuất, chuyển cảnh, giải thích, payoff. Mỗi cảnh phải có mục đích kể chuyện; cấm cảnh chỉ để khoe model.

### Tiến độ CP3

| Hạng mục | Nội dung | Bằng chứng | Trạng thái |
| --- | --- | --- | --- |
| D (d) | Gợn nước shader theo sự kiện | [PROOF](poc/05-ripple/PROOF.md), [evidence](poc/05-ripple/evidence-ripple.json), [render](lab/ripple/render.json) | Đạt một phần 2026-12-06: flash lúc chạm +26,76 mức sáng, crest px ×5,2; ROI kiểm soát Δ=0; thân vòng khi lan ra chỉ tương đương phim (+1,5…+4). Render hai lần trùng SHA; phim 003 không đổi |
| D (c) | Splash sheet khi vật chạm nước | [PROOF](poc/07-splash/PROOF.md), [evidence](poc/07-splash/evidence-splash.json), [render](lab/splash/render.json) | Đạt một phần 2026-12-06 (lab trung tính): mảng liền lớn nhất 8.159 → 121.056 px ở 0,125 s và 2.307 → 149.783 px ở 0,375 s; thân nước còn tới 0,917 s trong khi giọt rời hết ở 0,667 s. Độ cao không tăng (giọt đã cao hơn vành). Chưa thử trong cảnh phim 003 |
| D (e,f) | Caustic, fresnel/glint | [PROOF](poc/08-surface/PROOF.md), [evidence](poc/08-surface/evidence-surface.json), [render](lab/surface/render.json) | Đạt một phần 2026-12-06 (lab đặt chồng lên cảnh phim 003): lưới caustic chạm 32–38 % vùng overlay với ΔL tới 157, fresnel phủ 81–83 % vùng nhưng không quá ΔL 23; 6 phép đo đều cho 0 pixel đổi ngoài vùng. Fresnel ở góc thấp thành mảng sáng đều nên không dùng mặc định 0,25; chưa tương tác với mặt nước phim, chưa thử trong cảnh đã dựng |
| E | Environment depth | [PROOF](poc/09-haze/PROOF.md), [evidence](poc/09-haze/evidence-haze.json), [render](lab/haze/render.json) | Đạt một phần 2026-12-06 (lab trên cảnh phim 003): lớp sương hai dải làm đổi 4.672.146 px môi trường ở 4 frame, trong khi 0 px nhân vật, 0 px props, 0 px trời và 0 px tiền cảnh gần hơn 8,5 m đổi; sai số so với công thức p99 1,1–1,7 mức, tương quan ΔL dự đoán ↔ đo 0,988–0,995; chi phí dưới ngưỡng nhiễu |
| E | Scatter biến thể + vật liệu + độ nổi bật nhân vật | [PROOF](poc/10-scatter/PROOF.md), [evidence](poc/10-scatter/evidence-scatter.json), [render](lab/scatter/render.json) | Đạt một phần 2026-12-06: `options.variety` (clump, sizeSkew, tufts, leaves, objects) trên ba set; khoảng cách trung vị giữa các cây giảm 19–35 %, dáng lá và bảng màu tăng gấp ba; 13–33 % px môi trường đổi; 0 px đổi trong lõi nhân vật và bốn mặt nạ nhân vật trùng SHA; độ nổi bật nhân vật đổi ≤ 2,0 mức sáng. Chỉ số tông màu toàn khung gần như không đổi (số màu giảm ở 2/4 phép đo) nên lợi ích là cấu trúc, chưa phải "giàu" hơn về tông; `sizeSkew` làm cây nhỏ đi mà lab không bù density |
| F | Character modeling (Bói cá) | [PROOF](poc/06-sdf/PROOF.md), [build](poc/06-sdf/evidence-build.json), [geometry](poc/06-sdf/evidence-geometry.json), [render](lab/kingfisher/render.json) | Đạt một phần 2026-12-06: chỉ so SDF với ghép khối trên đầu tĩnh. SDF xóa hết nếp gấp ở khớp (sharpShare 0,0067→0, 0,0037→0), IoU 0,955, đổi lấy 31.736 tam giác và ~175 ms dựng; cell 0,02 quá thô cho mỏ. Chưa có rig, animation, GLB hay Hybrid đo thật — xem tiếp ở hàng F (rig) |
| F (rig) | Rig + animation đo được của Bói cá | [PROOF](poc/12-rig/PROOF.md), [evidence](poc/12-rig/evidence-rig.json), [render](lab/kingfisher-rig/render.json) | Đạt một phần 2026-12-06: bản Hybrid (đầu SDF + thân/cánh/đuôi/chân tham số) 40.812 tam giác, sáu số đo giải phẫu trong ±8% (tarsus +7,8%, mỏ −7,8%); IK không kẹp, sai số bàn chân ~6e-17, chân đứng yên trên cả hai trục cành; bốn hành vi liên tục, hover 4 Hz (6 khung/chu kỳ); render ↔ model IoU 0,96 ở hai góc; ở 230 px mắt 17,6 px, mút mỏ 3,8 px, mút ngón 2,1 px. Chưa có hành vi tương tác, môi trường, GLB/Parametric đo thật hay dùng trong phim |
| G | Cinematography | [PROOF](poc/11-cinema/PROOF.md), [evidence](poc/11-cinema/evidence-cinema.json), [render](lab/cinema/render.json) | Đạt một phần 2026-12-06 (đo trên toàn bộ 1.152 frame của phim 003): 8 cảnh, 3–8 s, 7 loại máy, 8/8 cảnh có mục đích; 7/7 cắt khai báo khớp ảnh, 0 cắt không khai báo. Hook là con mồi (ruồi đọc được từ frame 0), nhân vật chính chỉ đọc được từ 3,0 s. Cá chạm mép khung ở 95–100 % frame của ba cảnh; cảnh 6 chỉ đọc được 49 % frame và 1/3 frame cá đứng yên; độ nổi bật thấp nhất ở cảnh 7 (81,7 %). Đồ họa 5,8 % khung, 1,2 % đè lên nhân vật. Payoff giữ cá 100 % cảnh cuối, không chạm mép, ΔL +15,13 trước fade, nhưng 2 s cuối chuyển động gấp 2,5 lần trung bình phim. Kèm 15 tiêu chí rubric tham chiếu cho Test 004 (chưa được duyệt) |

## Ngân sách hiệu năng

Đo trên cùng máy Apple M5, Chromium ANGLE Metal, crf 18. Baseline phim 003: 1.152 frame MP4 mất 25,325 s ở concurrency 6; 12 frame neo cho SHA ba chế độ. Budget tạm thời, chốt lại sau lần đo CP2:

| Hạng mục | Ngân sách đề xuất |
| --- | --- |
| Bundle lạnh | ≤ 60 s |
| MP4 60–90 s (1.440–2.160 frame) | ≤ 70 s @ concurrency 6, crf 18 |
| Một frame neo (still) | ≤ 4 s, không tăng quá 25% so baseline cùng frame |
| Bộ nhớ mỗi worker | ≤ 4 GB |
| Nhân vật mới | ≤ 150k tam giác thân; silhouette đạt ở 230 px |
| Scene | ≤ 500 draw call; foliage vẫn dùng instanced, cap hiện tại |
| Xác định | SHA bằng nhau giữa direct/sequential/parallel tại ≥ 12 mốc phim, ≥ 3 mốc lab |
| Regression | 18 test cũ + test mới xanh; phim khóa render lại khớp SHA trong cùng môi trường |

Không tuyên bố “mượt hơn” dựa trên FPS hay thời gian render. Mượt được chứng minh bằng clip, liên tục vận tốc và mốc pha.

## Technical Knowledge Library & Agent Skills

Tạo `framework/lemo-animation/knowledge/` với thẻ tra cứu theo bài toán (tạo cá, bốn chân, chim, chân khớp, cây, môi trường nước, hiệu ứng nước, tương tác hai nhân vật, camera điện ảnh, đồ họa giải thích). Mỗi thẻ: vấn đề → API/module → ví dụ chạy được → test bảo vệ → lỗi thường gặp → nguồn tham khảo + license.

Cập nhật `skills/vt-character-production` và `skills/vt-character-review` để agent mới tra thư viện trước khi viết code. Cập nhật `AGENTS.md`/`CLAUDE.md` (nếu có) với bước tra cứu bắt buộc.

## IP & license

Với từng repo: lưu nguồn, commit, license, phần mã đọc/điều chỉnh, attribution, điều kiện phân phối. Kiểm riêng cho code, model, texture, shader, font, HDRI, audio. Không sao chép thiết kế nhân vật/thế giới độc quyền; chỉ học kỹ thuật để xây bản sắc Lemo/VT Clips.

## Production Test 004

- 60–90 s, Shorts 1080×1920, 24 fps, **no narration** theo cấu hình hiện hành; âm nhạc/tiếng động được phép.
- Chủ đề động vật có hành vi sinh học thú vị; ≥1 nhân vật mới khác giải phẫu thư viện; ≥2 đối tượng tương tác; chuỗi anticipation → action → reaction → recovery; môi trường dùng kỹ thuật đã nghiên cứu; camera phục vụ hành động; hook và payoff; clean mode; bằng chứng kỹ thuật upstream đã chuyển giao.
- Quy trình: treatment ba phương án → chốt → animatic/cut points → keyframes → clip tắt chữ/tiếng → render → QA → production lock.
- Đo so với Cá Cung: tạo hình, animation, tương tác, môi trường, kể chuyện, thời gian sản xuất/render, số vòng sửa, lỗi agent tự phát hiện, lỗi người dùng phải sửa, tài sản tái dùng, kỹ thuật mới.

### Tiến độ CP5

| Hạng mục | Nội dung | Bằng chứng | Trạng thái |
| --- | --- | --- | --- |
| Treatment | Ba cách kể, chọn cách 1, bảng 8 cảnh, ba đối tượng tương tác, 72 s / 1.728 frame, no narration | [TREATMENT](../../../../films/boi-ca/TREATMENT.md) | Đã viết 2026-12-06 |
| Điều kiện framework | `boi-1.3` (baseline `boi-1.1`): thêm `gaze` giữ hướng mỏ qua ranh giới cue, quay mình trên không khi đáp ngược hướng (`fly.startYaw/endYaw`), liền mạch rời cành – bám lại, `fly`/`beat`/`swallow`, `params.clock`, `settle` giữ bàn chân khi thân nghiêng | `runtime/characters/kingfisher/behaviors.mjs`, `runtime/characters/revisions.json` | Xong 2026-12-06 |
| Test | 2 test mới so với CP5 trước đó (quay mình trên không khi đáp ngược hướng, `gaze` giữ hướng mỏ qua ranh giới cue); 13 test của CP4/`boi-1.1` giữ nguyên | `tests/kingfisher.test.mjs` | 15/15 test của Bói, bộ 78/78 pass (đo lại 2026-12-07) |
| Không hồi quy `boi-1.0` | Render lại **cả 12** still của lab rig bằng `boi-1.3`: `RigSheet`, `RigPerchSide/Front/Top/ThreeQuarter`, `RigDiveSide/ThreeQuarter`, `RigHoverSide/ThreeQuarter/Top`, `RigMaskSide/ThreeQuarter` | sha256 trùng [render.json](lab/kingfisher-rig/render.json) | Trùng byte-for-byte 12/12, 2026-12-06 |
| Dựng phim | Timeline, `production.json`, 14 shot, render 1.728 frame, media QA, 8 bảng ảnh, visual review, lock | [films/boi-ca/](../../../../films/boi-ca/README.md) | Xong 2026-12-07: `technical: pass`, `agentReview: reviewed`, Human Art Approval **pending** |


## Ánh xạ 20 mục bàn giao

| # | Mục | Nơi lưu |
| --- | --- | --- |
| 1 | Baseline Audit | `benchmark/v1.5/BASELINE-AUDIT.md` |
| 2 | External Research Report | `benchmark/v1.5/RESEARCH.md` |
| 3 | Technology Transfer Matrix | `benchmark/v1.5/TRANSFER-MATRIX.md` |
| 4 | Danh sách source đã đọc | trong RESEARCH.md |
| 5 | PoC được chọn | `benchmark/v1.5/poc/` |
| 6 | Benchmark Lab | `benchmark/v1.5/lab/` |
| 7 | Ảnh/video trước–sau | `benchmark/v1.5/lab/` + `DELIVERY-v1.5.md` |
| 8–9 | Kỹ thuật tích hợp / loại | TRANSFER-MATRIX.md + CHANGELOG |
| 10 | Mã nguồn v1.5 | `runtime/`, revision mới |
| 11 | Knowledge Library | `knowledge/` |
| 12 | Agent Skills | `skills/` |
| 13 | Visual Reference Library | `benchmark/v1.5/` |
| 14 | Production Test 004 | `films/<slug>/` |
| 15–18 | Visual/Geometry QA, Regression, Performance | `films/<slug>/QA.md`, `benchmark/v1.5/` |
| 19 | Production Learning Loop | `PRODUCTION-LEARNING-v1.5.md` |
| 20 | Changelog + commit | `CHANGELOG.md` |

## Bước tiếp theo ngay

1. CP4 — còn lại: tách `analyze.mjs` của PoC 11 thành công cụ đo dùng lại được **nếu** Test 004 dùng nó; hiện bộ phân tích còn đọc timeline của phim 003 và thư mục chuỗi frame cố định. Đã xong: `API.md` (Bói cá), hai ví dụ chạy được, `aliases` trong registry, `CHARACTER-REGISTRY.md`, 78/78 test (72 của CP4 + 6 của `boi-1.1`/`boi-1.3`), `knowledge/` (11 thẻ + chỉ mục), hai skill, `AGENTS.md`/`CLAUDE.md` và `README.md` framework.
2. CP5 — **xong phần dựng phim**: `films/boi-ca/` đã có timeline, `production.json`, 14 shot, MP4 72 s, clip sạch, 8 bảng ảnh, geometry QA, media QA, visual review và khóa nguồn `18caf8ff…`; `validate-production.mjs` trả `technical: pass`, `agentReview: reviewed`, `humanArtApproval: pending`. Còn lại của CP5: (a) người dùng duyệt rubric R1–R15 của PoC 11 trước khi nó thành cổng nghiệm thu; (b) **Human Art Approval** cho `boi-ca-1.0` — hiện chưa có, không được coi là đã duyệt; (c) hai lỗi framework còn mở (BOI-06: 36 mặt diện tích bằng 0 ở gốc cánh gập; BOI-07: tầm chân 0,2866 vượt giới hạn hai xương 0,285) phải sửa ở tầng framework kèm test, không sửa báo cáo.
3. CP6 — hồi quy, báo cáo hiệu năng, hồ sơ IP, changelog, 20 mục bàn giao; chỉ commit khi người dùng yêu cầu.
