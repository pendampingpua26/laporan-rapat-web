'use client';
import { useState } from 'react';
import {
  KELUAR_META, KELUAR_STAGES, KELUAR_STATUS, MASUK_META, MASUK_STAGES, MASUK_STATUS, sifatClass,
  type NdKeluar, type NdMasuk,
} from '@/lib/nd';

function Stepper({ stages, stage, tone, label }: { stages: string[]; stage: number; tone: string; label: string }) {
  return (
    <div className="progress" aria-label={'Tahap: ' + label}>
      {stages.map((s, i) => {
        const cls = i < stage ? 'done' : i === stage ? 'cur' + (tone === 'act' ? ' warn' : '') : '';
        return (
          <div key={s} className={'pstep ' + cls}>
            <div className="dot" />
            {s}
          </div>
        );
      })}
    </div>
  );
}

function Opts({ list, current }: { list: string[]; current: string }) {
  const all = list.includes(current) ? list : [current, ...list];
  return <>{all.map((s) => <option key={s} value={s}>{s}</option>)}</>;
}

const Sifat = ({ v }: { v: string }) => (v ? <span className={'sifat ' + sifatClass(v)}>{v}</span> : null);

type Common<T> = {
  item: T;
  onStatus: (item: T, to: string) => void;
  onCheck: (item: T, field: string, on: boolean) => void;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
};

export function MasukCard({ item, onStatus, onCheck, onEdit, onDelete }: Common<NdMasuk>) {
  const [open, setOpen] = useState(false);
  const meta = MASUK_META[item.status] || MASUK_META['proses TL'];
  const tgl = item['Tanggal surat|text'] || item['Tanggal Masuk|text'];
  return (
    <div className="card">
      <div className="row" style={{ gap: 6 }}>
        <Sifat v={item.Sifat} />
        {item['Sifat Arahan'] && <span className="sifat abu">{item['Sifat Arahan']}</span>}
      </div>
      <h3>{item.Prihal || '(tanpa perihal)'}</h3>
      <div className="meta">{item.Dari ? 'Dari ' + item.Dari : 'Pengirim belum diisi'}{item['Nomor surat'] ? ' · ' + item['Nomor surat'] : ''}</div>
      <div className="meta">
        {tgl ? 'Surat ' + tgl : 'Tanggal surat belum diisi'}
        {item['Tanggal Masuk|text'] && item['Tanggal Masuk|text'] !== tgl ? ' · Masuk ' + item['Tanggal Masuk|text'] : ''}
      </div>
      {item.Kepada && <div className="meta">Kepada: {item.Kepada}</div>}

      {item.tl ? (
        <>
          <div className="row" style={{ gap: 8 }}>
            <div className={'badge ' + meta.tone}><span aria-hidden>{meta.icon}</span> {item.status}</div>
            {item.revisi > 0 && <div className="badge act">⚠ Sudah direvisi {item.revisi}×</div>}
          </div>
          <Stepper stages={MASUK_STAGES} stage={meta.stage} tone={meta.tone} label={item.status} />
        </>
      ) : (
        <div className="badge ok"><span aria-hidden>📁</span> Arsip · bersifat informasi</div>
      )}

      {(item['Arahan Kabid'] || item['Arahan Kasubid'] || item.Disposisi || item.tl) && (
        <div className="ndbox">
          {item['Arahan Kabid'] && <div><span>Arahan Kabid</span>{item['Arahan Kabid']}</div>}
          {item['Arahan Kasubid'] && <div><span>Arahan Kasubid</span>{item['Arahan Kasubid']}</div>}
          <div><span>Disposisi (PIC)</span>{item.Disposisi || <i>belum diisi</i>}</div>
          <label className="spj" style={{ margin: 0, minHeight: 40 }}>
            <input type="checkbox" checked={item['Penyerahan Disposisi']} onChange={(e) => onCheck(item, 'Penyerahan Disposisi', e.target.checked)} />
            <span>Disposisi sudah diserahkan</span>
          </label>
        </div>
      )}

      {item.tl && (
        <div className="field" style={{ margin: '0 0 12px' }}>
          <label htmlFor={'ms' + item.rowId}>Ubah status</label>
          <select id={'ms' + item.rowId} value={item.status} onChange={(e) => onStatus(item, e.target.value)}>
            <Opts list={MASUK_STATUS} current={item.status} />
          </select>
        </div>
      )}

      <div className="row">
        {item['Link Disposisi'] && <a className="btn ghost" href={item['Link Disposisi']} target="_blank" rel="noreferrer">Disposisi</a>}
        {item['Link Dokumen TL'] && <a className="btn ghost" href={item['Link Dokumen TL']} target="_blank" rel="noreferrer">Dokumen TL</a>}
        <button className="ghost" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Tutup' : 'Lainnya'}</button>
      </div>
      {open && (
        <div className="more">
          {item.Keterangan && <div className="meta">Keterangan: {item.Keterangan}</div>}
          <button className="ghost" onClick={() => onEdit(item)}>Edit data surat</button>
          <button className="danger" onClick={() => onDelete(item)}>Hapus dari spreadsheet</button>
        </div>
      )}
    </div>
  );
}

