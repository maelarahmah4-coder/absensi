// ============== GLOBAL VARIABLES ==============
let video = null;
let canvas = null;
let ctx = null;
let cameraActive = false;
let detectionRunning = false;
let modelsLoaded = false;
let attendanceData = [];
let lastDetectedFace = null;
let detectionTimeout = null;
let autoDetectTimeout = null;

// ============== INITIALIZATION ==============
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Smart Attendance Campus - Initialized');
    
    // Initialize elements
    video = document.getElementById('videoInput');
    canvas = document.getElementById('detectionCanvas');
    ctx = canvas.getContext('2d');
    
    // Load attendance data from localStorage
    loadAttendanceData();
    
    // Update datetime
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    // Load face-api models
    await loadModels();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update statistics
    updateStatistics();
});

// ============== LOAD FACE-API MODELS ==============
async function loadModels() {
    try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
        
        await Promise.all([
            faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
            faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
            faceapi.nets.faceDetectionNet.loadFromUri(MODEL_URL),
        ]);
        
        modelsLoaded = true;
        console.log('Face-API models loaded successfully');
    } catch (error) {
        console.error('Error loading models:', error);
        showNotification('Error loading face detection models', 'error');
    }
}

// ============== SETUP EVENT LISTENERS ==============
function setupEventListeners() {
    // Camera controls
    document.getElementById('startCameraBtn').addEventListener('click', startCamera);
    document.getElementById('stopCameraBtn').addEventListener('click', stopCamera);
    document.getElementById('takeFotoBtn').addEventListener('click', takeFoto);
    
    // Form actions
    document.getElementById('simpanBtn').addEventListener('click', saveAttendance);
    document.getElementById('resetBtn').addEventListener('click', resetForm);
    document.getElementById('cetakBtn').addEventListener('click', printData);
    document.getElementById('excelBtn').addEventListener('click', exportToExcel);
    
    // Status buttons
    document.querySelectorAll('.status-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            selectStatus(btn);
        });
    });
    
    // Show/hide keterangan field
    const statusField = document.getElementById('statusKehadiran');
    document.querySelectorAll('.status-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const status = btn.dataset.status;
            const keteranganGroup = document.getElementById('keteranganGroup');
            if (status === 'Izin' || status === 'Sakit') {
                keteranganGroup.style.display = 'block';
            } else {
                keteranganGroup.style.display = 'none';
            }
        });
    });
}

// ============== CAMERA FUNCTIONS ==============
async function startCamera() {
    try {
        if (!modelsLoaded) {
            showNotification('Models masih dimuat, silakan tunggu...', 'warning');
            return;
        }
        
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480 },
            audio: false
        });
        
        video.srcObject = stream;
        video.addEventListener('loadedmetadata', () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        });
        
        cameraActive = true;
        detectionRunning = true;
        
        // Update UI
        document.getElementById('startCameraBtn').style.display = 'none';
        document.getElementById('stopCameraBtn').style.display = 'block';
        document.getElementById('takeFotoBtn').disabled = false;
        document.getElementById('cameraStatus').innerHTML = '<p>🟢 Kamera Aktif</p>';
        
        // Start face detection
        startFaceDetection();
        
        showNotification('Kamera berhasil diaktifkan', 'success');
    } catch (error) {
        console.error('Error accessing camera:', error);
        showNotification('Error mengakses kamera: ' + error.message, 'error');
    }
}

function stopCamera() {
    if (video.srcObject) {
        video.srcObject.getTracks().forEach(track => track.stop());
    }
    
    cameraActive = false;
    detectionRunning = false;
    
    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Update UI
    document.getElementById('startCameraBtn').style.display = 'block';
    document.getElementById('stopCameraBtn').style.display = 'none';
    document.getElementById('takeFotoBtn').disabled = true;
    document.getElementById('cameraStatus').innerHTML = '<p>🔴 Kamera Belum Aktif</p>';
    
    showNotification('Kamera dihentikan', 'info');
}

// ============== FACE DETECTION FUNCTION ==============
async function startFaceDetection() {
    if (!detectionRunning || !cameraActive) return;
    
    try {
        const detections = await faceapi
            .detectSingleFace(video)
            .withFaceLandmarks()
            .withFaceExpressions();
        
        // Clear canvas
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        if (detections) {
            // Draw detection
            const displaySize = { width: canvas.width, height: canvas.height };
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            
            // Draw box
            const box = resizedDetections.detection.box;
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 3;
            ctx.strokeRect(box.x, box.y, box.width, box.height);
            
            // Draw landmarks
            ctx.fillStyle = '#00ff00';
            resizedDetections.landmarks.positions.forEach((point, index) => {
                if (index % 5 === 0) { // Draw every 5th point to avoid clutter
                    ctx.beginPath();
                    ctx.arc(point.x, point.y, 2, 0, 2 * Math.PI);
                    ctx.fill();
                }
            });
            
            // Auto-detect attendance status
            autoDetectAttendanceStatus(detections);
            
            lastDetectedFace = detections;
            
            // Update status indicator
            updateStatusIndicator('detected');
        } else {
            lastDetectedFace = null;
            updateStatusIndicator('searching');
        }
    } catch (error) {
        console.error('Detection error:', error);
    }
    
    // Continue detection loop
    requestAnimationFrame(startFaceDetection);
}

