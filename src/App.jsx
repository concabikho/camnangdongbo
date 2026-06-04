import React from 'react';
import SearchBar from './components/SearchBar';
import InteractiveMap from './components/InteractiveMap';
import weaponsData from './data/weapons.json';

export default function App() {
  return (
    <div className="min-h-screen bg-[#070b13] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#070b13] to-black text-slate-100 flex flex-col justify-between">
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900/80 px-4 py-4 transition-all duration-300">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-orange-600 to-yellow-500 p-2 rounded-xl text-white font-bold text-sm tracking-widest shadow-md shadow-orange-500/20">
              PUBGM
            </div>
            <div>
              <h1 className="font-extrabold text-base md:text-lg tracking-wide bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                WIKI HUB
              </h1>
              <span className="text-[10px] text-slate-500 block -mt-1 font-semibold uppercase tracking-wider">
                Góc Nhìn Đồng Bo
              </span>
            </div>
          </div>
          
          <nav className="hidden md:flex gap-6 text-sm font-semibold text-slate-400">
            <a href="#" className="text-orange-500">Trang chủ</a>
            <a href="#" className="hover:text-slate-200 transition-colors">Vũ khí</a>
            <a href="#" className="hover:text-slate-200 transition-colors">Bản đồ</a>
            <a href="#" className="hover:text-slate-200 transition-colors">Độ nhạy</a>
            <a href="#" className="hover:text-slate-200 transition-colors">Từ điển</a>
          </nav>

          <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs md:text-sm font-bold border border-slate-700 transition-all uppercase tracking-wider">
            Đăng nhập
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl w-full mx-auto px-4 py-8 space-y-12 flex-grow">
        
        {/* Hero Section */}
        <section className="text-center space-y-4 max-w-2xl mx-auto mt-4">
          <span className="px-3 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/25 rounded-full text-xs font-bold uppercase tracking-wider">
            Dành Riêng Cho Người Chơi Mới
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-none bg-gradient-to-r from-white via-slate-100 to-slate-450 bg-clip-text text-transparent">
            Chiến thuật PUBG Mobile <br />
            <span className="bg-gradient-to-r from-orange-500 to-yellow-400 bg-clip-text text-transparent">
              Chưa bao giờ dễ hơn
            </span>
          </h2>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed max-w-md mx-auto">
            Học hỏi cách sấy M416 ghìm tâm Gyroscope, mẹo nhảy dù Pochinki, và hàng loạt thuật ngữ lóng chỉ có tại cộng đồng Việt Nam.
          </p>

          {/* Instant Search Bar */}
          <div className="pt-4">
            <SearchBar />
          </div>
        </section>

        {/* Live Weapon Stats Seed Preview (Quick check) */}
        <section className="bg-slate-900/30 border border-slate-850 rounded-2xl p-4 md:p-6 max-w-4xl mx-auto space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-sm md:text-base text-orange-400">🔫 Vũ khí đã đồng bộ (Seed Preview)</h3>
              <p className="text-[11px] text-slate-500">Mẫu dữ liệu nạp sẵn từ src/data/weapons.json</p>
            </div>
            <span className="text-xs bg-slate-800 px-2.5 py-1 rounded text-slate-400 font-mono">
              Count: {weaponsData.length}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {weaponsData.map(weapon => (
              <div key={weapon.id} className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex gap-4 hover:border-slate-700 transition-colors">
                <div className="w-16 h-16 bg-slate-950/80 rounded-lg flex items-center justify-center border border-slate-800 font-black text-slate-600 text-2xl">
                  {weapon.name[0]}
                </div>
                <div className="flex-grow space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{weapon.name}</span>
                    <span className="text-xs px-2 py-0.5 bg-slate-850 rounded text-slate-400 font-bold">{weapon.category}</span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1">{weapon.description}</p>
                  <div className="text-[10px] text-slate-500 flex gap-3 pt-1">
                    <span>Sát thương: <b className="text-orange-500">{weapon.base_stats.damage}</b></span>
                    <span>Tốc bắn: <b className="text-slate-300">{weapon.base_stats.fire_rate}s</b></span>
                    <span>Đạn: <b className="text-slate-300">{weapon.ammo_type}</b></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Map Section */}
        <section id="map" className="scroll-mt-20">
          <InteractiveMap />
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900/80 bg-slate-950 py-6 px-4 text-center text-xs text-slate-600">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 PUBG Mobile Newbie Wiki Hub. Bản quyền thuộc về cộng đồng Đồng Bo Việt Nam.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-400">Điều khoản</a>
            <a href="#" className="hover:text-slate-400">Liên hệ</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
