'use client';
import { useState } from 'react';
import { rpc } from '@/lib/client';
import { KELUAR_STATUS, MASUK_STATUS, OUTPUT, SIFAT, type NdKind } from '@/lib/nd';

type F = { k: string; label: string; type: 'text' | 'date' | 'area' | 'select' | 'check' | 'url'; opts?: string[]; req?: boolean; hint?: string };

const MASUK: F[] = [
  { k: 'Tanggal Masuk', label: 'Tanggal masuk', type: 'date' },
  { k: 'Tanggal surat', label: 'Tanggal surat', type: 'date' },
  { k: 'Dari', label: 'Dari', type: 'text' },
  { k: 'Nomor surat', label: 'Nomor surat', type: 'text' },
  { k: 'Prihal', label: 'Prihal', type: 'area', req: true },
  { k: 'Kepada', label: 'Kepada', type: 'text' },
  { k: 'Sifat', label: 'Sifat', type: 'select', opts: SIFAT },
  { k: 'Sifat Arahan', label: 'Sifat arahan', type: 'text' },
  { k: 'Arahan Kabid', label: 'Arahan Kabid', type: 'area' },
  { k: 'Arahan Kasubid', label: 'Arahan Kasubid', type: 'area' },
  { k: 'Disposisi', label: 'Disposisi (PIC)', type: 'text' },
  { k: 'Penyerahan Disposisi', label: 'Disposisi sudah diserahkan', type: 'check' },
  { k: 'Output', label: 'Output', type: 'select', opts: OUTPUT },
  { k: 'Tindak Lanjut', label: 'Tindak lanjut (status)', type: 'select', opts: MASUK_STATUS, hint: 'Hanya untuk surat yang perlu ditindaklanjuti.' },
  { k: 'Keterangan', label: 'Keterangan', type: 'area' },
  { k: 'Link Disposisi', label: 'Link disposisi (Google Drive)', type: 'url' },
  { k: 'Link Dokumen TL', label: 'Link dokumen tindak lanjut (Google Drive)', type: 'url' },
];
const KELUAR: F[] = [
  { k: 'Tanggal surat', label: 'Tanggal surat', type: 'date' },
  { k: 'Dari', label: 'Dari', type: 'text' },
  { k: 'Nomor surat', label: 'Nomor surat', type: 'text' },
  { k: 'Hal', label: 'Hal', type: 'area', req: true },
  { k: 'Sifat', label: 'Sifat', type: 'select', opts: SIFAT },
  { k: 'SPJ', label: 'SPJ (opsional, bisa dicentang kapan saja)', type: 'check' },
  { k: 'Catatan', label: 'Catatan (status proses)', type: 'select', opts: KELUAR_STATUS },
  { k: 'Dikerjakan oleh', label: 'Dikerjakan oleh (PIC)', type: 'text' },
  { k: 'File', label: 'Link file (Google Drive)', type: 'url' },
  { k: 'Keterangan', label: 'Keterangan', type: 'area', hint: 'Contoh: TL Disposisi No 1' },
];

type Props = {
  kind?: NdKind;          // ada = mengubah baris yang sudah ada
  item?: any;
  onClose: () => void;
  onSaved: (kind: NdKind) => void;
};

function initial(kind: NdKind, item?: any): Record<string, any> {
  const fields = kind === 'masuk' ? MASUK : KELUAR;
  const v: Record<string, any> = {};
  fields.forEach((f) => {
    if (f.k === 'Tindak Lanjut' || f.k === 'Catatan') v[f.k] = item ? item.rawStatus || '' : '';
    else if (f.type === 'check') v[f.k] = item ? !!item[f.k] : false;
    else v[f.k] = item ? item[f.k] || '' : '';
  });
  if (!item && kind === 'masuk') {
    v['Output'] = 'Tindak lanjut';
    v['Tindak Lanjut'] = 'proses TL';
    v['Sifat'] = 'Biasa';
    const t = new Date();
    v['Tanggal Masuk'] = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  }
  if (!item && kind === 'keluar') {
    v['Catatan'] = 'TTD Kabid';
    v['Sifat'] = 'Biasa';
  }
  return v;
}

