# Troubleshooting Guide - Smart Attendance Campus

## 🔍 Diagnosis Umum

### 1. Aplikasi tidak bisa dibuka
**Gejala**: Error page tidak muncul

**Solusi**:
- [ ] Pastikan file `index.html` ada
- [ ] Cek path file benar
- [ ] Try: Refresh halaman (F5 atau Ctrl+R)
- [ ] Try: Hard refresh (Ctrl+Shift+R atau Cmd+Shift+R)
- [ ] Try: Buka di incognito mode
- [ ] Try: Buka di browser lain

### 2. Styling tidak muncul (warna biru tidak ada)
**Gejala**: Halaman terlihat plain tanpa style

**Solusi**:
- [ ] Pastikan folder `css/` ada
- [ ] Pastikan file `css/styles.css` ada
- [ ] Clear browser cache: Ctrl+Shift+Delete
- [ ] Hard refresh halaman
- [ ] Check di console (F12) apakah ada error CSS loading
- [ ] Verify path di index.html: `<link rel="stylesheet" href="css/styles.css">`

### 3. JavaScript tidak berfungsi
**Gejala**: Button tidak responsif, form tidak bekerja

**Solusi**:
- [ ] Pastikan file `js/app.js` ada
- [ ] Hard refresh halaman
- [ ] Check console error (F12 > Console)
- [ ] Pastikan JavaScript tidak disabled:
  - Chrome: Settings > Privacy > JavaScript > Allowed
  - Firefox: about:config > javascript.enabled = true
- [ ] Try browser lain

### 4. Page blank atau error saat buka
**Gejala**: Halaman putih, atau error message

**Solusi - Langkah 1: Check Server**
```bash
# Jika pakai Python server
python -m http.server 8000
# Keluar error? Check Python installation

# Jika langsung buka file
# Error: Missing file atau path issue
```

**Solusi - Langkah 2: Check Console Error**
1. Buka DevTools (F12)
2. Lihat tab "Console"
3. Ada error merah? Catat error message
4. Lihat tab "Network" untuk request yang failed
5. Pastikan tidak ada 404 error

**Solusi - Langkah 3: Clear Cache**
```bash
# Windows
del %APPDATA%\Local\Google\Chrome\User Data\Default\Cache

# macOS
rm -rf ~/Library/Caches/Google/Chrome

# Linux
rm -rf ~/.cache/google-chrome
```

---

## 🎥 Camera Issues

### 1. Kamera tidak dikenal atau error
**Gejala**: Browser tidak minta izin kamera, atau "Permission denied"

**Solusi - Windows 10/11**:
```
Settings > Privacy & Security > Camera > App permissions
- Pastikan "Camera access" = ON
- Scroll down, allow aplikasi yang relevan
```

**Solusi - macOS**:
```
System Preferences > Security & Privacy > Camera
- Cari "Chrome" atau browser yang pakai
- Centang untuk allow access
```

**Solusi - Linux**:
```bash
# Check camera device
ls -la /dev/video*

# Install dependencies jika diperlukan
sudo apt-get install libv4l-0

# Check permission
sudo usermod -a -G video $USER
```

### 2. "Permission Denied" saat buka kamera
**Gejala**: Browser reject akses kamera

**Solusi**:
1. Klik icon lock di address bar
2. Lihat "Camera" setting
3. Change dari "Block" ke "Allow"
4. Reload halaman
5. Try lagi "Mulai Kamera"

**Alternative (Chrome)**:
```
Settings > Privacy and security > Site settings > Camera
- Find: localhost
- Change "Camera" ke "Allow"
```

### 3. Kamera tidak aktif meskipun sudah di-allow
**Gejala**: Button "Mulai Kamera" di-click tapi tidak ada video

**Solusi**:
- [ ] Check kamera working:
  - Windows: Settings > Camera > Camera app > Test
  - macOS: Photo Booth atau FaceTime
  - Linux: `cheese` atau browser lain
- [ ] Restart browser
- [ ] Restart computer
- [ ] Try browser lain (Chrome recommended)
- [ ] Check if app lain sedang pakai kamera:
  - Windows: Task Manager > Check processes
  - macOS: Activity Monitor
  - Linux: `lsof /dev/video*`
- [ ] Close app lain yang pakai kamera

### 4. Video hitam / No signal
**Gejala**: Camera nyala tapi video area hitam

