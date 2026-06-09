# Installation Guide - Smart Attendance Campus

## 🚀 Quick Start

### Metode 1: Buka Langsung (Easiest)
```bash
# Buka file index.html di browser
# Chrome / Firefox / Edge / Safari
# File > Open File > pilih index.html
```

### Metode 2: Gunakan Python Server
```bash
# Masuk ke folder project
cd /path/to/absensi

# Start Python server (Python 3)
python -m http.server 8000

# Atau untuk Python 2
python -m SimpleHTTPServer 8000

# Buka browser
# http://localhost:8000
```

### Metode 3: Gunakan Node.js
```bash
# Install http-server
npm install -g http-server

# Start server
http-server

# Buka browser
# http://localhost:8080
```

### Metode 4: Gunakan VS Code Live Server
```bash
# Install ekstensi "Live Server" di VS Code
# Right-click index.html
# Select "Open with Live Server"
```

---

## 📋 Persyaratan Sistem

### Hardware
- Computer/Laptop dengan webcam built-in atau external
- Minimal RAM 2GB
- Prosesor modern

### Software
- Browser modern:
  - Chrome 60+
  - Firefox 55+
  - Edge 79+
  - Safari 11+
- Internet connection (untuk load Face-API models)

### Permission
- Akses kamera (browser akan minta izin)
- Akses LocalStorage
- Izin download (untuk export)

---

## 📁 Project Structure

```
absensi/
│
├── index.html              # File HTML utama - Open ini untuk mulai
│
├── css/
│   └── styles.css          # Stylesheet lengkap (nuansa biru)
│
├── js/
│   └── app.js              # Logika aplikasi & deteksi wajah
│
├── assets/                 # Folder untuk gambar/file tambahan
│
├── README.md               # Dokumentasi lengkap
├── FEATURES.md             # Detail semua fitur
├── INSTALLATION.md         # Guide instalasi (file ini)
├── TROUBLESHOOTING.md      # Solusi masalah umum
│
└── package.json            # Project metadata
```

---

## 🔧 Setup Langkah Demi Langkah

### Step 1: Download/Clone Project
```bash
# Jika dari Git
git clone https://github.com/your-repo/absensi.git
cd absensi

# Atau copy folder langsung
```

### Step 2: Verifikasi File Struktur
Pastikan semua file ada:
- ✅ index.html
- ✅ css/styles.css
- ✅ js/app.js
- ✅ README.md

### Step 3: Buka di Browser

**Option A - Direct File**
1. Double-click `index.html`
2. Browser otomatis terbuka

**Option B - Local Server**
```bash
python -m http.server 8000
# Kunjungi: http://localhost:8000
```

### Step 4: Izinkan Akses Kamera
Saat click "Mulai Kamera", browser akan popup:
- ✅ Click "Allow" untuk izinkan akses kamera
- ❌ Jangan click "Block"

### Step 5: Mulai Gunakan
- Isi form dengan data
- Click "Mulai Kamera" untuk deteksi wajah
- System akan otomatis mengisi status
- Click "Simpan Data Absensi"

---

## 🌐 Deployment ke Web Server

### Untuk Production (HTTPS Required)

#### Opsi 1: Shared Hosting
1. Upload folder `absensi` ke public_html
2. Akses via: https://yourdomain.com/absensi

#### Opsi 2: VPS/Cloud
```bash
# SSH ke server
ssh user@your-server.com

# Clone atau upload files
git clone your-repo.git absensi
cd absensi

# Setup Nginx
sudo nano /etc/nginx/sites-available/absensi
```

**Nginx Config Sample:**
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/cert.crt;
    ssl_certificate_key /path/to/key.key;

    root /var/www/absensi;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000" always;
}
```

#### Opsi 3: Docker
```dockerfile
FROM nginx:alpine

COPY . /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build dan run:
```bash
docker build -t absensi .
docker run -p 80:80 absensi
```

#### Opsi 4: Vercel / Netlify
1. Push ke GitHub
2. Connect repo ke Vercel/Netlify
3. Deploy otomatis

---

## 🔌 Database Integration (Opsional)

### Setup Backend (Node.js Example)

**1. Create server.js**
```javascript
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Simpan data
app.post('/api/attendance', (req, res) => {
    const data = req.body;
    // Simpan ke database
    res.json({ success: true });
});

// Ambil data
app.get('/api/attendance', (req, res) => {
    // Ambil dari database
    res.json(attendanceData);
});

app.listen(3000);
```

**2. Modify js/app.js**
```javascript
// Ubah saveAttendance function
async function saveAttendance() {
    // ... validasi form
    const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
    });
    // ... handle response
}
```

---

## 📊 Database Schema (SQL Example)

```sql
CREATE TABLE attendance (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nim VARCHAR(20) NOT NULL,
    nama VARCHAR(100) NOT NULL,
    prodi VARCHAR(50),
    kelas VARCHAR(20),
    mata_kuliah VARCHAR(100),
    jam_masuk TIME,
    dosen VARCHAR(100),
    status VARCHAR(20),
    waktu_absensi TIMESTAMP,
    keterangan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_nim ON attendance(nim);
CREATE INDEX idx_waktu ON attendance(waktu_absensi);
```

---

## 🔐 SSL/TLS Setup

### Untuk HTTPS (Required untuk Production)

**Option 1: Let's Encrypt (Free)**
```bash
sudo apt-get install certbot python3-certbot-nginx

sudo certbot certonly --nginx -d yourdomain.com

# Auto-renew
sudo systemctl enable certbot.timer
```

**Option 2: CloudFlare**
1. Add domain ke CloudFlare
2. Enable Free SSL
3. Update nameservers

---

## ✅ Post-Installation Checklist

- [ ] Semua file ter-download
- [ ] Browser support check
- [ ] Kamera test (allow permission)
- [ ] Form test (fill & submit)
- [ ] LocalStorage test (data tersimpan)
- [ ] Responsif di mobile
- [ ] Print/Export functionality test
- [ ] Clear browser cache untuk update

---

## 🐛 Troubleshooting Umum

### Kamera tidak mau diakses
```
Solusi:
1. Allow kamera di browser settings
2. Reload halaman
3. Try browser lain (Chrome recommended)
4. Check Privacy > Camera permissions
```

### Face detection error
```
Solusi:
1. Check internet connection
2. Wait untuk models loading
3. Clear browser cache
4. Reload halaman
```

### Data tidak tersimpan
```
Solusi:
1. Check LocalStorage quota
2. Disable private/incognito mode
3. Clear cache & cookies
4. Try browser lain
```

---

## 📞 Support & Contact

Untuk masalah teknis:
1. Baca TROUBLESHOOTING.md
2. Check browser console (F12)
3. Lihat error messages
4. Contact: support@smartattendance.com

---

## 📝 Changelog

### v1.0.0 (7 Juni 2026)
- ✅ Initial release
- ✅ Face detection implemented
- ✅ Blue theme applied
- ✅ Auto attendance status
- ✅ Real-time datetime
- ✅ Export functionality
- ✅ Responsive design

---

**Installation Guide v1.0** - Tahun 2026
