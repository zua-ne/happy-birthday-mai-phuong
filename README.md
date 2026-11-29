# 🎁 Happy Birthday — Nguyễn Thị Mai Phương

Website chúc mừng sinh nhật được làm riêng cho Mai Phương: hộp quà bí mật, tên phát sáng xuất hiện từng chữ, sticker ảnh biết “nói mớ”, lời chúc bay khắp màn hình, bánh kem thổi nến (có thể thổi bằng micro), góc ảnh Polaroid, lá thư bí mật và bản nhạc Happy Birthday được phối **từ chính âm thanh trong video**.

Chỉ dùng HTML + CSS + JavaScript thuần: không cần backend, không cần đăng nhập, không dùng API trả phí.

---

## 📁 Cấu trúc thư mục

```
SinhNhat-MaiPhuong/
├── index.html                         # Trang chính
├── css/style.css                      # Giao diện, hiệu ứng CSS
├── js/main.js                         # Tương tác: hộp quà, pháo giấy, lời chúc, nhạc, bánh, thư…
├── images/
│   ├── photo-1.webp, photo-2.webp     # Hai ảnh gốc (đã nén, giữ nguyên nội dung)
│   └── face-1.webp, face-2.webp       # Ảnh cắt khuôn mặt dùng làm sticker
├── audio/
│   ├── am-thanh-goc-tu-video.m4a      # Âm thanh gốc tách thẳng từ video (copy luồng AAC, không nén lại)
│   └── happy-birthday-mai-phuong.mp3  # Bản Happy Birthday phối từ âm thanh gốc (36,7 giây, phát lặp)
├── tools/                             # Script Python đã dùng để xử lý âm thanh (tham khảo)
│   ├── analyze_source.py
│   ├── compose_happy_birthday.py
│   └── verify_pitch.py
└── README.md
```

---

## ▶️ Chạy thử trên máy

**Cách 1 — mở trực tiếp:** nhấp đúp `index.html`. Mọi thứ đều chạy, trừ tính năng *thổi nến bằng micro* (trình duyệt chỉ cho dùng micro trên `https://` hoặc `localhost`).

**Cách 2 — chạy server nhỏ (đầy đủ tính năng, kể cả micro):**

```powershell
cd SinhNhat-MaiPhuong
python -m http.server 8000
```

Sau đó mở `http://localhost:8000`.

> Font chữ (Baloo 2, Quicksand, Dancing Script) tải từ Google Fonts. Khi không có mạng, trang vẫn hiển thị bằng font hệ thống.

---

## 🌐 Đưa lên mạng để gửi link

### GitHub Pages
1. Tạo repository mới trên GitHub (ví dụ `happy-birthday-mai-phuong`).
2. Tải **toàn bộ nội dung bên trong** thư mục `SinhNhat-MaiPhuong` lên (để `index.html` nằm ở gốc repo).
3. Vào **Settings → Pages → Build and deployment**, chọn *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`, bấm **Save**.
4. Đợi 1–2 phút, link sẽ có dạng `https://<tên-tài-khoản>.github.io/happy-birthday-mai-phuong/`.

### Netlify
1. Vào <https://app.netlify.com/drop>.
2. Kéo thả cả thư mục `SinhNhat-MaiPhuong` vào trang.
3. Netlify trả về link ngay lập tức (có thể đổi tên site trong *Site configuration*).

### Vercel
1. Đưa thư mục lên một repo GitHub như trên.
2. Vào <https://vercel.com/new>, chọn repo → *Framework Preset*: **Other** → **Deploy**.
3. Hoặc dùng CLI: `npx vercel` ngay trong thư mục.

Cả ba đều chạy qua `https://`, nên tính năng thổi nến bằng micro sẽ hoạt động.

---

## 🎵 Bản nhạc được làm như thế nào

Video gốc chỉ có hình nền trắng, còn âm thanh dài 16,3 giây. Phân tích bằng Librosa cho thấy đó là **một tiếng rè/ngáy trầm liên tục** (năng lượng tập trung ở 100–300 Hz, chu kỳ dao động khoảng 97–145 Hz) cùng **một nhịp “thở” lặp lại khoảng 4 giây** ở dải cao (2–8 kHz). Âm thanh này **không có cao độ ổn định**, nên không thể chỉ đổi tông mà vẫn nghe ra giai điệu.

Quy trình (`tools/compose_happy_birthday.py`):

