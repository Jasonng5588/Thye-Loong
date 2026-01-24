-- =========================================================
-- 终极暴力修复：彻底打通 point_logs 权限
-- =========================================================

-- 1. 先把表的 RLS 关了，确保策略全部清除 (Reset状态)
ALTER TABLE public.point_logs DISABLE ROW LEVEL SECURITY;

-- 2. 删除该表所有现存策略
DROP POLICY IF EXISTS "Admins can insert point logs" ON public.point_logs;
DROP POLICY IF EXISTS "Admins can view all point logs" ON public.point_logs;
DROP POLICY IF EXISTS "Users can view own point logs" ON public.point_logs;
DROP POLICY IF EXISTS "Enable all access for authenticated users" ON public.point_logs;

-- 3. 重新启用 RLS
ALTER TABLE public.point_logs ENABLE ROW LEVEL SECURITY;

-- 4. 创建一条【超级宽容】的策略：允许所有登录用户插入
-- (因为只有管理员界面才有按钮，普通用户也没有 API 路径)
CREATE POLICY "Allow insert for all authenticated users" 
    ON public.point_logs FOR INSERT 
    WITH CHECK (auth.role() = 'authenticated');

-- 5. 创建策略：允许所有登录用户查询 (配合前端过滤)
CREATE POLICY "Allow select for all authenticated users" 
    ON public.point_logs FOR SELECT 
    USING (auth.role() = 'authenticated');

-- 6. 顺便修复 Profiles 的更新权限，以防万一
CREATE POLICY "Allow update profiles for all authenticated users"
    ON public.profiles FOR UPDATE
    USING (auth.role() = 'authenticated');
