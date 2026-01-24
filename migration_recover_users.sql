-- =========================================================
-- 账号找回脚本：强制同步所有历史用户
-- =========================================================

-- 1. 确保 email 列存在
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'email') THEN
        ALTER TABLE public.profiles ADD COLUMN email TEXT;
    END IF;
END $$;

-- 2. 【核心修复】把 auth.users 里有，但 profiles 里没有的用户，全部补进去
INSERT INTO public.profiles (id, email, name, created_at)
SELECT 
    id, 
    email, 
    COALESCE(raw_user_meta_data->>'name', email) as name,
    created_at
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles)
ON CONFLICT (id) DO UPDATE
SET email = EXCLUDED.email; -- 顺便更新一下已有用户的邮箱

-- 3. 再次确认：如果有用户的 email 是空的，尝试从 auth.users 补全
UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id AND (p.email IS NULL OR p.email = '');