export default function NdForm({ kind: editKind, item, onClose, onSaved }: Props) {
  const editing = !!item;
  const [kind, setKind] = useState<NdKind>(editKind || 'masuk');
  const [vals, setVals] = useState<Record<string, any>>(() => initial(editKind || 'masuk', item));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  const fields = kind === 'masuk' ? MASUK : KELUAR;
  const info = kind === 'masuk' && /informasi/i.test(vals['Output'] || '');
  const set = (k: string, v: any) => setVals((o) => ({ ...o, [k]: v }));

  function switchKind(k: NdKind) {
    if (editing || k === kind) return;
    setKind(k);
    setVals(initial(k));
    setErrors({});
  }

  async function save() {
    const e: Record<string, string> = {};
    fields.forEach((f) => {
      if (f.req && !String(vals[f.k] || '').trim()) e[f.k] = 'Wajib diisi.';
      if (f.type === 'url' && vals[f.k] && !/^https?:\/\//i.test(String(vals[f.k]).trim())) e[f.k] = 'Isi dengan link lengkap yang diawali https://';
    });
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    setErr('');
    try {
      const values: Record<string, any> = { ...vals };
      if (info) values['Tindak Lanjut'] = '';
      await rpc('ndSave', { kind, rowId: item?.rowId, values });
      setDone(true);
      onSaved(kind);
    } catch (x: any) {
      setErr(x.message);
    } finally {
      setSaving(false);
    }
  }

  if (done) {
    return (
      <div className="card">
        <h2>{editing ? 'Perubahan tersimpan' : 'Surat tersimpan'}</h2>
        <p className="sub">Data sudah masuk ke tab “{kind === 'masuk' ? 'Surat Masuk' : 'Surat Keluar'}” di spreadsheet Disposisi Surat Kesra.</p>
        <div className="row">
          <button className="grow" onClick={onClose}>Lihat di Nota Dinas</button>
          {!editing && (
            <button className="ghost" onClick={() => { setVals(initial(kind)); setDone(false); window.scrollTo({ top: 0 }); }}>Input surat lagi</button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="eyebrow">✦ Persuratan</div>
      <h1>{editing ? 'Edit data surat' : 'Input Nota Dinas'}</h1>
      <p className="sub">Data langsung ditulis ke spreadsheet Disposisi Surat Kesra.</p>

      <div className="tabs" role="tablist" aria-label="Tujuan sheet">
        <button className={'tab' + (kind === 'masuk' ? ' on' : '')} disabled={editing && kind !== 'masuk'} onClick={() => switchKind('masuk')}>Surat Masuk</button>
        <button className={'tab' + (kind === 'keluar' ? ' on' : '')} disabled={editing && kind !== 'keluar'} onClick={() => switchKind('keluar')}>Surat Keluar</button>
      </div>

      {fields.map((f) => {
        if (f.k === 'Tindak Lanjut' && info) return null;
        const id = 'nd-' + f.k.replace(/\W+/g, '');
        const v = vals[f.k];
        const bad = errors[f.k];
        if (f.type === 'check')
          return (
            <label key={f.k} className="spj">
              <input type="checkbox" checked={!!v} onChange={(e) => set(f.k, e.target.checked)} />
              <span>{f.label}</span>
            </label>
          );
        return (
          <div key={f.k} className={'field' + (bad ? ' bad' : '')}>
            <label htmlFor={id}>{f.label}{f.req && <span className="req">*</span>}</label>
            {f.hint && <div className="hint">{f.hint}</div>}
            {f.type === 'area' ? (
              <textarea id={id} rows={3} value={v} onChange={(e) => set(f.k, e.target.value)} />
            ) : f.type === 'select' ? (
              <select id={id} value={v} onChange={(e) => set(f.k, e.target.value)}>
                {!(f.opts || []).includes(v) && <option value={v}>{v || '(kosong)'}</option>}
                {(f.opts || []).map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input id={id} type={f.type === 'date' ? 'date' : 'text'} inputMode={f.type === 'url' ? 'url' : undefined} value={v} onChange={(e) => set(f.k, e.target.value)} />
            )}
            {bad && <div className="err">{bad}</div>}
          </div>
        );
      })}

      {err && <div className="banner">{err}</div>}
      <div className="row">
        <button className="grow" onClick={save} disabled={saving}>{saving ? 'Menyimpan…' : editing ? 'Simpan perubahan' : 'Simpan ke spreadsheet'}</button>
        <button className="ghost" onClick={onClose} disabled={saving}>Batal</button>
      </div>
    </div>
  );
}