// ============== AUTO DETECT ATTENDANCE STATUS ==============
function autoDetectAttendanceStatus(detections) {
    if (!detections) return;
    
    const expressions = detections.expressions;
    
    // Analyze expressions to determine status
    let status = 'Hadir';
    let message = '';
    
    // Check if face is detected at all
    const jamMasuk = document.getElementById('jamMasuk').value;
    const currentTime = getCurrentTime();
    
    if (jamMasuk) {
        const [jamMasukHours, jamMasukMins] = jamMasuk.split(':').map(Number);
        const [currentHours, currentMins] = currentTime.split(':').map(Number);
        
        const masukMinutes = jamMasukHours * 60 + jamMasukMins;
        const currentMinutes = currentHours * 60 + currentMins;
        const difference = currentMinutes - masukMinutes;
        
        // Determine attendance status based on time
        if (difference <= 0) {
            status = 'Hadir';
            message = '✓ Hadir (Tepat waktu)';
        } else if (difference > 0 && difference <= 15) {
            status = 'Hadir';
            message = '⏰ Hadir (Tepat waktu)';
        } else if (difference > 15 && difference <= 30) {
            status = 'Hadir';
            message = '⏱️ Hadir (Sedikit Terlambat)';
        } else {
            status = 'Hadir';
            message = '⚠️ Hadir (Terlambat)';
        }
    } else {
        status = 'Hadir';
        message = '✓ Wajah Terdeteksi - Hadir';
    }
    
    // Update detection message
    document.getElementById('detectionMessage').textContent = message;
    
    // Auto-select status
    const statusBtn = document.querySelector(`[data-status="${status}"]`);
    if (statusBtn) {
        selectStatus(statusBtn);
    }
}

// ============== SELECT STATUS ==============
function selectStatus(btn) {
    document.querySelectorAll('.status-btn').forEach(b => {
        b.classList.remove('active');
    });
    btn.classList.add('active');
    document.getElementById('statusKehadiran').value = btn.dataset.status;
}

// ============== TAKE FOTO ==============
function takeFoto() {
    const fotoCanvas = document.createElement('canvas');
    fotoCanvas.width = video.videoWidth;
    fotoCanvas.height = video.videoHeight;
    const fotoCtx = fotoCanvas.getContext('2d');
    fotoCtx.drawImage(video, 0, 0);
    
    // Download foto
    fotoCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `foto_absensi_${Date.now()}.jpg`;
        a.click();
        URL.revokeObjectURL(url);
    });
    
    showNotification('Foto berhasil diambil', 'success');
}

// ============== SAVE ATTENDANCE ==============
function saveAttendance() {
    // Validate form
    const nim = document.getElementById('nim').value;
    const nama = document.getElementById('nama').value;
    const prodi = document.getElementById('prodi').value;
    const kelas = document.getElementById('kelas').value;
    const mataKuliah = document.getElementById('mataKuliah').value;
    const jamMasuk = document.getElementById('jamMasuk').value;
    const dosen = document.getElementById('dosen').value;
    const status = document.getElementById('statusKehadiran').value;
    
    if (!nim || !nama || !prodi || !kelas || !mataKuliah || !jamMasuk || !dosen) {
        showNotification('Silakan lengkapi semua field!', 'warning');
        return;
    }
    
    // Create attendance record
    const record = {
        id: Date.now(),
        nim: nim,
        nama: nama,
        prodi: prodi,
        kelas: kelas,
        mataKuliah: mataKuliah,
        jamMasuk: jamMasuk,
        dosen: dosen,
        status: status,
        waktuAbsensi: new Date().toLocaleString('id-ID'),
        keterangan: document.getElementById('keterangan').value || '-'
    };
    
    // Add to data
    attendanceData.push(record);
    
    // Save to localStorage
    localStorage.setItem('attendanceData', JSON.stringify(attendanceData));
    
    // Update table
    addTableRow(record);
    
    // Update statistics
    updateStatistics();
    
    // Reset form
    resetForm();
    
    showNotification('Data absensi berhasil disimpan!', 'success');
}

// ============== ADD TABLE ROW ==============
function addTableRow(record) {
    const tableBody = document.getElementById('tableBody');
    const row = tableBody.insertRow(0);
    
    row.innerHTML = `
        <td>${record.nim}</td>
        <td>${record.nama}</td>
        <td>${record.kelas}</td>
        <td><span class="status-badge status-${record.status.toLowerCase()}">${record.status}</span></td>
        <td>${record.jamMasuk}</td>
        <td>${record.waktuAbsensi}</td>
        <td>
            <button class="btn-delete" onclick="deleteRecord(${record.id})">🗑️</button>
        </td>
    `;
}

// ============== DELETE RECORD ==============
function deleteRecord(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data ini?')) {
        attendanceData = attendanceData.filter(r => r.id !== id);
        localStorage.setItem('attendanceData', JSON.stringify(attendanceData));
        loadAttendanceData();
        updateStatistics();
        showNotification('Data berhasil dihapus', 'success');
    }
}

