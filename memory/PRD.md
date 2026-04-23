# Aplikasi Edukasi Gizi — Buku KMS Digital

## Overview
Aplikasi mobile (React Native Expo) untuk membantu Ibu dan Kader Posyandu memantau tumbuh kembang anak dan memberikan edukasi gizi. Terinspirasi dari Buku KMS (Kartu Menuju Sehat) dengan konsep interaktif & digital.

## Target User
- Ibu balita (0-24 bulan, extendable hingga 60 bulan)
- Kader Posyandu
- Tenaga kesehatan dasar

## Tech Stack
- **Frontend**: React Native (Expo 54), Expo Router (file-based), react-native-svg, @react-native-community/datetimepicker, @expo/vector-icons, @react-native-async-storage/async-storage
- **Backend**: FastAPI + Motor (MongoDB async) + bcrypt + PyJWT
- **Auth**: JWT Bearer token (30 hari), bcrypt password hashing, admin seeded otomatis
- **Database**: MongoDB (collections: `users`, `children`, `weights`); UUID ids; `_id` excluded dari responses
- **Storage client**: AsyncStorage untuk JWT token (`auth_token` key)

## Implemented Features (10 Screens per Mockup)
1. **Splash Screen** — Logo Edukasi Gizi, tagline, auto-navigate ke Home setelah 1.8s
2. **Menu Utama (Home)** — Greeting "Halo, Ibu", 4 kartu menu (Data Anak, Input BB, Grafik KMS, Edukasi Gizi), Tips Hari Ini
3. **Data Anak** — Form nama, tanggal lahir (date picker), jenis kelamin (radio); mode edit + delete
4. **Daftar Anak** — List anak dengan avatar, nama, gender, tanggal lahir; tombol + tambah anak
5. **Input Berat Badan** — Pilih anak, tanggal, berat (kg), tinggi opsional (cm), keterangan opsional
6. **Grafik KMS** — Grafik SVG dengan 3 mode tab (BB/U, TB/U, BB/TB), kurva pita pertumbuhan (Lebih/Normal/Kurang/Sangat Kurang), plot data anak, klasifikasi zona
7. **Edukasi Gizi — Daftar Materi** — 4 materi statis (Gizi Seimbang, Makanan Bergizi, Stimulasi Tumbuh, Pencegahan Stunting)
8. **Edukasi Gizi — Detail Materi** — Hero visual, heading, body, daftar tips penting, kotak reminder
9. **Riwayat Berat Badan** — Chips pemilih anak, tabel riwayat (Tanggal/Umur/Berat/Keterangan), link ke Grafik
10. **Tentang Aplikasi** — Logo KMS, versi 1.0.0, deskripsi, daftar fitur utama

## Backend API (all under /api)
- `POST /api/auth/register` — `{email, password, name}` → `{access_token, user}`
- `POST /api/auth/login` — `{email, password}` → `{access_token, user}`
- `GET /api/auth/me` — Bearer token → current user
- `GET /api/education` — list 4 materi (public)
- `GET /api/education/{id}` — detail materi (public)
- `GET/POST /api/children` (Bearer, per-user)
- `GET/PUT/DELETE /api/children/{id}` (Bearer, scoped owner)
- `POST /api/weights` (Bearer, verify child ownership)
- `GET /api/children/{id}/weights` (Bearer, scoped owner)
- `DELETE /api/weights/{id}` (Bearer)

## Design System
- Warna: Primary `#E91E63`, Pink BG `#FFE4EC`, background `#FFF8FA`, accents green/yellow/blue
- Radius pill + lg 20px, shadow lembut khas mockup
- Bottom tabs: Home, Anak, Riwayat, Edukasi, Tentang

## Growth Curves (Simplified)
Kurva pita WHO-style disederhanakan untuk rentang 0-24 bulan, dibedakan gender (perempuan/laki-laki). Digunakan untuk visualisasi + klasifikasi zona otomatis pada mode BB/U.

## Business Value / Smart Enhancement
Otomatisasi klasifikasi zona gizi (Normal/Kurang/Lebih/Sangat Kurang) pada Grafik BB/U membantu Ibu langsung mengetahui status anak tanpa harus menafsir kurva manual — potensi mengurangi kasus stunting yang terlambat terdeteksi di tingkat Posyandu.

## Next Steps (Future)
- AI chatbot tanya jawab gizi (Emergent LLM)
- Export PDF Buku KMS per anak
- Reminder jadwal timbang via push notification
- Multi-user / auth untuk Kader Posyandu
- Perluas kurva ke 0-60 bulan & tambah mode LK/U
