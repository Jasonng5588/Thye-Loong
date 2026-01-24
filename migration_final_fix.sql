-- =========================================================
-- 最终修复版：系统设置表与策略
-- (这段代码可以安全运行100次，不会报错)
-- =========================================================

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

-- 3. 删除所有旧策略（防止冲突）
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Anyone can view settings" ON public.system_settings;
    DROP POLICY IF EXISTS "Only admin can update settings" ON public.system_settings;
EXCEPTION 
    WHEN OTHERS THEN NULL;
END $$;

-- 4. 重新创建策略
CREATE POLICY "Anyone can view settings" 
    ON public.system_settings FOR SELECT 
    USING (true);

CREATE POLICY "Only admin can update settings" 
    ON public.system_settings FOR UPDATE 
    USING (
        auth.uid() IN (SELECT id FROM public.admin_users)
    );

-- 5. 插入默认配置
INSERT INTO public.system_settings (key, value, description) VALUES
('shop_name', 'Thye Loong Mini Market', '店铺名称'),
('contact_phone', '+60 12-345 6789', '联系电话'),
('free_shipping_threshold', '50', '免运费门槛(RM)'),
('maintenance_mode', 'false', '系统维护模式(true/false)')
ON CONFLICT (key) DO NOTHING;
