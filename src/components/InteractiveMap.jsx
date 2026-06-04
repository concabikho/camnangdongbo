import React, { useState } from 'react';

// Dữ liệu mẫu Bản đồ Erangel để hiển thị Marker động
const ERANGEL_ZONES = [
  {
    id: "zone_pochinki",
    name: "Pochinki",
    type: "hot-drop",
    loot_level: "Tier 1 (Cực kỳ nhiều đồ)",
    danger_index: 5,
    top: 52.0,  // Tọa độ % từ trên xuống
    left: 45.0, // Tọa độ % từ trái sang
    description: "Khu vực trung tâm bản đồ, mật độ nhà dày đặc. Nơi diễn ra những pha đấu súng cận chiến khốc liệt nhất.",
    best_loot: "M416, Kar98k, Giáp 3 ngẫu nhiên"
  },
  {
    id: "zone_military",
    name": "Sosnovka Military Base",
    type": "hot-drop",
    loot_level": "Tier 1 (Đồ quân sự cao cấp)",
    danger_index: 5,
    top: 78.0,
    left: 51.2,
    description: "Căn cứ quân sự biệt lập ở phía Nam. Nhiều súng lớn, giáp/mũ 3, nhưng cực kỳ nguy hiểm khi bo thu vào đất liền và bị chặn cầu.",
    best_loot: "AWM (hòm thính), M24, Giáp 3"
  },
  {
    id: "zone_school",
    name": "School",
    type": "hot-drop",
    loot_level": "Tier 2 (Nhiều đồ)",
    danger_index: 4,
    top: 46.5,
    left: 51.5,
    description: "Ngôi trường học nổi tiếng sát Pochinki. Giao tranh tốc độ cao ngay khi vừa nhảy dù chạm đất.",
    best_loot: "M16A4, AKM, Mũ 2"
  },
  {
    id: "zone_georgopol",
    name": "Georgopol (Khu Cảng)",
    type": "hot-drop",
    loot_level": "Tier 1 (Rất nhiều đồ)",
    danger_index: 5,
    top: 32.0,
    left: 22.0,
    description: "Khu vực bến cảng với hàng trăm container xếp chồng. Yêu cầu kỹ năng di chuyển nhảy container cực tốt để chiếm lợi thế cao độ.",
    best_loot: "AUG, M416, Kar98k"
  },
  {
    id: "zone_rozhok",
    name": "Rozhok",
    type": "medium-loot",
    loot_level": "Tier 2 (Đồ trung bình)",
    danger_index: 3,
    top: 38.0,
    left: 46.5,
    description: "Thị trấn sườn đồi, giao tranh ở mức trung bình. Thích hợp cho Đồng Bo muốn khởi đầu an toàn hơn nhưng vẫn đủ trang bị cơ bản.",
    best_loot: "SCAR-L, UZI, Giáp 2"
  },
  {
    id: "zone_gatka",
    name": "Gatka (Nông Trại)",
    type": "safe-farm",
    loot_level": "Tier 3 (Đồ nghèo)",
    danger_index: 1,
    top: 56.0,
    left: 28.0,
    description: "Khu vực nông trại bằng phẳng, thưa thớt nhà cửa. Rất an toàn nhưng lượng trang bị chỉ đủ cho solo hoặc duo cày cuốc.",
    best_loot: "Shotgun S1897, Pistol, Băng đạn"
  }
];

