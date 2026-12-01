import { Link } from 'react-router-dom';
import Ikon from '../components/Ikon.jsx';

export default function TidakDitemukan() {
  return (
    <div className="grid min-h-screen place-items-center bg-krem px-4">
      <div className="kartu max-w-md p-8 text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-lg bg-slate-100 text-slate-500 ring-1 ring-garis">
          <Ikon nama="kompas" className="h-5 w-5" />
        </span>
        <h1 className="mt-4 text-lg font-semibold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-sm text-inkl">
          Alamat yang kamu buka nggak ada di StokKu. Coba kembali ke dashboard.
        </p>
        <Link to="/" className="btn-utama mt-5">
          Ke Dashboard
        </Link>
      </div>
    </div>
  );
}
