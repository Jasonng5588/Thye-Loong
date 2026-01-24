-- =========================================================
-- 填充测试数据：每个分类至少3个商品 (带真实感图片)
-- =========================================================

-- 1. Drinks (饮料)
INSERT INTO public.products (name, name_en, price, stock, category, image_url, description, is_hot, is_new) VALUES
('可口可乐 320ml', 'Coca-Cola Can', 3.20, 100, 'drinks', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80', '经典原味可口可乐，畅爽开怀。', true, false),
('100Plus 运动饮料', '100Plus Isotonic', 3.50, 80, 'drinks', 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=500&q=80', '补充电解质，运动必备。', true, false),
('雀巢咖啡 罐装', 'Nescafe Original', 4.50, 60, 'drinks', 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=500&q=80', '香浓咖啡，提神醒脑。', false, false);

-- 2. Snacks (零食)
INSERT INTO public.products (name, name_en, price, stock, category, image_url, description, is_sale) VALUES
('乐事薯片 原味', 'Lays Classic Chips', 5.90, 50, 'snacks', 'https://images.unsplash.com/photo-1566478919030-2609e8045b42?auto=format&fit=crop&w=500&q=80', '经典原味薯片，片片香脆。', true),
('奥利奥饼干', 'Oreo Cookies', 4.20, 70, 'snacks', 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=500&q=80', '扭一扭，舔一舔，泡一泡。', false),
('KitKat 巧克力', 'KitKat Bar', 3.80, 90, 'snacks', 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?auto=format&fit=crop&w=500&q=80', '奇巧巧克力，休息一下。', false);

-- 3. Instant (即食)
INSERT INTO public.products (name, name_en, price, stock, category, image_url, description, is_hot) VALUES
('Maggi 咖喱面', 'Maggi Curry Noodles', 5.50, 120, 'instant', 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=500&q=80', '马来西亚国民方便面，香辣咖喱味。', true),
('辛拉面', 'Shin Ramyun', 18.90, 40, 'instant', 'https://images.unsplash.com/photo-1569865116311-6ce9a0082ea5?auto=format&fit=crop&w=500&q=80', '韩国进口，独特香辣口味。', false),
('自热火锅', 'Self-heating Hotpot', 25.00, 20, 'instant', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80', '随时随地享受火锅美味。', true);

-- 4. Daily (日用品)
INSERT INTO public.products (name, name_en, price, stock, category, image_url, description, is_sale) VALUES
('多芬沐浴露', 'Dove Body Wash', 15.90, 30, 'daily', 'https://images.unsplash.com/photo-1556228578-8d84f5ae1d93?auto=format&fit=crop&w=500&q=80', '深层滋润，肌肤柔嫩。', false),
('高露洁牙膏', 'Colgate Toothpaste', 12.50, 45, 'daily', 'https://images.unsplash.com/photo-1559599189-fe84dea4eb79?auto=format&fit=crop&w=500&q=80', '强健牙齿，清新口气。', false),
('潘婷洗发水', 'Pantene Shampoo', 18.90, 25, 'daily', 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=500&q=80', '修护受损发质，秀发强韧。', false);

-- 5. Frozen (冷冻)
INSERT INTO public.products (name, name_en, price, stock, category, image_url, description, is_sale) VALUES
('冷冻鸡块', 'Frozen Chicken Nuggets', 14.50, 35, 'frozen', 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=500&q=80', '空气炸锅首选，外酥里嫩。', false),
('冷冻披萨', 'Frozen Pizza', 22.00, 20, 'frozen', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80', '意式风味，加热即食。', false),
('香草冰淇淋', 'Vanilla Ice Cream', 11.90, 25, 'frozen', 'https://images.unsplash.com/photo-1560008581-09826d1de69e?auto=format&fit=crop&w=500&q=80', '浓郁奶香，夏日清凉。', false);

-- 6. Bakery (烘焙)
INSERT INTO public.products (name, name_en, price, stock, category, image_url, description, is_new) VALUES
('全麦面包', 'Wholemeal Bread', 4.50, 40, 'bakery', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80', '健康全麦，营养早餐。', true),
('牛角包', 'Croissant', 5.90, 30, 'bakery', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80', '法式酥皮，层次丰富。', true),
('巧克力麦芬', 'Chocolate Muffin', 3.50, 35, 'bakery', 'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=500&q=80', '松软可口，巧克力味浓。', false);

-- 7. Dairy (乳品)
INSERT INTO public.products (name, name_en, price, stock, category, image_url, description, is_sale) VALUES
('鲜牛奶 1L', 'Fresh Milk 1L', 7.90, 40, 'dairy', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=500&q=80', '牧场直供，新鲜营养。', false),
('切达芝士片', 'Cheddar Cheese Slices', 12.00, 50, 'dairy', 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?auto=format&fit=crop&w=500&q=80', '三明治必备，奶香浓郁。', false),
('草莓酸奶', 'Strawberry Yogurt', 4.50, 60, 'dairy', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80', '果粒丰富，健康美味。', false);

-- 8. Household (家居)
INSERT INTO public.products (name, name_en, price, stock, category, image_url, description, is_sale) VALUES
('洗衣液 3kg', 'Laundry Detergent', 25.90, 25, 'household', 'https://images.unsplash.com/photo-1582650774488-84227976e195?auto=format&fit=crop&w=500&q=80', '深层洁净，护色亮彩。', false),
('抽纸 (5盒装)', 'Facial Tissue 5 Boxes', 15.90, 60, 'household', 'https://images.unsplash.com/photo-1583947581924-860b6ded5742?auto=format&fit=crop&w=500&q=80', '柔韧亲肤，湿水不易破。', false),
('洗洁精', 'Dishwashing Liquid', 6.50, 55, 'household', 'https://images.unsplash.com/photo-1584622050111-993a426fbf0a?auto=format&fit=crop&w=500&q=80', '去油强劲，护手配方。', false);
