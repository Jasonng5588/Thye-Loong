-- ============================================
-- 修复：系统设置表 (安全版本)
-- ============================================

-- 1. 创建表（如果不存在）
CREATE TABLE IF NOT EXISTS public.system_settings (
    id SERIAL PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value TEXT,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 启用 RLS
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- 3. 安全地创建策略 (先删除旧的)
DO $$ 
BEGIN
    -- 删除可能存在的旧策略
    DROP POLICY IF EXISTS "Anyone can view settings" ON public.system_settings;
    DROP POLICY IF EXISTS "Only admin can update settings" ON public.system_settings;
    
    -- 创建新策略
    CREATE POLICY "Anyone can view settings" 
        ON public.system_settings FOR SELECT 
        USING (true);

    CREATE POLICY "Only admin can update settings" 
        ON public.system_settings FOR UPDATE 
        USING (
            auth.uid() IN (SELECT id FROM public.admin_users)
        );
END $$;

-- 4. 插入默认设置 (如果不存在)
INSERT INTO public.system_settings (key, value, description) VALUES
('shop_name', 'Thye Loong Mini Market', '店铺名称'),
('contact_phone', '+60 12-345 6789', '联系电话'),
('free_shipping_threshold', '50', '免运费门槛(RM)'),
('maintenance_mode', 'false', '系统维护模式(true/false)')
ON CONFLICT (key) DO NOTHING;
