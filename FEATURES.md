# Smart Attendance Campus - Panduan Fitur

## 📱 Antarmuka Pengguna

### Header Section
- **Judul Aplikasi**: Smart Attendance Campus
- **Sub-judul**: SISTEM ABSENSI MODERN
- **Waktu Real-time**: Update setiap detik (HH:MM:SS)
- **Tanggal Real-time**: Format Hari, DD Bulan YYYY

### Dashboard Statistics
Menampilkan 5 kartu statistik:
1. **Total Mahasiswa** (👥) - Jumlah total mahasiswa yang terabsensi
2. **Hadir Hari Ini** (✓) - Jumlah mahasiswa hadir hari ini
3. **Izin & Sakit** (📋) - Jumlah yang izin atau sakit
4. **Alfa** (⚠️) - Jumlah yang alfa/tidak hadir
5. **Persentase** (📊) - Persentase kehadiran

### Form Input Kehadiran
Formulir lengkap dengan field:

#### Field Data Mahasiswa
- **NIM Mahasiswa**: Input text (Contoh: 22010123)
- **Nama Lengkap**: Input text (Nama Mahasiswa)
- **Program Studi**: Dropdown (Informatika, Sistem Informasi, Teknik Komputer)
- **Kelas**: Dropdown (IF-22A/B/C, SI-22A/B, Reguler)

#### Field Mata Kuliah & Jadwal
- **Mata Kuliah**: Input text (Contoh: Pemrograman Web murni)
- **Jam Masuk Mata Kuliah**: Input time (HH:MM) - **FITUR BARU**
- **Dosen Pengampu**: Input text (Nama Dosen)

#### Field Status
- **Status Kehadiran**: Button group dengan 4 pilihan:
  - Hadir (Default, active)
  - Izin
  - Sakit
  - Alfa
- **Keterangan**: Textarea (muncul otomatis untuk Izin/Sakit)

### Deteksi Wajah & Verifikasi

#### Camera Display Area
- Video streaming real-time dari webcam
- Canvas overlay untuk deteksi wajah
- Status display:
  - 🔴 Kamera Belum Aktif (default)
  - 🟢 Kamera Aktif (saat streaming)

#### Detection Information
- Menampilkan pesan deteksi real-time
- Contoh: "✓ Wajah Terdeteksi - Hadir", "⏰ Hadir (Sedikit Terlambat)"

#### Auto-Detection Status
- Status indicator dengan animasi
- Menampilkan pesan deteksi otomatis
- Real-time feedback status kehadiran

#### Camera Control Buttons
- **📹 Mulai Kamera**: Aktifkan streaming kamera
- **⏹️ Hentikan Kamera**: Matikan streaming (hidden sampai kamera aktif)
- **📷 Ambil Foto**: Download foto dari video stream (disabled sampai kamera aktif)

### Main Action Button
- **☁️ Simpan Data Absensi**: 
  - Button besar spanning full width
  - Warna biru (nuansa tema)
  - Simpan ke LocalStorage

### Additional Feature Buttons
- **🔄 Reset**: Reset semua field form
- **🖨️ Cetak**: Print laporan absensi
- **📄 Excel**: Export ke CSV

### Riwayat Absensi
Tabel dengan kolom:
- NIM
- Nama
- Kelas
- Status (dengan badge berwarna)
- Jam Masuk
- Waktu Absensi
- Aksi (Delete button)

## 🤖 Deteksi Wajah Otomatis

### Proses Deteksi
1. User klik "Mulai Kamera"
2. Browser meminta izin akses kamera
3. Video stream ditampilkan di canvas
4. Face-API mendeteksi wajah secara real-time
5. Sistem otomatis mengisi status kehadiran
6. Visual feedback dengan bounding box dan landmarks

### Status Kehadiran Otomatis
Sistem menentukan status berdasarkan waktu masuk mata kuliah:

