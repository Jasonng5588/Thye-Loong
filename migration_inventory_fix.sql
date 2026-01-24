-- =========================================================
-- 补漏脚本：解锁库存日志和公告表
-- =========================================================

-- 1. 解锁 inventory_logs
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Unlock Inventory Logs" ON public.inventory_logs;
DROP POLICY IF EXISTS "Unlock Inventory Logs Select" ON public.inventory_logs;

CREATE POLICY "Unlock Inventory Logs" ON public.inventory_logs FOR ALL 
USING (auth.role() = 'authenticated');

CREATE POLICY "Unlock Inventory Logs Select" ON public.inventory_logs FOR SELECT 
USING (true);

-- 2. 解锁 announcements
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Unlock Announcements" ON public.announcements;
DROP POLICY IF EXISTS "Unlock Announcements Select" ON public.announcements;

CREATE POLICY "Unlock Announcements" ON public.announcements FOR ALL 
USING (auth.role() = 'authenticated');

CREATE POLICY "Unlock Announcements Select" ON public.announcements FOR SELECT 
USING (true);

-- 3. 再次确保 content 表通畅 (双保险)
ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Unlock Content" ON public.content;

CREATE POLICY "Unlock Content" ON public.content FOR ALL 
USING (auth.role() = 'authenticated');
