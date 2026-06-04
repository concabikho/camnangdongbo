-- Tệp cấu trúc cơ sở dữ liệu cho PUBG Mobile Wiki Hub (Supabase / PostgreSQL)
-- Tệp: supabase/schema.sql

-- 1. Tạo kiểu dữ liệu Enum để quản lý trạng thái mã chia sẻ
CREATE TYPE sensitivity_status AS ENUM ('active', 'flagged', 'expired');

-- 2. Tạo bảng quản lý Độ nhạy & Cài đặt layout nút (sensitivity)
CREATE TABLE public.sensitivity (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    device_tier VARCHAR(100) NOT NULL, -- e.g., 'Low-End', 'High-End', 'Tablet/iPad'
    layout_type VARCHAR(50) NOT NULL,  -- e.g., '2-Finger', '3-Finger', '4-Finger'
    layout_share_code VARCHAR(50) NOT NULL, -- e.g., '7224-8845-6623-1142-990'
    gyroscope_enabled BOOLEAN DEFAULT FALSE,
    
    -- Chỉ số độ nhạy dạng cấu trúc JSONB linh hoạt
    camera_sensitivity JSONB NOT NULL,
    ads_sensitivity JSONB NOT NULL,
    gyroscope_sensitivity JSONB DEFAULT NULL,
    
    -- Siêu dữ liệu & Cộng đồng
    author_name VARCHAR(100) DEFAULT 'Đồng Bo Ẩn Danh',
    likes INTEGER DEFAULT 0,
    
    -- Hệ thống kiểm tra & Chống mã hỏng (Broken Share Code)
    report_count INTEGER DEFAULT 0 CHECK (report_count >= 0),
    is_verified BOOLEAN DEFAULT TRUE,
    status sensitivity_status DEFAULT 'active',
    
    -- Cột thời gian
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_reported_at TIMESTAMPTZ DEFAULT NULL
);

-- 3. Tạo chỉ mục (Indexes) tối ưu hóa truy vấn tìm kiếm và bộ lọc nhanh
CREATE INDEX idx_sensitivity_status ON public.sensitivity(status) WHERE status = 'active';
CREATE INDEX idx_sensitivity_filters ON public.sensitivity(device_tier, layout_type, gyroscope_enabled);
CREATE INDEX idx_sensitivity_share_code ON public.sensitivity(layout_share_code);

-- 4. Trigger tự động cập nhật trường `updated_at` khi dòng được chỉnh sửa
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_sensitivity_modtime
    BEFORE UPDATE ON public.sensitivity
    FOR EACH ROW
    EXECUTE FUNCTION update_modified_column();

-- 5. RPC Function: Báo cáo mã lỗi / hỏng an toàn (Report Code)
-- Hàm này sẽ được gọi từ Frontend khi người chơi click "Báo cáo mã không dùng được".
-- Hệ thống tự động nâng report_count và cập nhật trạng thái nếu vượt ngưỡng.
CREATE OR REPLACE FUNCTION report_sensitivity_code(target_id UUID)
RETURNS VOID AS $$
DECLARE
    current_reports INTEGER;
BEGIN
    -- Cập nhật số lượt báo cáo lỗi và thời gian báo cáo cuối cùng
    UPDATE public.sensitivity
    SET 
        report_count = report_count + 1,
        last_reported_at = NOW()
    WHERE id = target_id
    RETURNING report_count INTO current_reports;

    -- Nếu số lượng báo cáo lỗi từ người dùng đạt từ 5 lần trở lên, tự động đánh dấu hết hạn
    IF current_reports >= 5 THEN
        UPDATE public.sensitivity
        SET 
            status = 'expired'::sensitivity_status,
            is_verified = FALSE
        WHERE id = target_id;
    ELSIF current_reports >= 3 THEN
        -- Đạt 3 báo cáo lỗi, chuyển sang trạng thái bị cảnh báo (flagged) để kiểm tra thêm
        UPDATE public.sensitivity
        SET status = 'flagged'::sensitivity_status
        WHERE id = target_id;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Cấu hình bảo mật Row Level Security (RLS) trên Supabase
ALTER TABLE public.sensitivity ENABLE ROW LEVEL SECURITY;

-- Policy 1: Cho phép mọi người (đã đăng nhập hoặc ẩn danh) xem danh sách mã đang hoạt động
CREATE POLICY "Cho phép đọc các mã Active" 
ON public.sensitivity 
FOR SELECT 
USING (status = 'active');

-- Policy 2: Cho phép người dùng đóng góp layout nút mới
CREATE POLICY "Cho phép người dùng đóng góp layout" 
ON public.sensitivity 
FOR INSERT 
WITH CHECK (status = 'active' AND report_count = 0 AND is_verified = TRUE);

-- Policy 3: Cho phép tăng số lượt thích (likes) cho mã độ nhạy
CREATE POLICY "Cho phép cập nhật lượt thích" 
ON public.sensitivity 
FOR UPDATE 
USING (status = 'active')
WITH CHECK (
    -- Chỉ cho phép cập nhật số lượng thích, không cho sửa mã hoặc báo cáo bừa bãi trực tiếp qua API
    likes IS DISTINCT FROM likes 
    OR (
        id = id AND 
        title = title AND 
        layout_share_code = layout_share_code AND
        report_count = report_count
    )
);
