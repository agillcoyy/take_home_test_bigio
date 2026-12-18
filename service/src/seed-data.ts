import type { Comment, Database, Priority, Status, Ticket, User } from './types.ts'
import { hashPassword } from './auth.ts'

const defaultHash = hashPassword('password123')
const users: User[] = [
  { id: 1, name: 'Andi Pratama', email: 'andi@contoh.test', passwordHash: defaultHash },
  { id: 2, name: 'Sari Wulandari', email: 'sari@contoh.test', passwordHash: defaultHash },
  { id: 3, name: 'Budi Santoso', email: 'budi@contoh.test', passwordHash: defaultHash },
  { id: 4, name: 'Dewi Lestari', email: 'dewi@contoh.test', passwordHash: defaultHash }
]

// Waktu relatif terhadap hari ini. `time` ditulis dalam WIB (UTC+7).
function daysAgo(days: number, time: string): string {
  const [hour, minute] = time.split(':').map(Number)
  const date = new Date()
  date.setUTCDate(date.getUTCDate() - days)
  date.setUTCHours(hour - 7, minute, 0, 0)
  return date.toISOString()
}

type Row = [title: string, description: string, status: Status, priority: Priority, assigneeId: number | null, created: [days: number, time: string], updated: [days: number, time: string]]

const rows: Row[] = [
  ['Printer lantai 2 tidak bisa mencetak', 'Antrean cetak menumpuk sejak pagi, sudah dicoba restart.', 'Done', 'Medium', 1, [21, '09:15'], [20, '14:00']],
  ['Lupa password email kantor', 'Akun terkunci setelah beberapa kali salah memasukkan password.', 'Done', 'High', 2, [18, '08:30'], [18, '10:05']],
  ['Minta akses folder keuangan', 'Staf baru di tim keuangan perlu akses baca ke folder laporan.', 'Waiting for User', 'Low', 3, [16, '13:20'], [12, '09:00']],
  ['VPN sering putus', 'Koneksi terputus kira-kira setiap sepuluh menit saat bekerja dari rumah.', 'In Progress', 'High', 1, [14, '10:45'], [3, '16:10']],
  ['Laptop sangat lambat saat dibuka', 'Butuh hampir lima belas menit sampai bisa dipakai.', 'New', 'Medium', null, [12, '11:00'], [12, '11:00']],
  ['Proyektor ruang rapat buram', 'Gambar tidak fokus walaupun lensa sudah diputar.', 'In Progress', 'Low', 4, [10, '15:30'], [8, '09:40']],
  ['Instalasi aplikasi desain', 'Tim pemasaran perlu aplikasi desain di dua laptop.', 'Waiting for User', 'Medium', 2, [9, '09:05'], [7, '13:15']],
  ['Wi-Fi tamu tidak muncul', 'Tamu di lobi tidak menemukan jaringan Wi-Fi tamu.', 'Done', 'Medium', 3, [8, '08:10'], [7, '11:30']],
  ['Aplikasi absensi error saat login', 'Muncul pesan kesalahan server setiap kali masuk.', 'In Progress', 'High', 2, [6, '06:00'], [2, '10:20']],
  ['Monitor kedua tidak terdeteksi', 'Sudah ganti kabel, tetap tidak muncul.', 'New', 'Low', null, [5, '14:45'], [5, '14:45']],
  ['Email masuk ke folder spam', 'Email dari vendor langganan selalu dianggap spam.', 'Waiting for User', 'Low', 4, [4, '10:30'], [3, '09:25']],
  ['Ganti baterai mouse ruang resepsionis', 'Mouse sering mati sendiri.', 'Done', 'Low', 1, [3, '11:50'], [2, '15:00']],
  ['Tidak bisa membuka file lampiran', 'Lampiran PDF dari pelanggan tampil kosong.', 'In Progress', 'Medium', 3, [2, '13:05'], [1, '09:10']],
  ['Server berbagi file penuh', 'Unggahan gagal karena ruang penyimpanan habis.', 'New', 'High', 1, [1, '08:40'], [1, '08:40']],
  ['Permintaan headset untuk tim dukungan', 'Dua headset rusak, perlu pengganti minggu ini.', 'New', 'Medium', 4, [1, '10:15'], [1, '10:15']]
]

const comments: [ticketId: number, authorId: number, body: string, created: [number, string]][] = [
  [3, 3, 'Mohon kirim persetujuan dari atasan terlebih dahulu.', [12, '09:00']],
  [4, 1, 'Sudah saya coba ganti server VPN, sedang dipantau.', [3, '16:10']],
  [9, 2, 'Log server sudah diambil, sedang diperiksa.', [5, '09:30']],
  [9, 1, 'Ada tiga karyawan lain yang melaporkan hal sama.', [4, '13:00']],
  [15, 4, 'Stok gudang tinggal satu, sisanya saya ajukan pembelian.', [1, '11:00']],
  [15, 2, 'Kalau bisa yang ada peredam bisingnya.', [1, '13:30']]
]

export function createSeed(): Database {
  return {
    users,
    tickets: rows.map(
      ([title, description, status, priority, assigneeId, created, updated], index): Ticket => ({
        id: index + 1,
        title,
        description,
        status,
        priority,
        assigneeId,
        createdAt: daysAgo(...created),
        updatedAt: daysAgo(...updated)
      })
    ),
    comments: comments.map(
      ([ticketId, authorId, body, created], index): Comment => ({
        id: index + 1,
        ticketId,
        authorId,
        body,
        createdAt: daysAgo(...created)
      })
    )
  }
}