**Solusi**:
- [ ] Pastikan kamera sudah warm up (tunggu 2 detik)
- [ ] Check canvas resolution conflict:
  ```javascript
  // Di console (F12), check:
  console.log('Video size:', video.videoWidth, video.videoHeight);
  console.log('Canvas size:', canvas.width, canvas.height);
  ```
- [ ] Reduce resolution:
  - Edit js/app.js: `{width: 320, height: 240}`
- [ ] Update browser drivers
- [ ] Restart browser

### 5. Face detection tidak berfungsi
**Gejala**: Kamera aktif tapi wajah tidak terdeteksi (tidak ada green box)

**Solusi - Cek Loading Models**:
1. Buka Console (F12)
2. Lihat message "Face-API models loaded successfully"
3. Jika tidak muncul, tunggu lebih lama (internet slow?)
4. Check Network tab: apakah model files ter-load?

**Solusi - Jika Model Gagal Load**:
- [ ] Check internet connection
- [ ] Try ulang refresh halaman
- [ ] Clear cache browser
- [ ] Check CDN status: https://cdn.jsdelivr.net/
- [ ] Try alternative model URL (edit js/app.js)

**Solusi - Jika Model Loaded tapi Wajah tidak Terdeteksi**:
1. Pastikan wajah clear dan terang
2. Adjust lighting - pastikan cahaya cukup
3. Face harus frontal (menghadap langsung ke kamera)
4. Check resolution - resize canvas jika terlalu besar
5. Update Face-API ke versi terbaru

---

## 📝 Form Issues

### 1. Data tidak tersimpan
**Gejala**: Klik "Simpan Data Absensi" tapi tidak ada di tabel

**Solusi**:
```javascript
// Check LocalStorage di Console (F12):
localStorage.getItem('attendanceData')
// Should return JSON data atau null

// Jika null, LocalStorage tidak working
// Try:
1. Disable private/incognito mode
2. Check storage quota: navigator.storage.estimate()
3. Clear cache: Ctrl+Shift+Delete
```

**Enable LocalStorage**:
- **Chrome**: Settings > Privacy > Content Settings > Cookies > Allow local data
- **Firefox**: Preferences > Privacy > Storage > Uncheck "Delete when closing"
- **Safari**: Develop > Disable Local Storage = OFF

### 2. Notifikasi tidak muncul
**Gejala**: Sukses simpan tapi tidak ada popup notification

**Solusi**:
- [ ] Check jika notification di-block:
  - Chrome: Settings > Privacy > Notifications > Block/Allow
- [ ] Check console jika ada JS error
- [ ] Verify notification code di app.js ada dan tidak error

### 3. Form tidak validate
**Gejala**: Bisa submit tanpa isi field

**Solusi**:
```javascript
// Check di Console:
document.getElementById('attendanceForm').checkValidity()
// Should return false jika ada field kosong

// Jika selalu true:
// Edit js/app.js, check validation logic di saveAttendance()
```

### 4. Time picker tidak muncul
**Gejala**: Input jam tidak bisa di-edit dengan time picker

**Solusi**:
- [ ] Pastikan browser support `<input type="time">`:
  - Chrome 25+
  - Firefox 93+
  - Edge 79+
  - Safari 14.1+
- [ ] Fallback: Input manual format "HH:MM"
- [ ] Try browser lain

---

## 📊 Table Issues

### 1. Riwayat absensi kosong
**Gejala**: Tabel tidak menampilkan data sebelumnya

**Solusi**:
- [ ] Check jika ada data: `localStorage.getItem('attendanceData')`
- [ ] Jika ada, reload halaman
- [ ] Jika tidak, data mungkin di-clear:
  - Clear browser history juga hapus LocalStorage?
  - Try save data baru

### 2. Tidak bisa delete record
**Gejala**: Klik tombol delete tapi tidak ada reaksi

**Solusi**:
- [ ] Check JS error di console
- [ ] Click tombol confirm di dialog yang pop-up
- [ ] Try refresh halaman dulu
- [ ] Check if record ID valid:
  ```javascript
  console.log(attendanceData)
  // Cek struktur data
  ```

### 3. Status badge tidak berwarna
**Gejala**: Badge terlihat plain, tidak sesuai status

