import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { angka, rupiah, rupiahRingkas, tanggal, TIPE_TRANSAKSI } from '../lib/format.js';
import { BadgeStok, BadgeTransaksi, EmptyState, JudulHalaman, KerangkaBaris } from '../components/Ui.jsx';
import Ikon from '../components/Ikon.jsx';

// Palet kategori: kalem dan bisa dibedakan, tanpa warna neon
const WARNA_PIE = ['#1A1A1D', '#2F55D4', '#8AA2EC', '#B45309', '#15803D', '#A8A29E', '#7C3AED', '#0E7490', '#D6D3D1', '#BE185D'];

/** Satu sel di strip statistik. Titik warna kecil muncul kalau angkanya perlu perhatian. */
function Statistik({ label, nilai, ikon, perhatian, catatan, ke }) {
  const isi = (
    <div className="group flex h-full flex-col bg-white px-4 py-4 transition hover:bg-slate-50 sm:px-5">
      <div className="flex items-center gap-1.5 text-[13px] text-inkl">
        <Ikon nama={ikon} className="h-3.5 w-3.5 text-slate-400" />
        <span className="truncate">{label}</span>
        {ke && (
          <Ikon nama="panah" className="ml-auto h-3.5 w-3.5 text-slate-300 transition group-hover:text-ink" />
        )}
      </div>
      <p
        className={`mt-3 flex items-center gap-2 whitespace-nowrap font-medium leading-none text-ink ${
          String(nilai).length > 6 ? 'text-[22px] tabular-nums tracking-tight' : 'angka text-[26px]'
        }`}
      >
        {perhatian && <span className={`h-2 w-2 rounded-full ${perhatian}`} aria-hidden />}
        {nilai}
      </p>
      <p className="mt-2 min-h-[16px] truncate text-xs text-inkl">{catatan}</p>
    </div>
  );
  return ke ? (
    <Link to={ke} className="block h-full">
      {isi}
    </Link>
  ) : (
    isi
  );
}