1. **Trích xuất** âm thanh từ video bằng FFmpeg (mono, 44,1 kHz).
2. **Làm sạch nhẹ:** lọc thông cao 55 Hz, thông thấp 11 kHz, trừ phổ nhẹ để bớt tiếng nền mà vẫn giữ chất âm.
3. **Cắt 8 mẫu âm thanh** (mỗi mẫu 1,4 giây) ở những đoạn có tính chu kỳ rõ nhất và ở đỉnh nhịp thở, tức là đoạn dễ nhận ra nhất.
4. **Đổi cao độ từng mẫu** tới đúng nốt nhạc bằng `librosa.effects.pitch_shift` (phase vocoder + resample soxr_hq), lấy ~98 Hz làm cao độ gốc. Mức đổi từ +12 đến +24 bán cung.
5. **Định hình cao độ:** mẫu đã đổi tông được cho qua bộ cộng hưởng lược (comb filter) chỉnh đúng tần số nốt. Nhờ vậy chính tiếng rè trong video “ngân” ra nốt nhạc nhưng vẫn giữ được kết cấu gốc. Mỗi nốt trộn 40% tín hiệu đã đổi tông nguyên bản với phần đã cộng hưởng.
6. **Sắp xếp giai điệu Happy Birthday to You** (Đô trưởng, nhịp 3/4, 100 BPM, 25 nốt), luân phiên các mẫu để nghe tự nhiên.
7. **Phối khí:**
   - *Intro:* 2,6 giây tiếng gốc đã làm sạch, để người nghe nhận ra nguồn âm trước.
   - *Lượt 1:* giai điệu từ âm thanh gốc + đệm hợp âm rất nhẹ.
   - *Lượt 2:* thêm bè quãng tám (cũng từ âm thanh gốc), trống kick cắt từ tiếng rè gốc hạ tông, hi-hat cắt từ tiếng thở gốc.
   - *Kết:* một đoạn tiếng gốc nhỏ dần.
   - Chỉ bass sine và pad tam giác là tổng hợp, để ở âm lượng thấp làm nền. **Giai điệu chính hoàn toàn đến từ âm thanh trong video.**
8. **Master:** limiter mềm, RMS khoảng −17 dBFS, đỉnh −1 dBFS, xuất MP3 160 kbps.

**Kiểm tra (`tools/verify_pitch.py`):** dùng pYIN dò cao độ của từng nốt trong track giai điệu: **49/50 nốt lệch dưới 35 cent** so với nốt chuẩn (đa số chỉ lệch −3 cent). Nốt duy nhất bị báo lệch là nốt Sol cao ở lượt 2, nơi bè quãng tám bên dưới khiến bộ dò nhận nhầm quãng tám, không phải nốt sai.

Không dùng giọng hát, không dùng giọng AI, không phát nguyên âm thanh gốc thay cho nhạc, và không ghép lên một bản Happy Birthday có sẵn.

---

## 🎛️ Tính năng chính

| Phần | Mô tả |
|---|---|
| Hộp quà mở đầu | Rung nhẹ, phát sáng. Nhấn “Mở quà ngay” thì nắp bay lên, tia sáng xoay, pháo giấy và bóng bay xuất hiện, **nhạc bắt đầu phát** (đúng lúc nhấn nên trình duyệt không chặn). |
| Tên phát sáng | Từng chữ của “NGUYỄN THỊ MAI PHƯƠNG” bật ra lần lượt, chuyển màu liên tục, có viền sáng. |
| Sticker ảnh | Hai ảnh tròn viền trắng, có mũ sinh nhật / vương miện và chữ Zzz bay. Di chuột hoặc chạm vào thì ảnh lắc, phóng to và hiện lời thoại hài hước. |
| Lời chúc bay | 15 lời chúc trong bong bóng / đám mây / nhãn, bay lên, bay ngang hoặc lơ lửng. Lời chúc **tự ẩn khi đi qua tên, ảnh, nút bấm và các khung nội dung**. Nhấn vào thì nổ bong bóng kèm tim. |
| Trình phát nhạc | Nút phát/tạm dừng, thanh âm lượng, nốt nhạc bay lên khi đang phát, phát lặp. |
| Bánh kem | Nến có lửa lung linh. “Thổi nến” làm nến tắt có khói, rồi pháo hoa, tim và sao bay lên, kèm lời chúc. Có “Thổi bằng micro” (tự giảm nhạc khi nghe) và “Thắp lại nến”. |
| Góc ảnh | Hai khung Polaroid nghiêng, băng dính, sticker mặt trăng / Zzz / pin / tim. Nhấn vào để xem ảnh lớn (Esc hoặc nút × để đóng). |
| Lá thư | Phong thư xanh mở nắp, tờ thư hiện ra với vệt sáng, từng đoạn chữ xuất hiện lần lượt kèm tim. |
| Nhận thêm lời chúc | Mỗi lần nhấn hiện một lời chúc ngẫu nhiên, luân phiên pháo giấy, tim và pháo hoa. |

**Hiệu năng:** pháo giấy vẽ bằng một canvas duy nhất (giới hạn số hạt, giảm trên điện thoại), animation dùng `transform/opacity`, dừng khi tab bị ẩn, tôn trọng `prefers-reduced-motion`.

---

## ⚠️ Lưu ý / giới hạn

- **iPhone/iPad (Safari):** iOS không cho trang web chỉnh âm lượng bằng code, nên thanh âm lượng không có tác dụng trên iOS. Hãy dùng nút âm lượng của máy; nút phát/tạm dừng vẫn hoạt động bình thường.
- **Thổi bằng micro** cần `https://` hoặc `localhost` và cần cho phép dùng micro. Nút “Thổi nến” bấm tay luôn hoạt động.
- Ảnh chỉ được cắt khung và nén, không chỉnh sửa khuôn mặt. Phần “sticker” được làm bằng khung tròn viền trắng và đồ trang trí vẽ bằng SVG/CSS, không tách nền bằng AI.
- Trang không ghi ngày sinh hay số tuổi.

Chúc Mai Phương sinh nhật thật vui! 💙
