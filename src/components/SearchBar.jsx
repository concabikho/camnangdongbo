import React, { useState, useEffect, useRef } from 'react';

// Dữ liệu mock phục vụ tra cứu nhanh tức thì (Instant Search)
const MOCK_SEARCH_DATA = [
  { id: 'w_m416', title: 'M416', category: 'weapons', categoryLabel: '🔫 Vũ khí', href: '/weapons/m416', tags: 'ar, sung say, 5.56' },
  { id: 'w_akm', title: 'AKM', category: 'weapons', categoryLabel: '🔫 Vũ khí', href: '/weapons/akm', tags: 'ar, giat, 7.62, can chien' },
  { id: 'w_awm', title: 'AWM', category: 'weapons', categoryLabel: '🔫 Vũ khí', href: '/weapons/awm', tags: 'sniper, hom thinh, thom, mot phat chet luon' },
  { id: 'map_erangel', title: 'Erangel', category: 'maps', categoryLabel: '🗺️ Bản đồ', href: '/maps/erangel', tags: 'dao, xanh, rung' },
  { id: 'map_miramar', title: 'Miramar', category: 'maps', categoryLabel: '🗺️ Bản đồ', href: '/maps/miramar', tags: 'sa mac, cat, rong' },
  { id: 'sens_gyro_4f', title: 'Mã Độ nhạy 4 Ngón Gyro Pro', category: 'settings', categoryLabel: '⚙️ Độ nhạy', href: '/settings/gyro-4-finger', tags: 'sens, layout, code, 4 ngon, gyroscope' },
  { id: 'sens_no_gyro_3f', title: 'Mẫu Cài đặt 3 Ngón Không Gyro', category: 'settings', categoryLabel: '⚙️ Cài đặt', href: '/settings/3-finger-no-gyro', tags: 'sens, layout, code, 3 ngon, no gyro' },
  { id: 'gloss_gat_gio', title: 'Gạt giò (Bắn gạt mạng)', category: 'glossary', categoryLabel: '📖 Từ điển', href: '/glossary#gat-gio', tags: 'slang, thuat ngu, knocked, knock out' },
  { id: 'gloss_camp', title: 'Camp (Nằm chờ, phục kích)', category: 'glossary', categoryLabel: '📖 Từ điển', href: '/glossary#camp', tags: 'slang, thuat ngu, tron, nup, ke goc' }
];

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef(null);

  // Xử lý đóng dropdown khi người dùng click ra ngoài khu vực tìm kiếm
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Xử lý tìm kiếm khi query thay đổi
  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }

    const searchKeyword = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const filtered = MOCK_SEARCH_DATA.filter(item => {
      const matchTitle = item.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(searchKeyword);
      const matchTags = item.tags.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(searchKeyword);
      return matchTitle || matchTags;
    });

    setResults(filtered.slice(0, 5)); // Chỉ lấy tối đa 5 kết quả tốt nhất để hiển thị nhanh trên Mobile
  }, [query]);

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div className="w-full max-w-lg mx-auto px-4" ref={searchRef}>
      <div className="relative">
        
        {/* Khung nhập liệu tìm kiếm (Glassmorphism + Dark Mode) */}
        <div className="relative flex items-center bg-slate-900/80 backdrop-blur-md border border-slate-700/80 rounded-2xl p-0.5 focus-within:ring-2 focus-within:ring-orange-500/50 focus-within:border-orange-500 transition-all duration-300 shadow-lg">
          {/* Icon kính lúp */}
          <div className="pl-4 pr-2 text-slate-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Input Tìm kiếm chính */}
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Tìm nhanh súng, map, độ nhạy, thuật ngữ..."
            className="w-full py-3.5 bg-transparent border-0 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-0 text-sm md:text-base leading-tight"
          />

          {/* Nút Clear nhanh (Chỉ hiển thị khi có chữ) */}
          {query && (
            <button
              onClick={handleClear}
              className="p-2 mr-2 text-slate-400 hover:text-slate-200 transition-colors rounded-full hover:bg-slate-800"
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Dropdown gợi ý kết quả tức thì (Instant Suggestions Dropdown) */}
        {isOpen && (query || results.length > 0) && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl z-50 animate-fadeIn divide-y divide-slate-800/80">
            {results.length > 0 ? (
              results.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  className="flex items-center justify-between p-4 hover:bg-slate-800/80 active:bg-slate-800 transition-colors group cursor-pointer"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex flex-col">
                    {/* Tên tiêu đề kết quả tìm kiếm */}
                    <span className="font-semibold text-slate-100 group-hover:text-orange-400 transition-colors text-sm md:text-base">
                      {item.title}
                    </span>
                    {/* Thẻ mô tả nhãn tag bổ sung nếu khớp từ lóng */}
                    <span className="text-[10px] md:text-xs text-slate-500 mt-0.5">
                      Từ khóa liên quan: {item.tags.split(', ').slice(0, 3).join(', ')}
                    </span>
                  </div>
                  {/* Badge định danh phân loại */}
                  <span className="text-xs px-2.5 py-1 bg-slate-850 border border-slate-700/50 rounded-lg text-slate-300 font-medium">
                    {item.categoryLabel}
                  </span>
                </a>
              ))
            ) : (
              // Trạng thái không tìm thấy kết quả phù hợp
              <div className="p-6 text-center text-slate-500">
                <svg className="w-10 h-10 mx-auto text-slate-700 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-xs md:text-sm font-medium">Không tìm thấy kết quả phù hợp</p>
                <p className="text-[11px] mt-0.5 text-slate-650">Thử gõ "M416", "Erangel", hoặc "Gạt giò" xem sao, Đồng Bo!</p>
              </div>
            )}

            {/* Chân Dropdown hiển thị hướng dẫn gõ nhanh */}
            <div className="px-4 py-2.5 bg-slate-950/40 text-center text-[10px] text-slate-500">
              Nhập từ khóa có dấu hoặc không dấu đều được hỗ trợ.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