```
Waktu Absensi ≤ Jam Masuk       → ✓ Hadir (Tepat waktu)
Jam Masuk < Waktu ≤ +15 menit   → ⏰ Hadir (Sedikit Terlambat)  
Jam Masuk < Waktu ≤ +30 menit   → ⏱️ Hadir (Terlambat)
Waktu > Jam Masuk + 30 menit    → ⚠️ Hadir (Terlambat)
```

### Visual Feedback
- **Green Box**: Bounding box wajah yang terdeteksi
- **Green Points**: Landmark points di wajah
- **Status Indicator**: Animasi dot indicator:
  - Gray = Searching
  - Green = Detected
  - Blue = Processing

## 💾 Data Management

### Penyimpanan Data
- Menggunakan **LocalStorage** browser
- Format: JSON array
- Data persisten hingga cache di-clear

### Struktur Data Record
```json
{
  "id": 1717829221000,
  "nim": "22010123",
  "nama": "Nama Mahasiswa",
  "prodi": "Informatika",
  "kelas": "IF-22B",
  "mataKuliah": "Pemrograman Web",
  "jamMasuk": "10:00",
  "dosen": "Nama Dosen",
  "status": "Hadir",
  "waktuAbsensi": "7/6/2026, 10:03:41 PM",
  "keterangan": "-"
}
```

### Operasi Data
- **Create**: Simpan data baru
- **Read**: Tampil di tabel riwayat
- **Update**: Edit (dengan delete + create baru)
- **Delete**: Hapus record individual

## 🎨 Nuansa Warna Biru

### Color Palette
- **Primary Blue**: #0066cc
- **Dark Blue**: #0052a3
- **Light Blue**: #e3f2fd
- **Sky Blue**: #e8f1f8
- **Text Blue**: #0066cc
- **Border Blue**: #b3d9ff

### Elemen Berwarna Biru
- Header background (gradient)
- Form labels
- Button primary
- Section borders
- Status indicator
- Links

## 🔔 Notifikasi

### Tipe Notifikasi
1. **Success** (Hijau): Operasi berhasil
   - "Data absensi berhasil disimpan!"
   - "Data berhasil dihapus"
   - "Kamera berhasil diaktifkan"

2. **Error** (Merah): Terjadi kesalahan
   - "Silakan lengkapi semua field!"
   - Error loading models
   - Camera access denied

3. **Warning** (Orange): Perhatian diperlukan
   - Kamera sedang dimuat
   - Data tidak lengkap

4. **Info** (Biru): Informasi umum
   - "Kamera dihentikan"
   - "Silakan tekan tombol Mulai Kamera"

## 📱 Responsive Design

### Desktop (>1024px)
- Form dan kamera berdampingan (2 kolom)
- Dashboard grid 5 kolom
- Tabel full width

### Tablet (768px - 1024px)
- Form dan kamera stack (1 kolom)
- Dashboard grid 3 kolom
- Tabel responsive

### Mobile (<768px)
- Full single column layout
- Dashboard grid 2 kolom
- Tabel dengan scroll horizontal
- Buttons full width

## 🔐 Privacy & Security

- ✅ Deteksi wajah lokal (tidak dikirim ke server)
- ✅ Data hanya disimpan di browser
- ✅ Tidak ada koneksi cloud
- ✅ User kontrol penuh data
- ✅ Kamera hanya aktif saat di-click

## ⚡ Performance

- Lightweight (no heavy frameworks)
- Vanilla JavaScript (fast)
- CSS Grid & Flexbox (efficient layout)
- RequestAnimationFrame (smooth detection)
- LocalStorage caching

## 🛠️ Kustomisasi & Integrasi

Untuk mengintegrasikan dengan backend:

### API Endpoints Needed
1. POST /api/attendance - Simpan absensi
2. GET /api/attendance - Ambil data
3. DELETE /api/attendance/:id - Hapus
4. POST /api/reports - Generate laporan

Edit file `js/app.js` bagian `saveAttendance()` untuk connect ke API.

---

**Dokumentasi Fitur v1.0** - Sesuai dengan request pada 7 Juni 2026
