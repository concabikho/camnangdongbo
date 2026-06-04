/**
 * Node.js Script: sync-weapons.js
 * 
 * Mô tả: Script tự động hóa đồng bộ chỉ số vũ khí từ Google Sheets và xuất ra file JSON cục bộ.
 * Không cần setup OAuth phức tạp, chỉ cần đặt chế độ chia sẻ Google Sheet ở dạng "Bất kỳ ai có liên kết đều xem được".
 * 
 * Cách chạy:
 * 1. Chạy `npm install` tại thư mục chứa file package.json.
 * 2. Chạy `node sync-weapons.js` để bắt đầu đồng bộ.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// Cấu hình Google Sheet ID và tên Sheet dữ liệu vũ khí
// URL Google Sheet mẫu: https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKv1a6clma50ryB68KyT3ALNp8560/edit
const SPREADSHEET_ID = process.env.SPREADSHEET_ID || '1BxiMVs0XRA5nFMdKv1a6clma50ryB68KyT3ALNp8560'; 
const SHEET_NAME = process.env.SHEET_NAME || 'WeaponsMeta';

const OUTPUT_PATH = path.join(__dirname, '../src/data/weapons.json');

// Tạo thư mục đầu ra nếu chưa tồn tại
const outputDir = path.dirname(OUTPUT_PATH);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// URL xuất CSV từ Google Sheets API thông qua Google Visualization Query Language
const SHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(SHEET_NAME)}`;

console.log('🔄 Đang kết nối tới Google Sheets...');
console.log(`🔗 URL: https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}`);

// Hàm tải dữ liệu dạng CSV từ HTTPS
function fetchCSV(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      if (res.statusCode !== 200) {
        reject(new Error(`Tải dữ liệu thất bại! HTTP Status Code: ${res.statusCode}`));
        return;
      }
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => { resolve(data); });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

// Trình phân tích cú pháp CSV (CSV Parser) tự viết tối giản nhưng bảo mật
// Xử lý tốt các chuỗi có chứa dấu phẩy bên trong dấu ngoặc kép "..."
function parseCSV(csvText) {
  const lines = [];
  let row = [""];
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const c = csvText[i];
    const next = csvText[i + 1];

    if (c === '"') {
      if (inQuotes && next === '"') { // Bỏ qua escape double quotes ""
        row[row.length - 1] += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',' && !inQuotes) {
      row.push('');
    } else if ((c === '\r' || c === '\n') && !inQuotes) {
      if (c === '\r' && next === '\n') {
        i++;
      }
      lines.push(row);
      row = [''];
    } else {
      row[row.length - 1] += c;
    }
  }
  if (row.length > 1 || row[0] !== '') {
    lines.push(row);
  }
  return lines;
}

// Logic chính tải và chuyển đổi dữ liệu
async function main() {
  try {
    const csvContent = await fetchCSV(SHEET_CSV_URL);
    console.log('📥 Tải dữ liệu CSV thành công. Đang phân tích cú pháp...');

    const parsedRows = parseCSV(csvContent);
    if (parsedRows.length <= 1) {
      throw new Error('Tệp CSV rỗng hoặc không đúng cấu trúc dòng.');
    }

    // Dòng đầu tiên là tiêu đề (Headers)
    const headers = parsedRows[0].map(h => h.trim().toLowerCase());
    console.log(`📋 Các cột dữ liệu phát hiện: [${headers.join(', ')}]`);

    const weaponsList = [];

    // Duyệt qua từng dòng dữ liệu (bỏ qua dòng tiêu đề thứ nhất)
    for (let i = 1; i < parsedRows.length; i++) {
      const row = parsedRows[i];
      if (row.length < headers.length || !row[0]) continue; // Bỏ qua dòng trống hoặc thiếu cột id

      const item = {};
      headers.forEach((header, index) => {
        item[header] = row[index] ? row[index].trim() : '';
      });

      // Kiểm tra và làm sạch kiểu dữ liệu số (Data Cleansing)
      const base_stats = {
        damage: parseInt(item.damage) || 0,
        fire_rate: parseFloat(item.fire_rate) || 0,
        bullet_speed: parseInt(item.bullet_speed) || 0,
        reload_time_seconds: parseFloat(item.reload_time_seconds) || 0,
        recoil_vertical: parseInt(item.recoil_vertical) || 0,
        recoil_horizontal: parseInt(item.recoil_horizontal) || 0
      };

      const magazine = {
        base_capacity: parseInt(item.magazine_base) || 30,
        extended_capacity: parseInt(item.magazine_extended) || 40
      };

      // Xử lý chuỗi JSON của Đề xuất Combo Phụ kiện (Nếu có)
      // Google Sheet có thể lưu cột "optimal_combos" dưới dạng JSON String trực tiếp
      let optimal_combos = [];
      if (item.optimal_combos) {
        try {
          optimal_combos = JSON.parse(item.optimal_combos);
        } catch (e) {
          // Fallback nếu người viết content viết dạng text thường thay vì JSON
          console.warn(`⚠️ Cảnh báo: Cột optimal_combos dòng ${i} không phải JSON hợp lệ. Đang parse dạng text thường.`);
          optimal_combos = [
            {
              scenario: "Combo Mặc định",
              attachments: {
                description: item.optimal_combos
              }
            }
          ];
        }
      }

      // Đưa dữ liệu đã định dạng vào danh sách chính
      weaponsList.push({
        id: item.id || `w_gen_${i}`,
        name: item.name || 'Vũ khí chưa đặt tên',
        category: item.category || 'Khác',
        tier: item.tier || 'B',
        description: item.description || 'Không có mô tả.',
        ammo_type: item.ammo_type || 'Chưa rõ',
        base_stats,
        magazine,
        optimal_combos,
        image_url: item.image_url || '/images/weapons/placeholder.webp',
        last_updated: new Date().toISOString().split('T')[0]
      });
    }

    // Ghi dữ liệu ra file JSON
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(weaponsList, null, 2), 'utf-8');
    console.log(`✅ Đồng bộ thành công! Đã ghi ${weaponsList.length} vũ khí vào file:`);
    console.log(`📁 Link file: file:///${OUTPUT_PATH.replace(/\\/g, '/')}`);

  } catch (error) {
    console.error('❌ Lỗi trong quá trình đồng bộ dữ liệu:');
    console.error(error.message);
  }
}

main();
