import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../../components/ThemeToggle";


function Navbar() {
    const navigate = useNavigate();
    
  return (
    <header className="w-full fixed top-0 left-0 z-50 bg-white shadow-md dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
        {/* logo */}
        <Link
          to="/"
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-indigo-600/25 group-hover:scale-105 transition-transform">
            ST
          </div>
          <div>
            <span className="text-2xl font-bold tracking-tight text-slate-900 block leading-none dark:text-white">
              SyncTalk
            </span>
            <span className="text-[10px] font-extrabold text-indigo-600 tracking-wider uppercase mt-1 block">
              PEER EXCHANGE
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            className="bg-indigo-600 px-4 py-2.5 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all transform active:scale-95 hover:bg-indigo-700"
            onClick={() => navigate("/Faq")}
          >
            Help
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;