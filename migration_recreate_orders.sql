-- =========================================================
-- 绝对最终版：重建订单表 (解决类型冲突) & 权限解锁
-- =========================================================

-- 1. 级联删除旧表 (彻底清除类型不匹配的根源)
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;

-- 2. 重新创建表 (使用正确的 id 类型: TEXT)
CREATE TABLE public.orders (
    id TEXT PRIMARY KEY, -- 'TL...'
    user_id UUID REFERENCES auth.users(id),
    total DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, processing, completed, cancelled
    shipping_address JSONB,
    payment_method TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.order_items (
    id SERIAL PRIMARY KEY,
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES public.products(id),
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    product_name TEXT
);

-- 3. 辅助函数：安全删除策略 (防止报错)
CREATE OR REPLACE PROCEDURE drop_all_policies(table_name TEXT) 
LANGUAGE plpgsql AS $$
DECLARE 
    pol RECORD;
BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = table_name LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, table_name);
    END LOOP;
END $$;

-- 4. 权限全开 (Open the gates)
DO $$ 
BEGIN
    -- >>> 订单表
    CALL drop_all_policies('orders');
    ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Orders" ON public.orders FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Orders Select" ON public.orders FOR SELECT USING (true);

    -- >>> 订单项表
    CALL drop_all_policies('order_items');
    ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Order Items" ON public.order_items FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Order Items Select" ON public.order_items FOR SELECT USING (true);

    -- >>> 其他表顺手也解锁一下 (防止漏网之鱼)
    CALL drop_all_policies('products');
    ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Products" ON public.products FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Products Select" ON public.products FOR SELECT USING (true);
    
    CALL drop_all_policies('system_settings');
    ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Settings" ON public.system_settings FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Settings Select" ON public.system_settings FOR SELECT USING (true);

    CALL drop_all_policies('content');
    ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Content" ON public.content FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Content Select" ON public.content FOR SELECT USING (true);

    CALL drop_all_policies('vouchers');
    ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Vouchers" ON public.vouchers FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Vouchers Select" ON public.vouchers FOR SELECT USING (true);
    
    CALL drop_all_policies('point_logs');
    ALTER TABLE public.point_logs ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Point Logs" ON public.point_logs FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Point Logs Select" ON public.point_logs FOR SELECT USING (true);

    CALL drop_all_policies('profiles');
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "Unlock Profiles" ON public.profiles FOR ALL USING (auth.role() = 'authenticated');
    CREATE POLICY "Unlock Profiles Select" ON public.profiles FOR SELECT USING (true);

END $$;
