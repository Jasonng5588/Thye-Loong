-- ============================================
-- 11. 升级：Loyalty System (会员积分系统)
-- ============================================

-- A. 更新 profiles 表，添加积分和等级字段
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_spent DECIMAL(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS membership_tier TEXT DEFAULT 'bronze' CHECK (membership_tier IN ('bronze', 'silver', 'gold', 'platinum'));

-- B. 创建积分变动记录表
CREATE TABLE IF NOT EXISTS public.point_logs (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    amount INTEGER NOT NULL, -- 正数增加，负数减少
    type TEXT NOT NULL CHECK (type IN ('earn', 'redeem', 'adjust', 'expired')),
    description TEXT,
    order_id INTEGER, -- 关联订单（如果是购物获得）
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.point_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own point logs" 
    ON public.point_logs FOR SELECT 
    USING (auth.uid() = user_id);

-- C. 创建会员等级规则表 (可选，或写死在代码)
-- 这里我们为了灵活性，创建一个简单的视图或只是注释规则
-- Bronze: 0-999 spent
-- Silver: 1000-4999 spent (1.2x points)
-- Gold: 5000-9999 spent (1.5x points)
-- Platinum: 10000+ spent (2.0x points)
