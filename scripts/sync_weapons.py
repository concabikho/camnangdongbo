# Python Script: sync_weapons.py
# 
# Mô tả: Script tự động hóa đồng bộ chỉ số vũ khí từ Google Sheets sang JSON bằng Python 3.
# Hoàn toàn sử dụng thư viện chuẩn của Python (không cần pip install thư viện ngoài).
#
# Cách chạy:
# python sync_weapons.py

import os
import json
import urllib.request
import csv
from datetime import datetime

# Cấu hình Google Sheet ID và tên Sheet dữ liệu vũ khí
SPREADSHEET_ID = os.environ.get('SPREADSHEET_ID', '1BxiMVs0XRA5nFMdKv1a6clma50ryB68KyT3ALNp8560')
SHEET_NAME = os.environ.get('SHEET_NAME', 'WeaponsMeta')

# Xác định đường dẫn file đầu ra
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_PATH = os.path.join(CURRENT_DIR, '..', 'src', 'data', 'weapons.json')

# Đảm bảo thư mục đích tồn tại
os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

# URL xuất CSV từ Google Sheets
SHEET_CSV_URL = f"https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet={urllib.parse.quote(SHEET_NAME)}"

print("🔄 Đang kết nối tới Google Sheets bằng Python...")
print(f"🔗 URL: https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}")

try:
    # Fetch dữ liệu CSV qua request HTTP
    req = urllib.request.Request(
        SHEET_CSV_URL, 
        headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
    )
    with urllib.request.urlopen(req) as response:
        csv_data = response.read().decode('utf-8')
    
    print("📥 Tải dữ liệu CSV thành công. Đang phân tích cú pháp...")
    
    # Đọc dữ liệu CSV bằng thư viện csv chuẩn
    csv_reader = csv.reader(csv_data.splitlines())
    rows = list(csv_reader)
    
    if len(rows) <= 1:
        raise ValueError("Tệp CSV rỗng hoặc không đúng cấu trúc dòng.")
        
    # Tiêu đề cột (Headers)
    headers = [h.strip().lower() for h in rows[0]]
    print(f"📋 Các cột dữ liệu phát hiện: {headers}")
    
    weapons_list = []
    
    # Duyệt qua từng dòng dữ liệu (bỏ qua dòng tiêu đề)
    for idx, row in enumerate(rows[1:], start=2):
        if not row or not row[0]:
            continue # Bỏ qua dòng trống hoặc thiếu cột id
            
        # Tạo map dữ liệu dạng dictionary
        item = {}
        for col_idx, header in enumerate(headers):
            if col_idx < len(row):
                item[header] = row[col_idx].strip()
            else:
                item[header] = ''
                
        # Ép kiểu dữ liệu (Data Cleansing)
        try:
            damage = int(item.get('damage', 0) or 0)
        except ValueError:
            damage = 0
            
        try:
            fire_rate = float(item.get('fire_rate', 0.0) or 0.0)
        except ValueError:
            fire_rate = 0.0
            
        try:
            bullet_speed = int(item.get('bullet_speed', 0) or 0)
        except ValueError:
            bullet_speed = 0
            
        try:
            reload_time = float(item.get('reload_time_seconds', 0.0) or 0.0)
        except ValueError:
            reload_time = 0.0
            
        try:
            recoil_vertical = int(item.get('recoil_vertical', 0) or 0)
        except ValueError:
            recoil_vertical = 0
            
        try:
            recoil_horizontal = int(item.get('recoil_horizontal', 0) or 0)
        except ValueError:
            recoil_horizontal = 0
            
        try:
            magazine_base = int(item.get('magazine_base', 30) or 30)
        except ValueError:
            magazine_base = 30
            
        try:
            magazine_extended = int(item.get('magazine_extended', 40) or 40)
        except ValueError:
            magazine_extended = 40
            
        base_stats = {
            "damage": damage,
            "fire_rate": fire_rate,
            "bullet_speed": bullet_speed,
            "reload_time_seconds": reload_time,
            "recoil_vertical": recoil_vertical,
            "recoil_horizontal": recoil_horizontal
        }
        
        magazine = {
            "base_capacity": magazine_base,
            "extended_capacity": magazine_extended
        }
        
        # Xử lý chuỗi JSON của Đề xuất Combo Phụ kiện
        optimal_combos = []
        combos_str = item.get('optimal_combos', '')
        if combos_str:
            try:
                optimal_combos = json.loads(combos_str)
            except json.JSONDecodeError:
                print(f"⚠️ Cảnh báo: optimal_combos dòng {idx} không phải JSON hợp lệ. Đang lưu dạng text thường.")
                optimal_combos = [
                    {
                        "scenario": "Combo Mặc định",
                        "attachments": {
                            "description": combos_str
                        }
                    }
                ]
                
        weapons_list.append({
            "id": item.get('id', f"w_gen_{idx}"),
            "name": item.get('name', 'Vũ khí chưa đặt tên'),
            "category": item.get('category', 'Khác'),
            "tier": item.get('tier', 'B'),
            "description": item.get('description', 'Không có mô tả.'),
            "ammo_type": item.get('ammo_type', 'Chưa rõ'),
            "base_stats": base_stats,
            "magazine": magazine,
            "optimal_combos": optimal_combos,
            "image_url": item.get('image_url', '/images/weapons/placeholder.webp'),
            "last_updated": datetime.now().strftime('%Y-%m-%d')
        })

    # Ghi dữ liệu ra file JSON
    with open(OUTPUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(weapons_list, f, indent=2, ensure_ascii=False)
        
    print(f"✅ Đồng bộ thành công! Đã ghi {len(weapons_list)} vũ khí vào file:")
    print(f"📁 Link file: file:///{OUTPUT_PATH.replace(os.sep, '/')}")

except Exception as e:
    print(f"❌ Lỗi trong quá trình đồng bộ dữ liệu bằng Python: {str(e)}")
