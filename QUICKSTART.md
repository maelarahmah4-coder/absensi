# 🚀 Quick Start Guide - Smart Attendance Campus

## ⚡ 5 Menit Setup

### Step 1: Buka Aplikasi
```bash
# Opsi A: Klik file langsung
Double-click: index.html

# Opsi B: Gunakan Terminal (Python)
cd /path/to/absensi
python -m http.server 8000
# Buka: http://localhost:8000
```

### Step 2: Izinkan Akses Kamera
- Saat buka, browser mungkin minta izin kamera
- **Klik "Allow"** untuk lanjut
- Tanpa izin kamera, fitur deteksi tidak bisa jalan

### Step 3: Isi Form
```
1. NIM Mahasiswa: 22010123
2. Nama Lengkap: Nama Mahasiswa
3. Program Studi: Pilih dari dropdown
4. Kelas: Pilih dari dropdown
5. Mata Kuliah: Pemrograman Web
6. Jam Masuk Mata Kuliah: 10:00
7. Dosen Pengampu: Nama Dosen
```

### Step 4: Mulai Kamera
- Klik tombol **"📹 Mulai Kamera"**
- Tunggu loading models (first time ~30 detik)
- Arahkan wajah ke kamera
- Tunggu status "Wajah Terdeteksi"

### Step 5: Simpan Data
- Klik **"☁️ Simpan Data Absensi"**
- Data otomatis tersimpan
- Akan muncul di tabel riwayat

### Step 6: (Optional) Export Data
- **Cetak**: Print ke printer
- **Excel**: Download file CSV

---

## 📱 Interface Overview

```
┌─────────────────────────────────────────────────┐
│  HEADER - Smart Attendance Campus               │
│  Waktu & Tanggal Real-time                      │
├─────────────────────────────────────────────────┤
│ ┌─────┬─────┬─────┬─────┬──────┐               │
│ │Total│Hadir│Izin │Alfa │%     │ ← Statistics │
│ └─────┴─────┴─────┴─────┴──────┘               │
├────────────────────┬─────────────────────────┤
│  FORM              │  CAMERA                 │
│ ┌────────────────┐ │ ┌─────────────────────┐ │
│ │ NIM            │ │ │ 📹 Video Stream     │ │
│ │ Nama           │ │ │ (Detection Area)    │ │
│ │ Program Studi  │ │ │                     │ │
│ │ Kelas          │ │ └─────────────────────┘ │
│ │ Mata Kuliah    │ │ [Mulai][Ambil Foto]  │
│ │ Jam Masuk  ⏰  │ │                       │
│ │ Dosen          │ │ Status: 🟢 Aktif      │
│ │ Status: ○○○○  │ │                       │
│ └────────────────┘ │                       │
├────────────────────┴─────────────────────────┤
│ [☁️  Simpan Data Absensi (Full Width)]       │
├─────────────────────────────────────────────┤
│ [🔄 Reset]  [🖨️ Cetak]  [📄 Excel]          │
├─────────────────────────────────────────────┤
│  TABEL RIWAYAT ABSENSI                      │
│ ┌─────┬──────┬──────┬────────┬──────────┐   │
│ │ NIM │ Nama │Kelas │ Status │ Jam Tiba │   │
│ ├─────┼──────┼──────┼────────┼──────────┤   │
│ │ ... │ ...  │ ...  │  ...   │  ...     │   │
│ └─────┴──────┴──────┴────────┴──────────┘   │
└────────────────────────────────────────────────┘
```

---

## 🎯 Fitur Utama Dijelaskan

### 1️⃣ Deteksi Wajah Otomatis
- **Bagaimana**: Camera menangkap wajah, Face-API mencari patterns
- **Hasil**: Box hijau muncul saat wajah terdeteksi
- **Aksi**: Status kehadiran otomatis terisi

### 2️⃣ Status Otomatis Berdasarkan Waktu
```
Waktu Absensi:        10:02
Jam Masuk Kuliah:     10:00
Selisih:              2 menit

Status Otomatis:      ✓ Hadir (Tepat Waktu)
```

### 3️⃣ Simpan Data
- Data disimpan di **LocalStorage** browser
- Tidak perlu internet setelah page load
- Persisten sampai cache di-clear

### 4️⃣ Export & Print
- **Cetak**: Buka print dialog, choose printer
- **Excel**: Download CSV file ke folder Downloads

---

## ⚙️ Konfigurasi Dasar

### Ubah Opsi Program Studi
Edit `index.html`, cari bagian:
```html
<select id="prodi">
    <option value="">Pilih Program Studi</option>
    <option value="Informatika">Informatika</option>
    <option value="Sistem Informasi">Sistem Informasi</option>
    <!-- Tambah opsi baru di sini -->
    <option value="Program Baru">Program Baru</option>
</select>
```

### Ubah Opsi Kelas
Edit `index.html`, cari bagian:
```html
<select id="kelas">
    <option value="">Pilih Kelas</option>
    <option value="IF-22A">IF-22A</option>
    <!-- Tambah opsi baru di sini -->
</select>
```

