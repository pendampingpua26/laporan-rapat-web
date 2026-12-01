// Modul Nota Dinas: tipe data, pilihan status, dan aturan tampilan.
export type NdKind = 'masuk' | 'keluar';

export type NdMasuk = {
  rowId: number;
  no: string;
  'Tanggal Masuk': string; 'Tanggal Masuk|text': string;
  'Tanggal surat': string; 'Tanggal surat|text': string;
  Dari: string; 'Nomor surat': string; Prihal: string; Kepada: string; Sifat: string; 'Sifat Arahan': string;
  'Arahan Kabid': string; 'Arahan Kasubid': string; Disposisi: string; 'Penyerahan Disposisi': boolean;
  Keterangan: string; Output: string; 'Link Disposisi': string; 'Link Dokumen TL': string;
  tl: boolean; status: string; rawStatus: string; revisi: number;
};
export type NdKeluar = {
  rowId: number;
  no: string;
  'Tanggal surat': string; 'Tanggal surat|text': string;
  Dari: string; 'Nomor surat': string; Hal: string; Sifat: string; SPJ: boolean;
  'Dikerjakan oleh': string; File: string; Keterangan: string;
  status: string; rawStatus: string; revisi: number;
};
export type NdData = { masuk: NdMasuk[]; keluar: NdKeluar[] };

export const MASUK_STATUS = ['proses TL', 'proses TTD bu kabid', 'Revisi dari Kabid', 'Sudah di Kaban', 'Revisi Kaban', 'Sudah Selesai', 'Arsip'];
export const KELUAR_STATUS = ['TTD Kabid', 'Revisi Kabid', 'Sudah di Kaban', 'Revisi Kaban', 'Sudah Selesai'];
export const SIFAT = ['Biasa', 'Penting', 'Segera', 'Sangat Segera', 'Hari ini', 'Rahasia'];
export const OUTPUT = ['Tindak lanjut', 'Bersifat informasi'];

export const MASUK_STAGES = ['Proses TL', 'TTD Kabid', 'Kaban', 'Selesai'];
export const KELUAR_STAGES = ['TTD Kabid', 'Kaban', 'Selesai'];

export type Tone = 'ok' | 'wait' | 'act' | 'info';
// stage = tahap yang sedang berjalan; stage sama dengan jumlah tahap berarti semua selesai
export const MASUK_META: Record<string, { tone: Tone; stage: number; icon: string }> = {
  'proses TL': { tone: 'wait', stage: 0, icon: '⏳' },
  'proses TTD bu kabid': { tone: 'info', stage: 1, icon: '✍' },
  'Revisi dari Kabid': { tone: 'act', stage: 1, icon: '✎' },
  'Sudah di Kaban': { tone: 'info', stage: 2, icon: '📨' },
  'Revisi Kaban': { tone: 'act', stage: 2, icon: '✎' },
  'Sudah Selesai': { tone: 'ok', stage: 4, icon: '✔' },
  Arsip: { tone: 'ok', stage: 4, icon: '📁' },
};
export const KELUAR_META: Record<string, { tone: Tone; stage: number; icon: string }> = {
  'TTD Kabid': { tone: 'wait', stage: 0, icon: '✍' },
  'Revisi Kabid': { tone: 'act', stage: 0, icon: '✎' },
  'Sudah di Kaban': { tone: 'info', stage: 1, icon: '📨' },
  'Revisi Kaban': { tone: 'act', stage: 1, icon: '✎' },
  'Sudah Selesai': { tone: 'ok', stage: 3, icon: '✔' },
};

export const isRevisi = (s: string) => /^revisi/i.test(s);
export const masukDone = (i: NdMasuk) => !i.tl || i.status === 'Sudah Selesai' || i.status === 'Arsip';
export const keluarDone = (i: NdKeluar) => i.status === 'Sudah Selesai';
// badge di menu: surat yang belum selesai
export const activeCount = (d: NdData | null) =>
  d ? d.masuk.filter((i) => !masukDone(i)).length + d.keluar.filter((i) => !keluarDone(i)).length : 0;

export function sifatClass(s: string): string {
  const t = (s || '').trim().toLowerCase();
  if (t === 'sangat segera' || t === 'hari ini') return 'merah';
  if (t === 'segera' || t === 'penting') return 'amber';
  if (t === 'rahasia') return 'ungu';
  return 'abu';
}

export const MASUK_FILTERS: { id: string; label: string; test: (i: NdMasuk) => boolean }[] = [
  { id: 'all', label: 'Semua', test: () => true },
  { id: 'act', label: 'Aktif', test: (i) => !masukDone(i) },
  { id: 'rev', label: 'Revisi', test: (i) => i.tl && isRevisi(i.status) },
  { id: 'done', label: 'Selesai', test: (i) => i.tl && i.status === 'Sudah Selesai' },
  { id: 'arsip', label: 'Arsip', test: (i) => !i.tl || i.status === 'Arsip' },
];
export const KELUAR_FILTERS: { id: string; label: string; test: (i: NdKeluar) => boolean }[] = [
  { id: 'all', label: 'Semua', test: () => true },
  { id: 'act', label: 'Aktif', test: (i) => !keluarDone(i) },
  { id: 'rev', label: 'Revisi', test: (i) => isRevisi(i.status) },
  { id: 'done', label: 'Selesai', test: (i) => keluarDone(i) },
  { id: 'spj', label: 'SPJ ✓', test: (i) => i.SPJ },
];
