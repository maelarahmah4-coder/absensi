# Smart Attendance Campus - Sistem Absensi Modern

Aplikasi web modern untuk sistem absensi mahasiswa dengan teknologi deteksi wajah real-time menggunakan Face-API.

## 🎯 Fitur Utama

### 1. **Header Aplikasi**
- Judul: Smart Attendance Campus
- Sub-judul: SISTEM ABSENSI MODERN
- Tampilan waktu & tanggal real-time yang otomatis update

### 2. **Dashboard Statistik**
- Total Mahasiswa
- Hadir Hari Ini
- Izin & Sakit
- Alfa
- Persentase Kehadiran

### 3. **Form Input Kehadiran**
- NIM Mahasiswa
- Nama Lengkap
- Program Studi (Informatika/Sistem Informasi)
- Kelas (IF-22A/B/C, SI-22A/B, Reguler)
- Mata Kuliah
- **Jam Masuk Mata Kuliah** *(fitur baru)*
- Dosen Pengampu
- Status Kehadiran (Hadir/Izin/Sakit/Alfa)
- Keterangan (untuk Izin & Sakit)

### 4. **Deteksi Wajah Otomatis** 🚀
- **Kamera real-time** dengan streaming video
- **Deteksi wajah otomatis** menggunakan Face-API
- **Verifikasi otomatis** status kehadiran berdasarkan:
  - Deteksi kehadiran wajah → Status: Hadir
  - Waktu masuk tepat waktu → Status: Hadir (Tepat waktu)
  - Terlambat 1-15 menit → Status: Hadir (Sedikit Terlambat)
  - Terlambat >15 menit → Status: Hadir (Terlambat)
- Visualisasi deteksi dengan kotak hijau dan landmark points
- Status indicator animasi untuk feedback real-time

### 5. **Kontrol Kamera**
- 📹 **Mulai Kamera** - Aktifkan streaming kamera
- ⏹️ **Hentikan Kamera** - Matikan streaming
- 📷 **Ambil Foto** - Simpan foto ke device

### 6. **Aksi Utama**
- ☁️ **Simpan Data Absensi** - Menyimpan data ke local storage
- 🔄 **Reset** - Mengosongkan form
- 🖨️ **Cetak** - Print laporan absensi
- 📄 **Excel** - Export data ke format CSV

### 7. **Riwayat Absensi**
- Tabel lengkap dengan sorting
- Status badge berwarna
- Opsi delete untuk setiap record
- Data disimpan di local storage

## 🎨 Desain & Styling

