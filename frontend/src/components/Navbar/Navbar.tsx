function Header()
{
return (
  <header className="w-full fixed top-0 left-0 z-50 bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          {/* logo */}
          <div
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-indigo-600/25 group-hover:scale-105 transition-transform">
              ST
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-slate-900 block leading-none">
                SyncTalk
              </span>
              <span className="text-[10px] font-extrabold text-indigo-600 tracking-wider uppercase mt-1 block">
                PEER EXCHANGE
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-xs font-semibold text-slate-600">
            <a href="#" className="hover:text-indigo-600 transition">Explore</a>
            <a href="#" className="hover:text-indigo-600 transition">Audio Check</a>
            <a href="#" className="hover:text-indigo-600 transition">Leaderboard</a>
            <a href="#" className="hover:text-indigo-600 transition">FAQ</a>
          </nav>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 px-3.5 py-1.5 bg-slate-50 border border-slate-200/80 rounded-full text-xs font-semibold text-slate-700 shadow-inner">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="tracking-tight">1,420 Active Peers</span>
            </div>
            <button
              type="button"
              className="bg-indigo-600 px-4 py-2.5 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all transform active:scale-95 hover:bg-indigo-600"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>
    );
}
export default Header;