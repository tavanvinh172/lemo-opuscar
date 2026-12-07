# Benchmark cold-start · đề bài chưa định nghĩa

Ngày đo: 2026-12-07. Chạy trên index dựng mới từ repository (`sync` + `seed`), không có record vận hành của phim nào và không có điều kiện nào viết riêng cho các đề bài dưới đây. Năm đề bài được chọn trước khi đo, ba câu có tài sản trong thư viện và hai câu chưa có.

```sh
python3 framework/lemo-animation/benchmark/v1.6/cold-start/run.py --output framework/lemo-animation/benchmark/v1.6/cold-start/results.json
```

## Số đo

| Đề bài | Loài suy ra | Thẻ kiến thức | Kỹ thuật từ tài sản | Tài sản | Khoảng trống | Kiểm soát phòng lỗi | Context | Thời gian |
| --- | --- | --- | --- | --- | --- | --- | ---: | ---: |
| Tắc kè hoa bám cành, mắt theo ruồi | không suy ra | K-06, K-02 | không | `character:la`, `character:leafFly`, 9 hành vi, 2 môi trường | không | 2 | 4.550 B | 5,2 ms |
| Rắn trườn trên cành nghiêng | serpentine | không | không | `character:mo`, 3 hành vi, 1 môi trường | không | 0 | 2 B | 5,0 ms |
| Bò cạp đi săn trên nền đá | không suy ra | không | không | `character:kep`, 8 hành vi | không | 0 | 2 B | 4,9 ms |
| Nhện nhảy vồ ruồi trên lá | không suy ra | không | không | `character:leafFly`, 5 hành vi | không | 0 | 2 B | 4,9 ms |
| Bạch tuộc đổi màu khi bám đá ngầm | không suy ra | không | không | không | không | 0 | 2 B | 4,7 ms |

Index dựng mới: 1.602 entry, 1.427 nguồn, FTS5 bật, 15 record seed từ v1.5.1.

## Độ liên quan của retrieval

- **Tắc kè hoa:** đúng nhân vật, đúng hành vi và đúng môi trường. Hai thẻ lấy được đều liên quan. Thiếu `K-05`, thẻ mô tả chính hành vi bám cành của Lá: đề bài không chứa từ khóa của chủ đề bốn chân, và `uses_technique` chỉ nối từ hành vi đã chọn nên không kéo được thẻ về.
- **Rắn:** đúng nhân vật và hành vi, nhưng không có thẻ nào. Thư viện chưa có thẻ cho loài không chân, nên kết quả rỗng là đúng dữ liệu.
- **Bò cạp:** đúng nhân vật và tám hành vi, không có thẻ và không có môi trường.
- **Nhện nhảy:** chỉ trả về ruồi Lá, tức con mồi chứ không phải kẻ săn mồi. Không có báo hiệu nào cho biết nhân vật chính bị thiếu.
- **Bạch tuộc:** trả rỗng hoàn toàn.

## Lỗi được ngăn chặn

Chỉ đề bài tắc kè nhận được kiểm soát phòng lỗi: `DEF-v151-ground-contact` và `DEF-v151-dynamic-geometry`, cùng hai kinh nghiệm verified tương ứng. Bốn đề bài còn lại không nhận được kiểm soát nào, nên với chúng bộ nhớ không ngăn được lỗi nào trong lịch sử.

## Điểm yếu đo được

1. **Khoảng trống không được báo.** Cả năm đề bài đều trả `knowledge_gaps` rỗng, kể cả nhện nhảy và bạch tuộc, nơi không có nhân vật lẫn thẻ. `compatible-character` chỉ được thêm khi đề bài suy ra được loài, nên đề bài không có từ khóa loài trong taxonomy sẽ im lặng.
2. **Loài không có trong taxonomy không được nhận ra.** "Tắc kè hoa", "bò cạp", "nhện", "bạch tuộc" không suy ra loài nào, nên không có cơ chế nào phân biệt "không có thẻ" với "không có tài sản".
3. **Kỹ thuật của tài sản bị bỏ sót khi hành vi không được chọn.** `behavior:la:walk uses_technique K-05` có trong taxonomy, nhưng đề bài chọn `observe`, `step-perch`, `settle`, `focus` nên `K-05` không về.
4. **Con mồi có thể bị trả về như nhân vật chính.** Đề bài nhện nhảy trả `character:leafFly` trong nhóm nhân vật.

## Phạm vi của lần đo này

- Đo retrieval và lập kế hoạch, không dựng phim. Vì vậy chưa có số đo chất lượng đầu ra, và không có tuyên bố nào về tốc độ: không có nhóm đối chứng trong lần chạy này.
- Thời gian là thời gian truy xuất của một lần `prepare`, không phải thời gian sản xuất.
- Context là số byte của phần thẻ kiến thức trong trace, không phải tổng token của phiên agent.
- Không sửa taxonomy hay code giữa lúc chọn đề bài và lúc đo. Các điểm yếu trên là kết quả đo, chưa được xử lý.
