-- ============================================
-- 12. 系统设置表
-- ============================================

CREATE TABLE IF NOT EXISTS public.system_settings (
    id SERIAL PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value TEXT,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view settings" 
    ON public.system_settings FOR SELECT 
    USING (true);

CREATE POLICY "Only admin can update settings" 
    ON public.system_settings FOR UPDATE 
    USING (
        auth.uid() IN (SELECT id FROM public.admin_users)
    );

-- 插入默认设置
INSERT INTO public.system_settings (key, value, description) VALUES
('shop_name', 'Thye Loong Mini Market', '店铺名称'),
('contact_phone', '+60 12-345 6789', '联系电话'),
('free_shipping_threshold', '50', '免运费门槛(RM)'),
('maintenance_mode', 'false', '系统维护模式(true/false)')
ON CONFLICT (key) DO NOTHING;
