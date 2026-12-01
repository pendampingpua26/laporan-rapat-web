'use client';
import { useMemo, useState } from 'react';
import { KELUAR_FILTERS, MASUK_FILTERS, type NdData, type NdKeluar, type NdKind, type NdMasuk, keluarDone, masukDone } from '@/lib/nd';
import { monthLabel } from '@/lib/format';
import { KeluarCard, MasukCard } from './NdCard';
import Icon from './Icon';

type Props = {
  data: NdData | null;
  loading: boolean;
  error: string;
  onReload: () => void;
  onStatus: (kind: NdKind, item: any, to: string) => void;
  onCheck: (kind: NdKind, item: any, field: string, on: boolean) => void;
  onEdit: (kind: NdKind, item: any) => void;
  onDelete: (kind: NdKind, item: any) => void;
};

export default function NotaDinas({ data, loading, error, onReload, onStatus, onCheck, onEdit, onDelete }: Props) {
  const [tab, setTab] = useState<NdKind>('masuk');
  const [filter, setFilter] = useState('all');
  const [month, setMonth] = useState('all');
  const [q, setQ] = useState('');

  const masuk = data?.masuk || [];
  const keluar = data?.keluar || [];
  const dateOf = (i: any) => (i['Tanggal surat'] || (tab === 'masuk' ? i['Tanggal Masuk'] : '') || '') as string;
  const list: any[] = tab === 'masuk' ? masuk : keluar;
  const filters = tab === 'masuk' ? MASUK_FILTERS : KELUAR_FILTERS;

  const months = useMemo(() => {
    const s = new Set<string>();
    list.forEach((i) => dateOf(i) && s.add(dateOf(i).slice(0, 7)));
    return Array.from(s).sort().reverse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, tab]);

  const inMonth = useMemo(
    () => list.filter((i) => (month === 'all' ? true : month === 'none' ? !dateOf(i) : dateOf(i).startsWith(month))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [list, month, tab]
  );
  const counts = useMemo(() => {
    const o: Record<string, number> = {};
    filters.forEach((f) => (o[f.id] = inMonth.filter((i) => (f.test as any)(i)).length));
    return o;
  }, [inMonth, filters]);

  const shown = useMemo(() => {
    const f = filters.find((x) => x.id === filter) || filters[0];
    const needle = q.trim().toLowerCase();
    return inMonth
      .filter((i) => (f.test as any)(i))
      .filter((i) => !needle || Object.values(i).join(' ').toLowerCase().includes(needle))
      .sort((a, b) => dateOf(b).localeCompare(dateOf(a)) || b.rowId - a.rowId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inMonth, filter, q, tab, filters]);

  const aMasuk = masuk.filter((i) => !masukDone(i)).length;
  const aKeluar = keluar.filter((i) => !keluarDone(i)).length;
  const pick = (k: NdKind) => { setTab(k); setFilter('all'); setMonth('all'); };

  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="eyebrow">✦ Persuratan</div>
          <h1>Nota Dinas Kesra</h1>
        </div>
        <button className="ghost" onClick={onReload} disabled={loading} aria-label="Muat ulang">
          <Icon name="refresh" /> {loading ? 'Memuat…' : 'Muat ulang'}
        </button>
      </div>

      {error && <div className="banner">{error}</div>}

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'masuk'} className={'tab' + (tab === 'masuk' ? ' on' : '')} onClick={() => pick('masuk')}>
          Surat Masuk {aMasuk > 0 && <span className="cnt">{aMasuk}</span>}
        </button>
        <button role="tab" aria-selected={tab === 'keluar'} className={'tab' + (tab === 'keluar' ? ' on' : '')} onClick={() => pick('keluar')}>
          Surat Keluar {aKeluar > 0 && <span className="cnt">{aKeluar}</span>}
        </button>
      </div>

      <div className="filters">
        <div className="field">
          <label htmlFor="ndbulan">Bulan</label>
          <select id="ndbulan" value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="all">Semua bulan</option>
            {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
            {list.some((i) => !dateOf(i)) && <option value="none">Tanpa tanggal</option>}
          </select>
        </div>
        <div className="field">
          <label htmlFor="ndq">Cari surat</label>
          <input id="ndq" type="search" placeholder="Perihal, nomor, pengirim, atau PIC" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="chips" role="group" aria-label="Filter">
        {filters.map((f) => (
          <button key={f.id} className={'chip' + (filter === f.id ? ' on' : '')} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}>
            {f.label} ({counts[f.id] ?? 0})
          </button>
        ))}
      </div>

      {loading && !data && <div className="center">Memuat data surat…</div>}
      {!loading && data && shown.length === 0 && <div className="center">Tidak ada surat di daftar ini.</div>}

      <div className="cards">
        {tab === 'masuk'
          ? (shown as NdMasuk[]).map((it) => (
              <MasukCard key={it.rowId} item={it} onStatus={(i, to) => onStatus('masuk', i, to)} onCheck={(i, f, on) => onCheck('masuk', i, f, on)} onEdit={(i) => onEdit('masuk', i)} onDelete={(i) => onDelete('masuk', i)} />
            ))
          : (shown as NdKeluar[]).map((it) => (
              <KeluarCard key={it.rowId} item={it} onStatus={(i, to) => onStatus('keluar', i, to)} onCheck={(i, f, on) => onCheck('keluar', i, f, on)} onEdit={(i) => onEdit('keluar', i)} onDelete={(i) => onDelete('keluar', i)} />
            ))}
      </div>
    </div>
  );
}
