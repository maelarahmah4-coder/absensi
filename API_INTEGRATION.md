# API Integration Guide - Smart Attendance Campus

## Overview

Aplikasi saat ini menggunakan **LocalStorage** browser. Untuk production, Anda bisa integrate dengan backend API.

---

## 🔌 API Endpoints yang Dibutuhkan

### 1. POST /api/attendance - Simpan Data Absensi

**Request**:
```json
{
  "nim": "22010123",
  "nama": "Nama Mahasiswa",
  "prodi": "Informatika",
  "kelas": "IF-22B",
  "mataKuliah": "Pemrograman Web",
  "jamMasuk": "10:00",
  "dosen": "Nama Dosen",
  "status": "Hadir",
  "keterangan": "-"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 123,
    "nim": "22010123",
    "created_at": "2026-06-07T10:03:41"
  }
}
```

### 2. GET /api/attendance - Ambil Data Absensi

**Query Parameters**:
- `?date=2026-06-07` (optional)
- `?kelas=IF-22B` (optional)
- `?status=Hadir` (optional)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 123,
      "nim": "22010123",
      "nama": "Nama Mahasiswa",
      "prodi": "Informatika",
      "kelas": "IF-22B",
      "mataKuliah": "Pemrograman Web",
      "jamMasuk": "10:00",
      "dosen": "Nama Dosen",
      "status": "Hadir",
      "waktuAbsensi": "2026-06-07T10:03:41",
      "keterangan": "-"
    }
  ],
  "total": 1
}
```

### 3. DELETE /api/attendance/:id - Hapus Data

**Response**:
```json
{
  "success": true,
  "message": "Data berhasil dihapus"
}
```

### 4. GET /api/statistics - Ambil Statistik

**Response**:
```json
{
  "success": true,
  "data": {
    "total": 100,
    "hadir": 85,
    "izin_sakit": 10,
    "alfa": 5,
    "persentase": 85
  }
}
```

### 5. POST /api/reports - Generate Laporan

**Request**:
```json
{
  "format": "pdf",
  "startDate": "2026-06-01",
  "endDate": "2026-06-30",
  "kelas": "IF-22B"
}
```

**Response**:
```json
{
  "success": true,
  "url": "/reports/laporan_IF22B_202606.pdf"
}
```

---

## 🔧 Implementation

### Step 1: Update saveAttendance() di js/app.js

**Before (LocalStorage)**:
```javascript
function saveAttendance() {
    // ... validation ...
    attendanceData.push(record);
    localStorage.setItem('attendanceData', JSON.stringify(attendanceData));
}
```

**After (API)**:
```javascript
async function saveAttendance() {
    // ... validation ...
    
    try {
        const response = await fetch('/api/attendance', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify(record)
        });
        
        if (!response.ok) throw new Error('Failed to save');
        
        const data = await response.json();
        
        if (data.success) {
            record.id = data.data.id;
            attendanceData.push(record);
            addTableRow(record);
            updateStatistics();
            resetForm();
            showNotification('Data berhasil disimpan!', 'success');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error menyimpan data: ' + error.message, 'error');
    }
}
```

### Step 2: Update loadAttendanceData() untuk API

**Before (LocalStorage)**:
```javascript
function loadAttendanceData() {
    const saved = localStorage.getItem('attendanceData');
    attendanceData = saved ? JSON.parse(saved) : [];
    // ...
}
```

**After (API)**:
```javascript
async function loadAttendanceData() {
    try {
        const response = await fetch('/api/attendance', {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });
        
        if (!response.ok) throw new Error('Failed to load');
        
        const data = await response.json();
        attendanceData = data.data || [];
        
        const tableBody = document.getElementById('tableBody');
        tableBody.innerHTML = '';
        attendanceData.forEach(record => addTableRow(record));
        
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error loading data', 'error');
    }
}
```

### Step 3: Update deleteRecord() untuk API

**After (API)**:
```javascript
async function deleteRecord(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data ini?')) {
        try {
            const response = await fetch(`/api/attendance/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            });
            
            if (!response.ok) throw new Error('Failed to delete');
            
            const data = await response.json();
            if (data.success) {
                attendanceData = attendanceData.filter(r => r.id !== id);
                loadAttendanceData();
                updateStatistics();
                showNotification('Data berhasil dihapus', 'success');
            }
        } catch (error) {
            showNotification('Error menghapus data: ' + error.message, 'error');
        }
    }
}
```

### Step 4: Add Authentication

```javascript
// Helper functions
function setToken(token) {
    localStorage.setItem('authToken', token);
}

function getToken() {
    return localStorage.getItem('authToken');
}

function clearToken() {
    localStorage.removeItem('authToken');
}

// Check authentication on page load
document.addEventListener('DOMContentLoaded', async () => {
    if (!getToken()) {
        // Redirect to login atau request authentication
        console.log('No auth token found');
    }
    // ... rest of initialization
});
```

---

## 🛠️ Backend Examples

### Node.js + Express

```javascript
const express = require('express');
const cors = require('cors');
const db = require('./database');
const auth = require('./auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use(auth.middleware);

// Simpan absensi
app.post('/api/attendance', async (req, res) => {
    try {
        const { nim, nama, prodi, kelas, mataKuliah, jamMasuk, dosen, status, keterangan } = req.body;
        
        const result = await db.query(
            'INSERT INTO attendance (nim, nama, prodi, kelas, mata_kuliah, jam_masuk, dosen, status, keterangan, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
            [nim, nama, prodi, kelas, mataKuliah, jamMasuk, dosen, status, keterangan]
        );
        
        res.json({
            success: true,
            data: {
                id: result.insertId,
                nim,
                created_at: new Date()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Ambil data absensi
app.get('/api/attendance', async (req, res) => {
    try {
        const { date, kelas, status } = req.query;
        let query = 'SELECT * FROM attendance WHERE 1=1';
        const params = [];
        
        if (date) {
            query += ' AND DATE(created_at) = ?';
            params.push(date);
        }
        if (kelas) {
            query += ' AND kelas = ?';
            params.push(kelas);
        }
        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }
        
        query += ' ORDER BY created_at DESC';
        
        const results = await db.query(query, params);
        
        res.json({
            success: true,
            data: results,
            total: results.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Hapus data
app.delete('/api/attendance/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await db.query('DELETE FROM attendance WHERE id = ?', [id]);
        
        res.json({
            success: true,
            message: 'Data berhasil dihapus'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.listen(3000, () => console.log('Server running on port 3000'));
```

### Python + Flask

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import sqlite3

app = Flask(__name__)
CORS(app)

# Database
def get_db():
    db = sqlite3.connect('attendance.db')
    db.row_factory = sqlite3.Row
    return db

# Simpan absensi
@app.route('/api/attendance', methods=['POST'])
def save_attendance():
    try:
        data = request.json
        db = get_db()
        
        db.execute('''
            INSERT INTO attendance 
            (nim, nama, prodi, kelas, mata_kuliah, jam_masuk, dosen, status, keterangan, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data['nim'],
            data['nama'],
            data['prodi'],
            data['kelas'],
            data['mataKuliah'],
            data['jamMasuk'],
            data['dosen'],
            data['status'],
            data['keterangan'],
            datetime.now()
        ))
        
        db.commit()
        last_id = db.lastrowid
        db.close()
        
        return jsonify({
            'success': True,
            'data': {
                'id': last_id,
                'nim': data['nim'],
                'created_at': str(datetime.now())
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# Ambil data absensi
@app.route('/api/attendance', methods=['GET'])
def get_attendance():
    try:
        date = request.args.get('date')
        kelas = request.args.get('kelas')
        status = request.args.get('status')
        
        db = get_db()
        query = 'SELECT * FROM attendance WHERE 1=1'
        params = []
        
        if date:
            query += ' AND DATE(created_at) = ?'
            params.append(date)
        if kelas:
            query += ' AND kelas = ?'
            params.append(kelas)
        if status:
            query += ' AND status = ?'
            params.append(status)
        
        query += ' ORDER BY created_at DESC'
        
        cursor = db.execute(query, params)
        results = cursor.fetchall()
        db.close()
        
        data = [dict(row) for row in results]
        
        return jsonify({
            'success': True,
            'data': data,
            'total': len(data)
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=3000)
```

---

## 🗄️ Database Schema

### SQL (MySQL)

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
    keterangan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_nim (nim),
    INDEX idx_waktu (created_at),
    INDEX idx_kelas (kelas)
);

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE,
    password VARCHAR(255),
    role VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### SQLite

```sql
CREATE TABLE attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nim TEXT NOT NULL,
    nama TEXT NOT NULL,
    prodi TEXT,
    kelas TEXT,
    mata_kuliah TEXT,
    jam_masuk TEXT,
    dosen TEXT,
    status TEXT,
    keterangan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_nim ON attendance(nim);
CREATE INDEX idx_waktu ON attendance(created_at);
```

---

## 🔐 Authentication

### JWT Example

```javascript
// Frontend
async function login(username, password) {
    const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();
    if (data.success) {
        setToken(data.token);
        window.location.href = '/';
    }
}

// Backend (Node.js)
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    
    // Verify credentials
    const user = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    
    if (user && await bcrypt.compare(password, user.password)) {
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
        res.json({ success: true, token });
    } else {
        res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
});
```

---

## 🚀 Environment Variables

Buat file `.env`:
```
API_BASE_URL=https://api.yourdomain.com
JWT_SECRET=your-secret-key
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=attendance_db
```

---

## 📝 Error Handling

```javascript
// Global error handler
async function apiCall(endpoint, options = {}) {
    try {
        const response = await fetch(endpoint, {
            headers: {
                'Authorization': `Bearer ${getToken()}`,
                ...options.headers
            },
            ...options
        });
        
        if (response.status === 401) {
            clearToken();
            window.location.href = '/login';
            return;
        }
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        return await response.json();
    } catch (error) {
        showNotification(error.message, 'error');
        throw error;
    }
}
```

---

## 🧪 Testing

```bash
# Test API dengan curl
curl -X POST http://localhost:3000/api/attendance \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "nim": "22010123",
    "nama": "Test",
    "status": "Hadir"
  }'

# Atau gunakan Postman untuk testing UI
```

---

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [JWT Authentication](https://jwt.io/)
- [REST API Best Practices](https://restfulapi.net/)

---

**API Integration Guide v1.0** | Last Updated: 7 Juni 2026