- **Warna Utama**: Nuansa Biru (#0066cc)
- **Responsive Design**: Mobile-friendly
- **Modern UI**: Gradient, shadows, dan animations
- **Accessible**: Kontras warna yang jelas dan readable

## 🛠️ Teknologi yang Digunakan

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Face Detection**: [Face-API.js](https://github.com/vladmandic/face-api)
- **Storage**: Browser LocalStorage
- **Browser APIs**: 
  - MediaStream API (Akses Kamera)
  - Canvas API (Drawing & Image Processing)
  - Fetch API (Model Loading)

## 📦 Struktur Project

```
absensi/
├── index.html          # File HTML utama
├── css/
│   └── styles.css      # Stylesheet dengan nuansa biru
├── js/
│   └── app.js          # Logika aplikasi & deteksi wajah
├── assets/             # Folder untuk asset tambahan
└── README.md           # Dokumentasi
```

## 🚀 Cara Menggunakan

### 1. Buka Aplikasi
```bash
# Buka index.html di browser (Chrome, Firefox, Edge, Safari)
# Atau gunakan local server
python -m http.server 8000
# Akses: http://localhost:8000
```

### 2. Mulai Absensi
1. Klik tombol **"Mulai Kamera"** untuk mengaktifkan kamera
2. Arahkan wajah ke kamera - sistem akan otomatis mendeteksi
3. Isi form dengan data mahasiswa
4. Status kehadiran akan otomatis terisi berdasarkan deteksi wajah dan waktu
5. Klik **"Simpan Data Absensi"** untuk menyimpan

### 3. Fitur Tambahan
- **Ambil Foto**: Klik tombol "Ambil Foto" saat wajah terdeteksi
- **Cetak**: Cetak laporan absensi ke printer
- **Export Excel**: Download data dalam format CSV

## 🔐 Keamanan

- Deteksi wajah dilakukan secara lokal di browser (tidak dikirim ke server)
- Data disimpan di local storage browser
- Tidak ada pengiriman data pribadi ke cloud

## 💡 Fitur Unggulan

### Auto-Detection Attendance Status
Sistem secara otomatis mendeteksi dan mengisi status kehadiran berdasarkan:

```
Waktu Masuk ≤ Jam Kuliah      → ✓ Hadir (Tepat waktu)
Jam Kuliah < Waktu < +15 min   → ⏰ Hadir (Sedikit Terlambat)
Waktu > Jam Kuliah + 15 min    → ⚠️ Hadir (Terlambat)
```

### Real-time Face Detection
- Deteksi wajah real-time dengan canvas rendering
- Visualisasi dengan bounding box hijau
- Landmark points untuk akurasi lebih baik
- Status indicator animasi

### Time-based Attendance
Dengan fitur "Jam Masuk Mata Kuliah", sistem dapat:
- Menentukan status kehadiran otomatis
- Menghitung keterlambatan secara otomatis
- Generate laporan based on waktu

## 📊 Data Management

### Simpan Data
- Data disimpan otomatis di Local Storage
- Format JSON untuk kemudahan akses

### Lihat Riwayat
- Tabel riwayat absensi real-time
- Update otomatis setiap ada data baru

### Export Options
- **Cetak**: Langsung print ke printer
- **Excel/CSV**: Download untuk analisis lebih lanjut
- **Delete**: Hapus record individual

## 🌐 Browser Support

- ✅ Chrome/Chromium (Recommended)
- ✅ Firefox
- ✅ Edge
- ✅ Safari (macOS 11+)
- ⚠️ Mobile Browsers (dengan dukungan kamera)

## ⚙️ Persyaratan

- Browser modern dengan dukungan:
  - WebRTC (MediaStream API)
  - Canvas API
  - LocalStorage
  - HTTPS (untuk akses kamera di production)

## 🔧 Instalasi & Setup

### Opsi 1: File Lokal
```bash
# Buka folder project
cd absensi

# Buka dengan Python HTTP Server
python -m http.server 8000

# Akses di http://localhost:8000
```

### Opsi 2: Deploy ke Web Server
```bash
# Upload seluruh folder ke web server
# Pastikan server support HTTPS
# Kamera hanya berfungsi di HTTPS (kecuali localhost)
```

## 📝 Kustomisasi

### Ubah Warna Tema
Edit file `css/styles.css`:
```css
/* Primary color */
--primary-color: #0066cc;
--primary-dark: #0052a3;
```

### Tambah Opsi Program Studi
Edit di `index.html`:
```html
<select id="prodi">
    <option value="Program Baru">Program Baru</option>
</select>
```

### Ubah Threshold Keterlambatan
Edit di `js/app.js` dalam fungsi `autoDetectAttendanceStatus`:
```javascript
} else if (difference > 15 && difference <= 30) {
    // Ubah nilai 15 dan 30 sesuai kebutuhan
}
```

## 🐛 Troubleshooting

### Kamera Tidak Aktif
- Pastikan browser memiliki izin akses kamera
- Refresh halaman dan try again
- Gunakan HTTPS untuk production

### Face Detection Tidak Bekerja
- Pastikan internet connection stabil (untuk load model)
- Models memerlukan koneksi untuk download pertama kali
- Tunggu proses loading selesai

### Data Tidak Tersimpan
- Clear browser cache dan try again
- Check Local Storage di browser DevTools
- Pastikan LocalStorage tidak disabled

## 📄 Lisensi

Open Source - Bebas digunakan dan dikembangkan

## 👨‍💻 Developer

Smart Attendance Campus v1.0
Dibuat dengan ❤️ untuk kemudahan sistem absensi kampus

---

**Last Updated**: 7 Juni 2026
**Version**: 1.0.0