**Solusi**:
- [ ] Check CSS file ter-load: Ctrl+Shift+I, cek Network tab
- [ ] Check style di Console:
  ```javascript
  let el = document.querySelector('.status-badge');
  console.log(window.getComputedStyle(el).backgroundColor);
  ```
- [ ] Hard refresh: Ctrl+Shift+R
- [ ] Clear CSS cache

---

## 🖨️ Export Issues

### 1. Print tidak berfungsi
**Gejala**: Klik "Cetak" tapi tidak ada print dialog

**Solusi**:
- [ ] Check console error (F12)
- [ ] Popup mungkin ter-block:
  - Check browser popup blocker
  - Settings > Privacy > Pop-ups > Allow site
- [ ] Try ulang, pastikan data ada di tabel dulu
- [ ] Try: Ctrl+P manual untuk print halaman

### 2. Excel tidak ter-download
**Gejala**: Klik "Excel" tapi tidak ada file download

**Solusi**:
- [ ] Check download folder:
  - Chrome: Downloads di folder default
  - Firefox: Download folder yang di-setting
  - Check "Downloads" panel di browser
- [ ] Check if nama file ada default:
  - Default: `absensi_[timestamp].csv`
- [ ] Browser block download?
  - Check notification/popup
  - Allow download di settings
- [ ] Try ulang, tunggu beberapa detik

### 3. Exported file kosong
**Gejala**: Download berhasil tapi file isinya kosong

**Solusi**:
- [ ] Data tidak ada di table?
  - Jangan ada data = file minimal dengan header
- [ ] Check jika exportToExcel() di-execute:
  ```javascript
  // Di console, check data:
  console.log(attendanceData);
  // Should show array of records
  ```

---

## 🌐 Browser Compatibility

### Chrome / Chromium
✅ Fully supported
- Issue jarang terjadi
- Recommended browser

### Firefox
✅ Fully supported
- Kamera: OK
- LocalStorage: OK
- Minor: Some CSS animations might differ

### Edge
✅ Fully supported
- Same as Chrome (Chromium-based)
- Issue: Jika pakai old Edge version

### Safari
⚠️ Limited support
- Face-API: Works (iOS 14.5+)
- Issue: Older Safari (<11) tidak support
- Fix: Update macOS ke versi terbaru

### Mobile Browsers
⚠️ Partial support
- Works: Camera streaming
- Caution: File size, performance
- Best: Chrome/Firefox on Android, Safari on iOS

---

## 🔧 Advanced Troubleshooting

### Check Network Issues
```javascript
// Di Console, check CDN:
fetch('https://cdn.jsdelivr.net/npm/@vladmandic/face-api/dist/face-api.min.js')
  .then(() => console.log('CDN OK'))
  .catch(e => console.log('CDN ERROR:', e))
```

### Check Performance
```javascript
// Measure detection speed:
console.time('detection');
// ... detection code
console.timeEnd('detection');
// Should be <50ms untuk smooth 30fps
```

### Debug Face-API
```javascript
// Di Console:
console.log(faceapi);
// Check jika object ada dan loaded

// Check models:
console.log(faceapi.nets.faceRecognitionNet.isLoaded);
```

### Check LocalStorage Quota
```javascript
// Di Console:
navigator.storage.estimate().then(estimate => {
  console.log('Usage:', estimate.usage);
  console.log('Quota:', estimate.quota);
  console.log('Percentage:', (estimate.usage / estimate.quota * 100).toFixed(2) + '%');
});
```

---

## 📞 Getting Help

### Jika masalah tidak teratasi:

1. **Collect Information**:
   - Browser & version
   - OS & version
   - Console error messages
   - Screenshot

2. **Check Resources**:
   - README.md
   - FEATURES.md
   - INSTALLATION.md
   - This file

3. **Try**:
   - Different browser
   - Different device
   - Fresh setup (delete folder, re-download)

4. **Contact Support**:
   - Provide detailed error
   - Include screenshot/log
   - Describe steps to reproduce

---

## 🐛 Known Issues

### Issue 1: Face detection kadang tidak akurat
**Status**: Expected behavior
**Workaround**: Adjust lighting, face position, distance

### Issue 2: Performance lag saat detection
**Status**: Depends on device
**Workaround**: Reduce canvas resolution

### Issue 3: Models load slow first time
**Status**: Expected (CDN download)
**Workaround**: Wait for first load, cache di-use next time

---

**Troubleshooting Guide v1.0** - Updated: 7 Juni 2026
