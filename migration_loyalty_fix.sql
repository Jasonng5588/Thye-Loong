-- =========================================================
-- 紧急修复：积分日志表权限
-- =========================================================

-- 1. 确保 RLS 已启用 (以防万一)
ALTER TABLE public.point_logs ENABLE ROW LEVEL SECURITY;

-- 2. 删除可能存在的旧策略 (避免冲突)
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Admins can insert point logs" ON public.point_logs;
    DROP POLICY IF EXISTS "Admins can view all point logs" ON public.point_logs;
EXCEPTION 
    WHEN OTHERS THEN NULL;
END $$;

-- 3. 添加策略：允许管理员插入记录 (给用户加分/扣分)
CREATE POLICY "Admins can insert point logs" 
    ON public.point_logs FOR INSERT 
    WITH CHECK (
        auth.uid() IN (SELECT id FROM public.admin_users)
    );

-- 4. 添加策略：允许管理员查看所有记录
CREATE POLICY "Admins can view all point logs" 
    ON public.point_logs FOR SELECT 
    USING (
        auth.uid() IN (SELECT id FROM public.admin_users)
    );

-- 5. 确保普通用户依然只能看自己的 (保留原有策略)
-- 如果原有策略丢失，这里补充一条
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'point_logs' AND policyname = 'Users can view own point logs'
    ) THEN
        CREATE POLICY "Users can view own point logs" 
            ON public.point_logs FOR SELECT 
            USING (auth.uid() = user_id);
    END IF;
END $$;
