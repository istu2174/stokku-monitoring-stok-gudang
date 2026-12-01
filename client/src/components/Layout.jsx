import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Ikon, { Logo } from './Ikon.jsx';

/**
 * Menu sidebar. `izin` = satu kunci izin, `izinSalahSatu` = cukup salah satu.
 * Menu otomatis disembunyikan kalau role tidak punya izinnya.
 */
const MENU = [
  {
    judul: 'Utama',
    items: [{ to: '/', label: 'Dashboard', ikon: 'dashboard', izin: 'lihatDashboard', ujung: true }],
  },
  {
    judul: 'Inventori',
    items: [
      { to: '/barang', label: 'Barang', ikon: 'barang', izin: 'lihatMaster' },
      { to: '/kategori', label: 'Kategori', ikon: 'kategori', izin: 'lihatMaster' },
      { to: '/supplier', label: 'Supplier', ikon: 'supplier', izin: 'lihatMaster' },
    ],
  },
  {
    judul: 'Transaksi',
    items: [
      { to: '/masuk', label: 'Barang Masuk', ikon: 'masuk', izin: 'catatMasuk' },
      { to: '/keluar', label: 'Barang Keluar', ikon: 'keluar', izin: 'ajukanKeluar' },
      { to: '/opname', label: 'Stock Opname', ikon: 'opname', izin: 'opnameInput' },
      {
        to: '/persetujuan',
        label: 'Persetujuan',
        ikon: 'persetujuan',
        izinSalahSatu: ['approveKeluar', 'opnameApprove'],
      },
      { to: '/riwayat', label: 'Riwayat', ikon: 'riwayat' },
    ],
  },
  {
    judul: 'Lainnya',
    items: [
      { to: '/laporan', label: 'Laporan', ikon: 'laporan', izin: 'lihatLaporan' },
      { to: '/audit', label: 'Audit Log', ikon: 'audit', izin: 'lihatAudit' },
      { to: '/users', label: 'User & Role', ikon: 'users', izin: 'kelolaUser' },
      { to: '/profil', label: 'Profil', ikon: 'profil' },
    ],
  },
];

/** Inisial nama untuk avatar: "Budi Santoso" → "BS" */
function inisial(nama = '') {
  return nama
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0].toUpperCase())
    .join('');
}

export default function Layout() {
  const { user, logout, boleh, bolehSalahSatu } = useAuth();
  const [drawer, setDrawer] = useState(false);
  const lokasi = useLocation();
  const navigate = useNavigate();

  // Tutup drawer tiap pindah halaman
  useEffect(() => {
    setDrawer(false);
  }, [lokasi.pathname]);

  const punyaAkses = (item) =>
    (item.izin && boleh(item.izin)) ||
    (item.izinSalahSatu && bolehSalahSatu(...item.izinSalahSatu)) ||
    (!item.izin && !item.izinSalahSatu);

  const menu = MENU.map((grup) => ({ ...grup, items: grup.items.filter(punyaAkses) })).filter(
    (grup) => grup.items.length > 0,
  );

  const semuaMenu = menu.flatMap((g) => g.items);
  // Bottom nav mobile: maksimal 4 menu utama + profil
  const navBawah = [
    semuaMenu.find((m) => m.to === '/'),
    semuaMenu.find((m) => m.to === '/barang'),
    semuaMenu.find((m) => m.to === '/riwayat'),
    semuaMenu.find((m) => m.to === '/laporan') || semuaMenu.find((m) => m.to === '/persetujuan'),
    { to: '/profil', label: 'Profil', ikon: 'profil' },
  ].filter(Boolean);

  async function keluar() {
    await logout();
    navigate('/login', { replace: true });
  }

  const kelasMenu = ({ isActive }) =>
    `group flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13.5px] transition ${
      isActive
        ? 'bg-white font-medium text-ink ring-1 ring-garis'
        : 'text-slate-600 hover:bg-slate-200/50 hover:text-ink'
    }`;

  const daftarMenu = (
    <nav className="flex flex-col gap-5">
      {menu.map((grup) => (
        <div key={grup.judul}>
          <p className="mb-1 px-2.5 text-[11px] font-medium text-slate-400">{grup.judul}</p>
          <div className="flex flex-col gap-px">
            {grup.items.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.ujung} className={kelasMenu}>
                {({ isActive }) => (
                  <>
                    <Ikon
                      nama={item.ikon}
                      className={`h-4 w-4 ${isActive ? 'text-laut' : 'text-slate-400 group-hover:text-slate-600'}`}
                    />
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );

  const blokUser = (
    <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
        {inisial(user?.nama)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-ink">{user?.nama}</p>
        <p className="truncate text-[11px] text-inkl">{user?.labelRole}</p>
      </div>
      <button
        type="button"
        onClick={keluar}
        className="grid h-8 w-8 place-items-center rounded-lg text-inkl transition hover:bg-slate-200/60 hover:text-ink"
        aria-label="Keluar"
        title="Keluar"
      >
        <Ikon nama="logout" />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-krem">
      {/* Sidebar desktop: menyatu dengan latar, konten di panel putih */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col lg:flex">
        <div className="flex items-center gap-2.5 px-5 pb-5 pt-5">
          <Logo />
          <div>
            <p className="text-[15px] font-semibold leading-tight text-ink">StokKu</p>
            <p className="text-[11px] text-inkl">Monitoring stok gudang</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-3 pb-4">{daftarMenu}</div>
        <div className="border-t border-garis px-3 py-3">{blokUser}</div>
      </aside>

      {/* Drawer mobile */}
      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setDrawer(false)}
          />
          <div className="relative flex h-full w-72 max-w-[85%] flex-col bg-krem shadow-naik animate-muncul">
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center gap-2.5">
                <Logo />
                <p className="font-semibold">StokKu</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawer(false)}
                className="grid h-9 w-9 place-items-center rounded-lg text-inkl hover:bg-slate-200/60"
                aria-label="Tutup"
              >
                <Ikon nama="tutup" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-4">{daftarMenu}</div>
            <div className="border-t border-garis px-3 py-3">{blokUser}</div>
          </div>
        </div>
      )}

      <div className="lg:py-2 lg:pl-60 lg:pr-2">
        {/* Top bar mobile */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-garis bg-krem/90 px-4 py-2.5 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="grid h-10 w-10 place-items-center rounded-lg text-ink hover:bg-slate-200/60"
            aria-label="Buka menu"
          >
            <Ikon nama="menu" className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <Logo ukuran="h-7 w-7" />
            <span className="font-semibold">StokKu</span>
          </div>
          <span className="rounded-md bg-white px-2 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-garis">
            {user?.labelRole}
          </span>
        </header>

        <div className="min-h-[calc(100vh-1rem)] lg:rounded-2xl lg:bg-[#FBFBFA] lg:ring-1 lg:ring-garis">
          <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Bottom nav mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-garis bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {navBawah.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.ujung}
            className={({ isActive }) =>
              `flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${
                isActive ? 'text-ink' : 'text-slate-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Ikon nama={item.ikon} className={`h-5 w-5 ${isActive ? 'text-laut' : ''}`} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
