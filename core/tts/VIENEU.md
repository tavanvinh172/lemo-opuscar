# Giọng tiếng Việt bằng VieNeu

**Trạng thái hiện tại:** tạm bỏ lời thuyết minh khỏi quy trình làm phim theo yêu cầu người dùng. Không chạy TTS, hỏi API key hoặc kiểm tra lời đọc cho tới khi người dùng yêu cầu bật lại. Mã VieNeu được giữ để dùng sau; đây là lựa chọn của quy trình làm phim, không phải vô hiệu hóa tài khoản hoặc API VieNeu.

`tts_vieneu.py` gọi **VieNeu Cloud API** bằng API key, tạo âm thanh cho luồng dựng video hiện có. Không cần cài mô hình VieNeu trên máy hay kết nối MCP để chạy script này.

API chính thức: <https://docs.vieneu.io/docs/cloud-api/openai-compatible/>. Đặc tả: <https://docs.vieneu.io/openapi.json>.

## Cài đặt và API key

Từ gốc thư viện, nếu đã cài phần core thì không cần thêm thư viện để gọi VieNeu. Script dùng HTTP có sẵn trong Python và `numpy`, `soundfile`, `soxr` của core để xử lý WAV. Không cần thư viện `vieneu`, OpenAI SDK, Kokoro hoặc `edge-tts`.

Trong PowerShell, có thể cài riêng phần cần cho VieNeu:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Dùng **Python 3.11 trở lên** và cài bằng đúng `.venv\Scripts\python.exe -m pip`, vì `pip` hoặc `python` đứng riêng có thể trỏ sang môi trường khác. Không tạo đè `.venv` cũ bằng một phiên bản Python khác: các DLL của gói cũ có thể còn lại và pip vẫn báo đã cài đủ. Khi đổi phiên bản Python, di chuyển môi trường cũ sang một thư mục sao lưu, tạo `.venv` mới và cài lại requirements. Nếu gặp lỗi `_cffi_backend` hoặc `soxr_ext`, thông báo của script sẽ chỉ rõ Python và thư viện không import được.

**Thiết lập một lần trên máy:** mở `.env` ở gốc thư viện và điền khóa vào dòng `VIENEU_API_KEY=`. Nếu chưa có tệp, sao chép [`.env.example`](../../.env.example) thành `.env`. Git bỏ qua `.env`. Đặt khóa trực tiếp trong tệp và giữ tệp trên máy.

Kiểm tra trước khi dựng phim có lời đọc:

```powershell
.\.venv\Scripts\python.exe core/tts/tts_vieneu.py --check-key
```

Lệnh này chỉ kiểm tra khóa có trong cấu hình cục bộ và trả về mã 0 nếu đã điền. VieNeu xác thực khóa và kiểm tra hạn mức khi có yêu cầu gửi đến dịch vụ.

Script ưu tiên `VIENEU_API_KEY` của phiên chạy, sau đó đọc `.env` theo vị trí của thư viện, kể cả khi gọi script từ thư mục phim. Với một lần chạy thủ công trong terminal, script có thể hỏi khóa qua lời nhắc ẩn nếu cần tạo giọng và chưa có cấu hình. Phần lời đọc đã có đủ trong cache có thể dựng lại mà không cần khóa. Khi phải tạo giọng mới, cần Internet và tài khoản VieNeu có gói token hoạt động.

## Chọn giọng và tạo âm thanh

Liệt kê giọng v4 hiện có (không tạo âm thanh, không tốn token):

```powershell
.\.venv\Scripts\python.exe core/tts/tts_vieneu.py --list-voices
```

Không có khóa: danh sách công khai. Có khóa: gồm cả giọng nhân bản mà tài khoản được dùng. Dùng trường **`id`**, không giả định tên hiển thị luôn là id.

Ví dụ tạo âm thanh để thử tích hợp (**tốn token cho các câu chưa có trong cache**):

```powershell
.\.venv\Scripts\python.exe core/tts/tts_vieneu.py `
    core/tts/examples/vieneu-lines.json films/vieneu-check/voices --voice 'Ngọc Lan'
```

Khi sản xuất phim, đặt `lines.json` và đầu ra trong thư mục phim, ví dụ:

```powershell
.\.venv\Scripts\python.exe core/tts/tts_vieneu.py `
    films/my-film/lines.json films/my-film/voices --voice 'Ngọc Lan'
```

Trong Git Bash dùng `.venv/bin/python` sau khi chạy trình cài đặt của thư viện; trên Windows venv được tạo trực tiếp bằng Python thì dùng `.venv/Scripts/python.exe`.

`lines.json` là mảng các câu:

```json
[
  {
    "id": "intro",
    "text": "Chúng ta sẽ tìm hiểu 3 bước chính.",
    "say": "Chúng ta sẽ tìm hiểu ba bước chính.",
    "asr": "Chúng ta sẽ tìm hiểu ba bước chính.",
    "voice": "Ngọc Lan",
    "speed": 1.0
  }
]
```