export default function InteractiveMap() {
  const [selectedZone, setSelectedZone] = useState(null);
  const [filterType, setFilterType] = useState('all');

  const filteredZones = ERANGEL_ZONES.filter(zone => {
    if (filterType === 'all') return true;
    return zone.type === filterType;
  });

  return (
    <div className="w-full max-w-4xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-2xl text-slate-100">
      {/* Tiêu đề & Mô tả */}
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-orange-500 to-yellow-400 bg-clip-text text-transparent">
          🗺️ Cẩm nang Bản đồ Erangel Tương tác
        </h2>
        <p className="text-slate-400 text-xs md:text-sm mt-1">
          Hỗ trợ Đồng Bo xác định khu vực nhảy dù lý tưởng. Click vào từng điểm đánh dấu để xem chi tiết thông tin và mẹo sinh tồn.
        </p>
      </div>

      {/* Bộ lọc vị trí */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 rounded-full text-xs md:text-sm font-medium transition-all ${
            filterType === 'all'
              ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          Tất cả vị trí
        </button>
        <button
          onClick={() => setFilterType('hot-drop')}
          className={`px-3 py-1.5 rounded-full text-xs md:text-sm font-medium transition-all ${
            filterType === 'hot-drop'
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          🔥 Giao tranh mạnh (Hot-drop)
        </button>
        <button
          onClick={() => setFilterType('medium-loot')}
          className={`px-3 py-1.5 rounded-full text-xs md:text-sm font-medium transition-all ${
            filterType === 'medium-loot'
              ? 'bg-yellow-500 text-slate-900 shadow-lg shadow-yellow-500/30'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          📦 Đồ trung bình (Medium-loot)
        </button>
        <button
          onClick={() => setFilterType('safe-farm')}
          className={`px-3 py-1.5 rounded-full text-xs md:text-sm font-medium transition-all ${
            filterType === 'safe-farm'
              ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          🛡️ An toàn / Nhảy dù dạo
        </button>
      </div>

      {/* Khu vực Bản đồ và Chi tiết */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Khung bản đồ (Responsive 1:1 Aspect Ratio) */}
        <div className="lg:col-span-7 relative w-full aspect-square bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner group">
          {/* Ảnh nền Bản đồ vệ tinh Erangel */}
          <img
            src="https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=800&auto=format&fit=crop" // Ảnh nền tượng trưng chất lượng cao, thực tế sẽ là erangel_satellite.webp
            alt="Erangel Map"
            className="w-full h-full object-cover opacity-80 select-none pointer-events-none"
          />

          {/* Grid tọa độ giả định chìm (tăng tính game thủ) */}
          <div className="absolute inset-0 grid grid-cols-8 grid-rows-8 pointer-events-none opacity-10">
            {Array.from({ length: 64 }).map((_, i) => (
              <div key={i} className="border border-slate-500 text-[8px] p-0.5 text-slate-400 select-none">
                {String.fromCharCode(65 + (i % 8))}{(Math.floor(i / 8) + 1)}
              </div>
            ))}
          </div>

          {/* Render các Marker bằng phần trăm tương đối (%) */}
          {filteredZones.map((zone) => {
            const isSelected = selectedZone?.id === zone.id;
            
            // Xác định màu sắc marker
            let markerBg = 'bg-green-500 shadow-green-500/50';
            if (zone.type === 'hot-drop') markerBg = 'bg-red-500 shadow-red-500/50 animate-pulse';
            if (zone.type === 'medium-loot') markerBg = 'bg-yellow-400 text-slate-900 shadow-yellow-400/50';

            return (
              <button
                key={zone.id}
                onClick={() => setSelectedZone(zone)}
                style={{
                  top: `${zone.top}%`,
                  left: `${zone.left}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                className={`absolute w-4 h-4 rounded-full flex items-center justify-center border border-white cursor-pointer transition-all duration-300 hover:scale-150 z-20 shadow-md ${markerBg} ${
                  isSelected ? 'scale-150 ring-4 ring-orange-500 ring-offset-2 ring-offset-slate-950 z-30' : ''
                }`}
                title={zone.name}
              >
                <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
              </button>
            );
          })}
        </div>

        {/* Khung hiển thị chi tiết Vị trí được chọn */}
        <div className="lg:col-span-5 bg-slate-800/40 border border-slate-800/80 rounded-xl p-5 self-stretch flex flex-col justify-between min-h-[350px] md:min-h-[400px]">
          {selectedZone ? (
            <div className="flex flex-col h-full justify-between">
              <div>
                {/* Tên khu vực và Chỉ số nguy hiểm */}
                <div className="flex justify-between items-start mb-3 gap-2">
                  <h3 className="text-lg md:text-xl font-bold text-orange-400">
                    {selectedZone.name}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded text-xs font-semibold uppercase ${
                    selectedZone.type === 'hot-drop' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    selectedZone.type === 'medium-loot' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                    'bg-green-500/20 text-green-400 border border-green-500/30'
                  }`}>
                    {selectedZone.type === 'hot-drop' ? 'Giao tranh lớn' :
                     selectedZone.type === 'medium-loot' ? 'Giao tranh vừa' : 'An toàn'}
                  </span>
                </div>

                {/* Loot Level & Danger Stars */}
                <div className="space-y-2 mb-4 text-xs md:text-sm">
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Mật độ tài nguyên:</span>
                    <span className="font-medium text-slate-200">{selectedZone.loot_level}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Vũ khí tốt nhất dễ tìm:</span>
                    <span className="font-medium text-slate-200 text-right">{selectedZone.best_loot}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1 items-center">
                    <span className="text-slate-400">Mức độ nguy hiểm:</span>
                    <span className="flex text-red-500 font-bold">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className={i < selectedZone.danger_index ? 'text-red-500' : 'text-slate-600'}>
                          💀
                        </span>
                      ))}
                    </span>
                  </div>
                </div>

                {/* Mô tả chiến thuật */}
                <div className="bg-slate-900/60 rounded-lg p-3 border border-slate-800/50">
                  <span className="block text-xs font-bold text-orange-500 uppercase tracking-wider mb-1">
                    💡 Mẹo sinh tồn của Đồng Bo:
                  </span>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                    {selectedZone.description}
                  </p>
                </div>
              </div>

              {/* Nút hỗ trợ hành động phụ */}
              <button 
                onClick={() => alert(`Hướng dẫn di chuyển chạy bo từ ${selectedZone.name} đang được cập nhật ở Giai đoạn 2.`)}
                className="w-full mt-6 py-2 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white font-bold rounded-lg text-xs md:text-sm shadow-md transition-all uppercase tracking-wider"
              >
                Xem chiến thuật chạy bo vùng này
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
              <svg className="w-16 h-16 text-slate-600 mb-4 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="font-medium text-slate-300">Chưa chọn vị trí nào</p>
              <p className="text-xs mt-1 text-slate-500 max-w-[250px]">
                Đồng Bo hãy click vào các điểm chấm màu trên bản đồ vệ tinh để xem phân tích chiến thuật chi tiết.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