export function KeluarCard({ item, onStatus, onCheck, onEdit, onDelete }: Common<NdKeluar>) {
  const [open, setOpen] = useState(false);
  const meta = KELUAR_META[item.status] || KELUAR_META['TTD Kabid'];
  return (
    <div className="card">
      <div className="row" style={{ gap: 6 }}><Sifat v={item.Sifat} /></div>
      <h3>{item.Hal || '(tanpa perihal)'}</h3>
      <div className="meta">{item.Dari ? 'Dari ' + item.Dari : 'Pengirim belum diisi'}{item['Nomor surat'] ? ' · ' + item['Nomor surat'] : ''}</div>
      <div className="meta">{item['Tanggal surat|text'] || 'Tanggal surat belum diisi'}</div>
      <div className="meta">Dikerjakan oleh: {item['Dikerjakan oleh'] ? <b>{item['Dikerjakan oleh']}</b> : <i>belum diisi</i>}</div>

      <div className="row" style={{ gap: 8 }}>
        <div className={'badge ' + meta.tone}><span aria-hidden>{meta.icon}</span> {item.status}</div>
        {item.SPJ && <div className="badge ok"><span aria-hidden>💰</span> SPJ ✓</div>}
        {item.revisi > 0 && <div className="badge act">⚠ Sudah direvisi {item.revisi}×</div>}
      </div>
      <Stepper stages={KELUAR_STAGES} stage={meta.stage} tone={meta.tone} label={item.status} />

      {item.Keterangan && <div className="ndbox"><div><span>Keterangan</span>{item.Keterangan}</div></div>}

      <div className="field" style={{ margin: '0 0 12px' }}>
        <label htmlFor={'ks' + item.rowId}>Ubah status</label>
        <select id={'ks' + item.rowId} value={item.status} onChange={(e) => onStatus(item, e.target.value)}>
          <Opts list={KELUAR_STATUS} current={item.status} />
        </select>
      </div>
      <label className="spj">
        <input type="checkbox" checked={item.SPJ} onChange={(e) => onCheck(item, 'SPJ', e.target.checked)} />
        <span>SPJ (opsional, bisa dicentang kapan saja)</span>
      </label>

      <div className="row">
        {item.File && <a className="btn ghost" href={item.File} target="_blank" rel="noreferrer">Buka file</a>}
        <button className="ghost" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Tutup' : 'Lainnya'}</button>
      </div>
      {open && (
        <div className="more">
          <button className="ghost" onClick={() => onEdit(item)}>Edit data surat</button>
          <button className="danger" onClick={() => onDelete(item)}>Hapus dari spreadsheet</button>
        </div>
      )}
    </div>
  );
}