/** Header panel: judul + link kecil di kanan. */
function KepalaPanel({ judul, ke, teksLink }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
      <h2 className="text-sm font-semibold">{judul}</h2>
      {ke && (
        <Link to={ke} className="text-xs font-medium text-inkl transition hover:text-ink">
          {teksLink} →
        </Link>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user, boleh } = useAuth();
  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');

  useEffect(() => {
    let aktif = true;
    api
      .get('/dashboard')
      .then((d) => aktif && setData(d))
      .catch((e) => aktif && setGalat(e.message))
      .finally(() => aktif && setMemuat(false));
    return () => {
      aktif = false;
    };
  }, []);

  if (memuat) {
    return (
      <div className="kartu">
        <KerangkaBaris jumlah={6} />
      </div>
    );
  }
  if (galat) {
    return <div className="kartu p-6 text-sm text-habis">{galat}</div>;
  }

  const { ringkas, menipis, akanExpired, aktivitas, distribusiKategori, tren } = data;
  const jam = new Date().getHours();
  const sapaan = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 19 ? 'Selamat sore' : 'Selamat malam';

  return (
    <div className="space-y-5">
      <JudulHalaman
        judul={`${sapaan}, ${user?.nama?.split(' ')[0] || 'kawan'}`}
        keterangan={
          boleh('lihatLaporan')
            ? 'Ringkasan kondisi gudang hari ini.'
            : 'Ringkasan ringkas untuk tim lapangan.'
        }
      />

      {/* Strip statistik: satu panel, sel dipisah garis 1px (gap-px di atas latar garis) */}
      <div className="kartu grid grid-cols-2 gap-px overflow-hidden bg-slate-100 sm:grid-cols-3 xl:grid-cols-6">
        <Statistik label="Total barang" nilai={ringkas.totalBarang} ikon="barang" catatan="Item aktif" ke="/barang" />
        <Statistik
          label="Stok menipis"
          nilai={ringkas.stokMenipis}
          ikon="peringatan"
          perhatian={ringkas.stokMenipis > 0 ? 'bg-menipis' : ''}
          catatan="Di bawah stok minimum"
          ke="/barang?status=MENIPIS"
        />
        <Statistik
          label="Stok habis"
          nilai={ringkas.stokHabis}
          ikon="habis"
          perhatian={ringkas.stokHabis > 0 ? 'bg-habis' : ''}
          catatan="Perlu dipesan ulang"
          ke="/barang?status=HABIS"
        />
        <Statistik
          label="Expired ≤ 30 hari"
          nilai={ringkas.akanExpired}
          ikon="expired"
          perhatian={ringkas.akanExpired > 0 ? 'bg-menipis' : ''}
          catatan={`${ringkas.sudahExpired} sudah lewat`}
        />
        <Statistik
          label="Menunggu approval"
          nilai={ringkas.menungguApproval}
          ikon="persetujuan"
          catatan="Keluar & opname"
          ke="/persetujuan"
        />
        {ringkas.nilaiPersediaan !== undefined && (
          <Statistik
            label="Nilai persediaan"
            nilai={rupiahRingkas(ringkas.nilaiPersediaan)}
            ikon="nilai"
            catatan={rupiah(ringkas.nilaiPersediaan)}
          />
        )}
      </div>

      {/* Grafik */}
      <div className="grid gap-4 xl:grid-cols-5">
        {tren && (
          <div className="kartu flex flex-col p-4 xl:col-span-3">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">Nilai pergerakan 14 hari</h2>
                <p className="mt-0.5 text-xs text-inkl">Nilai barang masuk dan keluar per hari (Rp)</p>
              </div>
              <div className="flex items-center gap-3 text-xs text-inkl">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-ink" />
                  Masuk
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-laut" />
                  Keluar
                </span>
              </div>
            </div>
            <div className="h-56 w-full xl:h-auto xl:min-h-[224px] xl:flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tren} margin={{ top: 4, right: 8, left: -4, bottom: 0 }}>
                  <CartesianGrid stroke="#EEECE8" vertical={false} />
                  <XAxis
                    dataKey="tanggal"
                    tickFormatter={(v) => v.slice(8)}
                    tick={{ fontSize: 11, fill: '#8A8782', fontFamily: 'Geist Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    width={60}
                    domain={[0, (dataMax) => Math.ceil((dataMax * 1.15) / 500000) * 500000]}
                    tickFormatter={(v) =>
                      v >= 1_000_000 ? `${Math.round(v / 100_000) / 10} jt` : v >= 1000 ? `${Math.round(v / 1000)} rb` : v
                    }
                    tick={{ fontSize: 11, fill: '#8A8782', fontFamily: 'Geist Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#F2F1EE' }}
                    labelFormatter={(v) => tanggal(v)}
                    formatter={(nilai, nama) => [rupiah(nilai), nama === 'masuk' ? 'Masuk' : 'Keluar']}
                    contentStyle={{ borderRadius: 10, border: '1px solid #E7E5E0', fontSize: 12 }}
                  />
                  <Bar dataKey="masuk" fill="#1A1A1D" radius={[3, 3, 0, 0]} maxBarSize={14} isAnimationActive={false} />
                  <Bar dataKey="keluar" fill="#2F55D4" radius={[3, 3, 0, 0]} maxBarSize={14} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className={`kartu p-4 ${tren ? 'xl:col-span-2' : 'xl:col-span-5'}`}>
          <h2 className="text-sm font-semibold">Barang per kategori</h2>
          <p className="mt-0.5 text-xs text-inkl">Jumlah item aktif di tiap kategori</p>
          <div className="relative mt-1 h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribusiKategori}
                  dataKey="jumlahBarang"
                  nameKey="kategori"
                  innerRadius={44}
                  outerRadius={70}
                  paddingAngle={1.5}
                  stroke="#fff"
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {distribusiKategori.map((entry, i) => (
                    <Cell key={entry.kategori} fill={WARNA_PIE[i % WARNA_PIE.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v, n) => [`${v} barang`, n]}
                  contentStyle={{ borderRadius: 10, border: '1px solid #E7E5E0', fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="text-center">
                <p className="angka text-xl font-medium leading-none">{ringkas.totalBarang}</p>
                <p className="text-[10px] text-inkl">barang</p>
              </div>
            </div>
          </div>
          <ul className="mt-2 grid grid-cols-1 gap-x-3 gap-y-1">
            {[...distribusiKategori]
              .sort((a, b) => b.jumlahBarang - a.jumlahBarang)
              .map((k) => {
                const index = distribusiKategori.findIndex((d) => d.kategori === k.kategori);
                // Nama panjang dipendekkan supaya tidak terpotong di legenda
                const namaPendek = k.kategori.includes('&')
                  ? k.kategori.split('&')[0].trim()
                  : k.kategori;
                return (
                  <li key={k.kategori} className="flex items-center gap-2 text-xs leading-5">
                    <span
                      className="h-2 w-2 shrink-0 rounded-sm"
                      style={{ backgroundColor: WARNA_PIE[index % WARNA_PIE.length] }}
                    />
                    <span className="truncate text-inkl" title={k.kategori}>
                      {namaPendek}
                    </span>
                    <span className="angka ml-auto text-ink">{k.jumlahBarang}</span>
                  </li>
                );
              })}
          </ul>
        </div>
      </div>

      {/* Daftar peringatan & aktivitas */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="kartu overflow-hidden">
          <KepalaPanel judul="Stok menipis & habis" ke="/barang?status=MENIPIS" teksLink="Lihat semua" />
          {menipis.length === 0 ? (
            <EmptyState ikon="sukses" judul="Semua stok aman" pesan="Belum ada barang yang perlu dipesan ulang." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {menipis.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{b.nama}</p>
                    <p className="text-xs text-inkl">
                      {b.sku} · min {angka(b.stokMin)} {b.satuan}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="angka text-sm text-ink">
                      {angka(b.stok)} {b.satuan}
                    </span>
                    <BadgeStok status={b.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="kartu overflow-hidden">
          <KepalaPanel judul="Expired terdekat" ke="/laporan" teksLink="Laporan" />
          {akanExpired.length === 0 ? (
            <EmptyState ikon="kalender" judul="Tidak ada yang mendesak" pesan="Belum ada batch yang kedaluwarsa dalam 30 hari." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {akanExpired.map((b, i) => (
                <li key={`${b.id}-${b.batchNo}-${i}`} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{b.nama}</p>
                    <p className="text-xs text-inkl">
                      Batch {b.batchNo} · {angka(b.qtyBatch)} {b.satuan}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ${
                      b.sisaHari < 0
                        ? 'bg-habiss text-habis ring-habis/20'
                        : b.sisaHari <= 7
                          ? 'bg-menipiss text-menipis ring-menipis/20'
                          : 'bg-slate-50 text-slate-600 ring-garis'
                    }`}
                  >
                    {b.sisaHari < 0 ? `Lewat ${Math.abs(b.sisaHari)} hari` : `${b.sisaHari} hari lagi`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="kartu overflow-hidden">
        <KepalaPanel judul="Aktivitas terbaru" ke="/riwayat" teksLink="Riwayat lengkap" />
        {aktivitas.length === 0 ? (
          <EmptyState
            ikon="nota"
            judul="Belum ada transaksi"
            pesan="Transaksi barang masuk dan keluar akan muncul di sini."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {aktivitas.map((t) => {
              const meta = TIPE_TRANSAKSI[t.tipe] || TIPE_TRANSAKSI.MASUK;
              return (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${meta.kelas}`}>
                      <Ikon nama={meta.ikon} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {meta.label} · {t.noDokumen || '-'}
                      </p>
                      <p className="truncate text-xs text-inkl">
                        {tanggal(t.tanggal)} · {t.oleh} · {t.ringkasItem || `${t.jumlahItem} barang`}
                      </p>
                    </div>
                  </div>
                  <BadgeTransaksi status={t.status} />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