### Ubah Threshold Keterlambatan
Edit `js/app.js`, cari function `autoDetectAttendanceStatus`:
```javascript
// Ubah angka untuk threshold keterlambatan
if (difference > 0 && difference <= 15) {  // 15 menit
    status = 'Hadir';
    message = '⏰ Hadir (Sedikit Terlambat)';
}
```

---

## 🎨 Ganti Warna Tema

Semua file sudah menggunakan **nuansa biru** (#0066cc). Jika ingin custom:

Edit `css/styles.css`:
```css
/* Ganti warna utama */
--primary-color: #0066cc;      /* Primary Blue */
--primary-dark: #0052a3;       /* Dark Blue */
--light-blue: #e3f2fd;         /* Light Blue */
```

---

## 📊 Data Struktur

### Setiap Record Menyimpan:
```json
{
  "id": 1717829221000,           // Timestamp unik
  "nim": "22010123",             // NIM mahasiswa
  "nama": "Nama Mahasiswa",      // Nama lengkap
  "prodi": "Informatika",        // Program studi
  "kelas": "IF-22B",             // Kelas
  "mataKuliah": "Web Programming",// Mata kuliah
  "jamMasuk": "10:00",           // Jam masuk kuliah
  "dosen": "Nama Dosen",         // Dosen pengampu
  "status": "Hadir",             // Hadir/Izin/Sakit/Alfa
  "waktuAbsensi": "7/6/2026, 10:03:41 PM", // Timestamp absensi
  "keterangan": "-"              // Keterangan tambahan
}
```

---

## 🔍 Troubleshooting Cepat

| Problem | Solution |
|---------|----------|
| Kamera tidak muncul | Izinkan akses di browser settings |
| Wajah tidak terdeteksi | Tunggu loading, pastikan cahaya cukup |
| Data tidak tersimpan | Disable private mode, clear cache |
| Styling terlihat aneh | Hard refresh (Ctrl+Shift+R) |
| JavaScript error | Buka console (F12), lihat error message |

**Lihat file `TROUBLESHOOTING.md` untuk solusi lengkap**

---

## 📁 File Structure

```
absensi/
├── index.html           ← OPEN THIS to start
├── css/
│   └── styles.css       ← Styling (Blue theme)
├── js/
│   └── app.js           ← Logic & Face Detection
├── assets/              ← Folder untuk files tambahan
│
├── README.md            ← Dokumentasi lengkap
├── FEATURES.md          ← Detail fitur
├── INSTALLATION.md      ← Setup & deployment
├── TROUBLESHOOTING.md   ← Solusi masalah
├── QUICKSTART.md        ← File ini
│
├── package.json         ← Project metadata
└── .gitignore           ← Git configuration
```

---

## 🚀 Deploy ke Internet (5 Menit)

### Opsi 1: Vercel (Recommended)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts, pilih folder: absensi
# Selesai! Website live di: your-project.vercel.app
```

### Opsi 2: Netlify
```bash
# Drag & drop folder ke: https://app.netlify.com
# Auto deployed dengan custom domain
```

### Opsi 3: GitHub Pages
```bash
# Push ke GitHub
git add .
git commit -m "Initial commit"
git push

# Settings > Pages > Deploy from 'main' branch
# Live di: username.github.io/absensi
```

---

## 💡 Tips & Tricks

### Untuk Testing Cepat
```javascript
// Buka Console (F12), paste ini untuk add sample data:
attendanceData = [{
  id: Date.now(),
  nim: "22010123",
  nama: "Test Mahasiswa",
  prodi: "Informatika",
  kelas: "IF-22B",
  mataKuliah: "Web",
  jamMasuk: "10:00",
  dosen: "Dosen",
  status: "Hadir",
  waktuAbsensi: new Date().toLocaleString('id-ID'),
  keterangan: "-"
}];
localStorage.setItem('attendanceData', JSON.stringify(attendanceData));
location.reload();
```

### Check Performance
```javascript
// Console:
performance.getEntries().forEach(e => console.log(e.name, e.duration.toFixed(2), 'ms'));
```

### Export LocalStorage Data
```javascript
// Console:
copy(localStorage.getItem('attendanceData'));
// Paste di text editor & save
```

---

## 📞 Quick Links

- 📖 **Full Documentation**: README.md
- ✨ **Features List**: FEATURES.md
- 🛠️ **Installation Guide**: INSTALLATION.md
- 🐛 **Troubleshooting**: TROUBLESHOOTING.md
- ⚡ **Quick Start**: QUICKSTART.md (ini)

---

## ✅ Checklist Pertama Kali

- [ ] Buka `index.html` di browser
- [ ] Lihat styling biru ✓
- [ ] Klik "Mulai Kamera" ✓
- [ ] Izinkan akses kamera ✓
- [ ] Isi form test data ✓
- [ ] Klik "Simpan Data Absensi" ✓
- [ ] Lihat data di tabel riwayat ✓
- [ ] Klik "Excel" untuk export ✓

Selesai! Aplikasi siap digunakan! 🎉

---

**Quick Start v1.0** | Last Updated: 7 Juni 2026
