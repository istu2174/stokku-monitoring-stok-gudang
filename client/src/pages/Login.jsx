import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Ikon from '../components/Ikon.jsx';

/** Akun demo dari seed — memudahkan uji coba tiap role. */
const AKUN_DEMO = [
  { role: 'Admin Sistem', username: 'admin', password: 'admin123' },
  { role: 'Manajer Gudang', username: 'manajer', password: 'manajer123' },
  { role: 'Kepala Gudang', username: 'kepala', password: 'kepala123' },
  { role: 'Admin Inventori', username: 'inventori', password: 'inventori123' },
  { role: 'Staf Gudang', username: 'staf', password: 'staf123' },
  { role: 'Auditor', username: 'auditor', password: 'auditor123' },
];

export default function Login() {
  const { user, memuat, login } = useAuth();
  const navigate = useNavigate();
  const lokasi = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [galat, setGalat] = useState('');
  const [sedangKirim, setSedangKirim] = useState(false);
  const [bukaDemo, setBukaDemo] = useState(false);

  if (!memuat && user) {
    const tujuan = lokasi.state?.dari || '/';
    return <Navigate to={tujuan} replace />;
  }

  async function kirim(e) {
    e.preventDefault();
    setGalat('');
    setSedangKirim(true);
    try {
      await login(username.trim(), password);
      navigate(lokasi.state?.dari || '/', { replace: true });
    } catch (err) {
      setGalat(err.message || 'Gagal masuk.');
    } finally {
      setSedangKirim(false);
    }
  }

  function pakaiDemo(akun) {
    setUsername(akun.username);
    setPassword(akun.password);
    setGalat('');
  }

  return (
    <div className="flex min-h-screen flex-col bg-krem lg:flex-row">
      {/* Panel brand: gelap, dengan cuplikan produk */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-ink px-6 py-8 text-white lg:m-2 lg:w-[46%] lg:rounded-2xl lg:px-12 lg:py-12">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-ink">
            <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" aria-hidden="true">
              <rect x="3" y="13" width="8" height="8" rx="1.5" fill="currentColor" />
              <rect x="13" y="13" width="8" height="8" rx="1.5" fill="currentColor" opacity="0.55" />
              <rect x="8" y="3" width="8" height="8" rx="1.5" fill="currentColor" opacity="0.85" />
            </svg>
          </span>
          <p className="text-[15px] font-semibold">StokKu</p>
        </div>

        <div className="mt-8 lg:mt-0">
          <h1 className="max-w-md text-[28px] font-semibold leading-[1.15] tracking-tight lg:text-[44px]">
            Stok gudang rapi, keputusan cepat.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60 lg:text-[15px]">
            Catat barang masuk dan keluar, pantau stok menipis dan barang kedaluwarsa, dengan
            persetujuan sesuai jabatan.
          </p>

          {/* Cuplikan: daftar stok seperti di aplikasi */}
          <div className="mt-8 hidden max-w-md overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/10 sm:block">
            {[
              { nama: 'Beras Premium 5 kg', stok: '12 sak', status: 'Menipis', warna: 'bg-amber-400' },
              { nama: 'Minyak Goreng 2 L', stok: '0 pcs', status: 'Habis', warna: 'bg-red-400' },
              { nama: 'Gula Pasir 1 kg', stok: '248 pcs', status: 'Aman', warna: 'bg-emerald-400' },
            ].map((b) => (
              <div
                key={b.nama}
                className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 text-sm last:border-0"
              >
                <span className="truncate text-white/85">{b.nama}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-xs tabular-nums text-white/50">{b.stok}</span>
                  <span className="flex w-[72px] items-center gap-1.5 text-xs text-white/70">
                    <span className={`h-1.5 w-1.5 rounded-full ${b.warna}`} />
                    {b.status}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-8 hidden text-xs text-white/40 lg:block">
          FEFO per batch · Approval keluar & opname · Ekspor Excel & CSV
        </p>
      </div>

      {/* Form login */}
      <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold tracking-tight">Masuk ke akun kamu</h2>
          <p className="mt-1 text-sm text-inkl">Pakai username atau email yang diberikan Admin Sistem.</p>

          <form onSubmit={kirim} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="username">
                Username atau email
              </label>
              <input
                id="username"
                className="input"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="misal: staf"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="input"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            {galat && (
              <p className="rounded-lg bg-habiss px-3 py-2 text-sm font-medium text-habis ring-1 ring-habis/15">{galat}</p>
            )}

            <button type="submit" className="btn-utama w-full py-3" disabled={sedangKirim}>
              {sedangKirim ? 'Memeriksa…' : 'Masuk'}
            </button>
          </form>

          <div className="mt-6 rounded-xl bg-white ring-1 ring-garis">
            <button
              type="button"
              onClick={() => setBukaDemo((v) => !v)}
              aria-expanded={bukaDemo}
              className="flex min-h-[44px] w-full items-center justify-between px-4 py-3 text-sm font-medium text-ink"
            >
              Akun demo (dari seed)
              <Ikon nama="bawah" className={`h-4 w-4 text-inkl transition ${bukaDemo ? 'rotate-180' : ''}`} />
            </button>
            {bukaDemo && (
              <p className="border-t border-slate-100 px-4 py-2.5 text-xs text-inkl">
                Dipakai bareng pengunjung lain. Password akun demo dikunci, dan data balik ke awal
                tiap server restart.
              </p>
            )}
            {bukaDemo && (
              <ul className="divide-y divide-slate-100 border-t border-slate-100">
                {AKUN_DEMO.map((akun) => (
                  <li key={akun.username}>
                    <button
                      type="button"
                      onClick={() => pakaiDemo(akun)}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-slate-50"
                    >
                      <span>
                        <span className="font-medium">{akun.username}</span>
                        <span className="text-inkl"> / {akun.password}</span>
                      </span>
                      <span className="text-xs text-inkl">{akun.role}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