- `text`: nội dung cho phụ đề.
- `say`: tùy chọn, nội dung thực sự gửi đi đọc; mặc định là `text`.
- `asr`: tùy chọn, lời đọc kỳ vọng cho công cụ kiểm tra Whisper; đặt khi `say` khác phụ đề.
- `voice`: id giọng VieNeu, có thể dùng id `clone_…`. Thứ tự chọn: từng câu → `--voice` → `VIENEU_VOICE` → giọng mặc định của dịch vụ. Chọn id cụ thể để giữ giọng nhất quán.
- `speed`: từ 0.5 đến 3.0; từng câu ghi đè `--speed`, mặc định 1.0.
- `id`: chuỗi hoặc số, duy nhất, an toàn làm tên tệp trên Windows.

Script yêu cầu engine `vieneu-v4`, WAV 24 kHz, tắt `aiRefine` và từ điển phát âm trên tài khoản để đọc theo nội dung đã chuẩn bị trong `say`. VieNeu v4 không áp dụng tham số phong cách `emotion`/`instructions`; adapter từ chối các trường này thay vì bỏ qua. Các cue được hỗ trợ như `[cười]` có thể đặt trong lời đọc; nên nghe kiểm tra và đặt `asr` phù hợp vì tiếng cười không phải một từ được đọc.

Mỗi câu có giới hạn API 50.000 ký tự. Nên dùng câu/đoạn ngắn; lời đọc dài giữ kết nối lâu và có thể vượt `--timeout` (mặc định 120 giây). Đoạn văn dài hoặc sách nói nên dùng API job riêng, ngoài phạm vi adapter từng câu này.

## Đầu ra, cache và lỗi

- `<id>.wav`: mono, 24 kHz, PCM 16-bit; khoảng lặng đầu/cuối được cắt, chừa khoảng 30 ms trước và 100 ms sau.
- `dur.json`: ánh xạ id → thời lượng giây sau khi cắt, giống `tts.py`; chỉ ghi khi toàn bộ câu hoàn tất. Manifest cũ được xóa khi bắt đầu chạy để tránh dùng thời lượng cũ sau một lần chạy lỗi.
- `.cache/vieneu/<hash>.wav`: WAV gốc đã xác thực, dùng lại theo nội dung/giọng/tốc độ và cấu hình request. Khóa API không nằm trong cache. Lần chạy lại với cache đầy đủ không cần gọi dịch vụ.

Cache hỏng: script dừng và yêu cầu `--refresh` để tạo lại. `--refresh` bỏ qua cache **cho mọi câu của lần chạy đó** và có thể tốn token lần nữa. Cache chưa hết hạn tự động; nếu giọng trên dịch vụ thay đổi và cần thu lại, chủ động dùng `--refresh`.

Script không tự thử lại POST tạo giọng: khi timeout hoặc mất kết nối, dịch vụ có thể đã xử lý/tính token. Kiểm tra dashboard VieNeu trước khi chạy lại. Các câu đã hoàn thành vẫn có trong cache. Mã thoát: 0 thành công, 1 lỗi đầu vào/khóa/quyền/âm thanh/cache, 2 lỗi mạng, giới hạn gọi hoặc dịch vụ tạm thời không khả dụng.

## Kiểm tra lời đọc và ghép vào phim

Cài `faster-whisper` khi cần kiểm tra; mô hình Whisper đa ngôn ngữ được tải ở lần chạy đầu. Hoặc dùng tier `deps voice` của trình cài đặt để cài toàn bộ bộ công cụ giọng nói.

```powershell
.\.venv\Scripts\python.exe -m pip install faster-whisper 'av<19'
.\.venv\Scripts\python.exe core/tts/asr_check.py `
    films/my-film/lines.json films/my-film/voices --lang vi --model small
```

Luôn truyền `--lang vi` để kiểm tra tiếng Việt. Chế độ tự nhận diện chỉ chọn tiếng Việt khi có chữ/dấu đặc trưng; câu ngắn như “Xin chào” có thể vẫn được nhận là tiếng Anh. So sánh tiếng Việt giữ nguyên dấu thanh, chuẩn hóa chữ hoa/thường, dấu câu và Unicode tổ hợp. Không tự quy đổi chữ số tiếng Việt; dùng `asr` như ví dụ trên. Sau đó bộ mix đọc các WAV và `dur.json` theo luồng hiện có.

## MCP

MCP tại <https://api.vieneu.io/mcp> phục vụ trợ lý tìm giọng và gọi tạo âm thanh qua công cụ hội thoại. Adapter này tích hợp **API trực tiếp vào dự án**, không tự thêm MCP vào cấu hình Codex/ChatGPT của bạn. Hai cách kết nối dùng cùng dịch vụ nhưng độc lập.

Hướng dẫn MCP chính thức: <https://docs.vieneu.io/docs/integrations/mcp/>.

## Kiểm thử không dùng API key

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s core/tts -p 'test_*.py' -v
```

Các kiểm thử giả lập HTTP và WAV, kiểm tra cache/định dạng/Unicode/lỗi mà không tạo giọng thật hay sử dụng token.
