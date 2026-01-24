-- =========================================================
-- 终极万能解锁脚本 (修复所有权限报错)
-- =========================================================

-- 1. 解锁 system_settings
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow ALL for authenticated users on settings" ON public.system_settings;
DROP POLICY IF EXISTS "settings_isolate_policy" ON public.system_settings;
DROP POLICY IF EXISTS "Anyone can view settings" ON public.system_settings;
DROP POLICY IF EXISTS "Only admin can update settings" ON public.system_settings;

CREATE POLICY "Allow ALL for authenticated users on settings" 
ON public.system_settings FOR ALL 
USING (auth.role() = 'authenticated');

CREATE POLICY "Allow SELECT for everyone on settings" 
ON public.system_settings FOR SELECT 
USING (true);


-- 2. 解锁 products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow ALL for authenticated users on products" ON public.products;
DROP POLICY IF EXISTS "products_isolate_policy" ON public.products;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.products;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.products;
DROP POLICY IF EXISTS "Enable update for users based on email" ON public.products;

CREATE POLICY "Allow ALL for authenticated users on products" 
ON public.products FOR ALL 
USING (auth.role() = 'authenticated');

CREATE POLICY "Allow SELECT for everyone on products" 
ON public.products FOR SELECT 
USING (true);


-- 3. 解锁 vouchers
ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow ALL for authenticated users on vouchers" ON public.vouchers;
DROP POLICY IF EXISTS "vouchers_isolate_policy" ON public.vouchers;

CREATE POLICY "Allow ALL for authenticated users on vouchers" 
ON public.vouchers FOR ALL 
USING (auth.role() = 'authenticated');


-- 4. 修复/创建 content (Banner/Notice) 表
CREATE TABLE IF NOT EXISTS public.content (
    id SERIAL PRIMARY KEY,
    type TEXT NOT NULL, -- 'banner' or 'notice'
    title TEXT,
    image_url TEXT, -- for banner
    content TEXT, -- for notice
    link_url TEXT,
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow ALL for authenticated users on content" ON public.content;
DROP POLICY IF EXISTS "content_isolate_policy" ON public.content;

CREATE POLICY "Allow ALL for authenticated users on content" 
ON public.content FOR ALL 
USING (auth.role() = 'authenticated');

CREATE POLICY "Allow SELECT for everyone on content" 
ON public.content FOR SELECT 
USING (true);

-- 5. 确保 profile 也是通的
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow ALL for authenticated users on profiles" ON public.profiles;

CREATE POLICY "Allow ALL for authenticated users on profiles"
ON public.profiles FOR ALL
USING (auth.role() = 'authenticated');

CREATE POLICY "Allow SELECT for everyone on profiles"
ON public.profiles FOR SELECT
USING (true);