// ============== LOAD ATTENDANCE DATA ==============
function loadAttendanceData() {
    const saved = localStorage.getItem('attendanceData');
    attendanceData = saved ? JSON.parse(saved) : [];
    
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = '';
    
    attendanceData.forEach(record => {
        addTableRow(record);
    });
}

// ============== UPDATE STATISTICS ==============
function updateStatistics() {
    const total = attendanceData.length;
    const hadir = attendanceData.filter(r => r.status === 'Hadir').length;
    const izinSakit = attendanceData.filter(r => r.status === 'Izin' || r.status === 'Sakit').length;
    const alfaCount = attendanceData.filter(r => r.status === 'Alfa').length;
    const persentase = total > 0 ? Math.round((hadir / total) * 100) : 0;
    
    document.getElementById('totalMahasiswa').textContent = total;
    document.getElementById('hadirHariIni').textContent = hadir;
    document.getElementById('izinSakit').textContent = izinSakit;
    document.getElementById('alfa').textContent = alfaCount;
    document.getElementById('persentase').textContent = persentase + '%';
}

// ============== RESET FORM ==============
function resetForm() {
    document.getElementById('attendanceForm').reset();
    document.getElementById('statusKehadiran').value = 'Hadir';
    document.querySelector('[data-status="Hadir"]').classList.add('active');
    document.querySelectorAll('.status-btn').forEach(btn => {
        if (btn.dataset.status !== 'Hadir') {
            btn.classList.remove('active');
        }
    });
    document.getElementById('keteranganGroup').style.display = 'none';
}

// ============== PRINT DATA ==============
function printData() {
    let printWindow = window.open('', '', 'height=600,width=900');
    let printContent = '<h2>Laporan Absensi Mahasiswa</h2>';
    printContent += '<p>Tanggal: ' + new Date().toLocaleDateString('id-ID') + '</p>';
    printContent += '<table border="1" style="width:100%; border-collapse:collapse;">';
    printContent += '<tr><th>NIM</th><th>Nama</th><th>Kelas</th><th>Status</th><th>Jam Masuk</th><th>Waktu Absensi</th></tr>';
    
    attendanceData.forEach(record => {
        printContent += `<tr>
            <td>${record.nim}</td>
            <td>${record.nama}</td>
            <td>${record.kelas}</td>
            <td>${record.status}</td>
            <td>${record.jamMasuk}</td>
            <td>${record.waktuAbsensi}</td>
        </tr>`;
    });
    
    printContent += '</table>';
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
}

// ============== EXPORT TO EXCEL ==============
function exportToExcel() {
    let csv = 'NIM,Nama,Kelas,Program Studi,Mata Kuliah,Status,Jam Masuk,Waktu Absensi,Keterangan\n';
    
    attendanceData.forEach(record => {
        csv += `"${record.nim}","${record.nama}","${record.kelas}","${record.prodi}","${record.mataKuliah}","${record.status}","${record.jamMasuk}","${record.waktuAbsensi}","${record.keterangan}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `absensi_${new Date().getTime()}.csv`);
    link.click();
    
    showNotification('Data berhasil diekspor ke Excel', 'success');
}

// ============== UPDATE DATETIME ==============
function updateDateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateString = now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    document.getElementById('currentTime').textContent = timeString;
    document.getElementById('currentDate').textContent = dateString;
}

// ============== GET CURRENT TIME ==============
function getCurrentTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

// ============== UPDATE STATUS INDICATOR ==============
function updateStatusIndicator(state) {
    const indicator = document.getElementById('statusIndicator');
    indicator.classList.remove('detected');
    
    if (state === 'detected') {
        indicator.classList.add('active');
        indicator.classList.add('detected');
    } else if (state === 'searching') {
        indicator.classList.remove('active');
    }
}

// ============== SHOW NOTIFICATION ==============
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : type === 'warning' ? '#ff9800' : '#2196f3'};
        color: white;
        border-radius: 6px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Add animation
    const style = document.createElement('style');
    if (!document.querySelector('style[data-notification]')) {
        style.setAttribute('data-notification', 'true');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============== ADD STYLE FOR TABLE BADGES ==============
const style = document.createElement('style');
style.textContent = `
    .status-badge {
        padding: 5px 10px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 600;
    }
    
    .status-badge.status-hadir {
        background: #c8e6c9;
        color: #2e7d32;
    }
    
    .status-badge.status-izin {
        background: #fff9c4;
        color: #f57f17;
    }
    
    .status-badge.status-sakit {
        background: #ffccbc;
        color: #d84315;
    }
    
    .status-badge.status-alfa {
        background: #ffcdd2;
        color: #c62828;
    }
    
    .btn-delete {
        background: #f44336;
        color: white;
        border: none;
        padding: 6px 10px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 12px;
        transition: all 0.3s ease;
    }
    
    .btn-delete:hover {
        background: #d32f2f;
        transform: scale(1.05);
    }
`;
document.head.appendChild(style);
