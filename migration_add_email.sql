-- =========================================================
-- 紧急修复：给 profiles 表添加 email 列
-- =========================================================

-- 1. 强制添加 email 列 (如果不存在)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'email') THEN
        ALTER TABLE public.profiles ADD COLUMN email TEXT;
    END IF;
END $$;

-- 2. 创建或更新触发器函数
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, name)
    VALUES (
        new.id, 
        new.email, -- 现在这列肯定存在了
        COALESCE(new.raw_user_meta_data->>'name', new.email)
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email; -- 如果已存在，更新 email
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. 补救措施：把已经注册的用户补进去
INSERT INTO public.profiles (id, email)
SELECT id, email FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles)
ON CONFLICT DO NOTHING;

-- 4. 补救措施2：更新已有用户的 email (如果之前是空的)
UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id AND p.email IS NULL;
