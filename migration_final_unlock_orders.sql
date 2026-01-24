-- =========================================================
-- 绝对最终版：创建表结构 + 全表权限解锁
-- =========================================================

-- 0. 确保表结构存在 (最重要的一步)
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY, -- 'TL...'
    user_id UUID REFERENCES auth.users(id),
    total DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, processing, completed, cancelled
    shipping_address JSONB,
    payment_method TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_items (
    id SERIAL PRIMARY KEY,
    order_id TEXT REFERENCES public.orders(id),
    product_id INTEGER REFERENCES public.products(id),
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    product_name TEXT
);

-- 1. 辅助函数：安全删除策略
CREATE OR REPLACE PROCEDURE drop_all_policies(table_name TEXT) 
LANGUAGE plpgsql AS $$
DECLARE 
    pol RECORD;
BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = table_name LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, table_name);
    END LOOP;
END $$;

-- 2. 对所有关键表执行清理和解锁
DO $$ 
BEGIN
    -- >>> 订单表 (Orders)
    CALL drop_all_policies('orders');
    ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Orders" ON public.orders FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Orders Select" ON public.orders FOR SELECT USING (true); -- 让普通用户也能看

    -- >>> 订单项表 (Order Items)
    CALL drop_all_policies('order_items');
    ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Order Items" ON public.order_items FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Order Items Select" ON public.order_items FOR SELECT USING (true);

    -- >>> 产品表 (Products)
    CALL drop_all_policies('products');
    ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Products" ON public.products FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Products Select" ON public.products FOR SELECT USING (true);

    -- >>> 设置表 (Settings)
    CALL drop_all_policies('system_settings');
    ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Settings" ON public.system_settings FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Settings Select" ON public.system_settings FOR SELECT USING (true);

    -- >>> 内容表 (Content/Banner)
    CALL drop_all_policies('content');
    ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Content" ON public.content FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Content Select" ON public.content FOR SELECT USING (true);

    -- >>> 积分日志 (Point Logs)
    CALL drop_all_policies('point_logs');
    ALTER TABLE public.point_logs ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Point Logs" ON public.point_logs FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Point Logs Select" ON public.point_logs FOR SELECT USING (true);

    -- >>> 优惠券 (Vouchers)
    CALL drop_all_policies('vouchers');
    ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Vouchers" ON public.vouchers FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Vouchers Select" ON public.vouchers FOR SELECT USING (true);

    -- >>> 用户资料 (Profiles)
    CALL drop_all_policies('profiles');
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Profiles" ON public.profiles FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Profiles Select" ON public.profiles FOR SELECT USING (true);

END $$;
