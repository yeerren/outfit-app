-- 穿搭 App 数据库表结构
-- 在 Supabase 控制台 -> SQL Editor 中执行此脚本

-- 用户资料表
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL DEFAULT '用户',
  avatar_url TEXT,
  wardrobe_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 衣物表
CREATE TABLE IF NOT EXISTS clothing_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('top', 'bottom', 'shoes', 'hat', 'accessory', 'other')),
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 套装表
CREATE TABLE IF NOT EXISTS outfits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  top_id UUID REFERENCES clothing_items(id) ON DELETE SET NULL,
  bottom_id UUID REFERENCES clothing_items(id) ON DELETE SET NULL,
  shoes_id UUID REFERENCES clothing_items(id) ON DELETE SET NULL,
  hat_id UUID REFERENCES clothing_items(id) ON DELETE SET NULL,
  accessory_id UUID REFERENCES clothing_items(id) ON DELETE SET NULL,
  image_urls TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_clothing_items_user_id ON clothing_items(user_id);
CREATE INDEX IF NOT EXISTS idx_clothing_items_category ON clothing_items(category);
CREATE INDEX IF NOT EXISTS idx_outfits_user_id ON outfits(user_id);

-- 启用 RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clothing_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfits ENABLE ROW LEVEL SECURITY;

-- 用户资料策略：用户只能读写自己的资料，公开衣橱的用户可被他人读取
CREATE POLICY "用户可读写自己的资料" ON profiles
  FOR ALL USING (auth.uid() = id);

CREATE POLICY "公开衣橱的用户可被所有人读取" ON profiles
  FOR SELECT USING (wardrobe_public = TRUE OR auth.uid() = id);

-- 衣物策略：用户只能操作自己的衣物
CREATE POLICY "用户可操作自己的衣物" ON clothing_items
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "可查看公开衣橱用户的衣物" ON clothing_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = clothing_items.user_id
      AND (profiles.wardrobe_public = TRUE OR profiles.id = auth.uid())
    )
  );

-- 套装策略：用户只能操作自己的套装
CREATE POLICY "用户可操作自己的套装" ON outfits
  FOR ALL USING (auth.uid() = user_id);

-- 新用户注册时自动创建 profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1), '用户')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 如果 trigger 已存在则先删除
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ========================================
-- 存储策略（需先在 Storage 中手动创建 wardrobe 桶）
-- ========================================
-- 允许登录用户上传到 wardrobe 桶
CREATE POLICY "Allow authenticated uploads to wardrobe"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'wardrobe');

-- 允许所有人读取 wardrobe 桶中的文件（公开访问图片）
CREATE POLICY "Allow public read wardrobe"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'wardrobe');

-- 允许用户删除自己上传的文件
CREATE POLICY "Allow users delete own wardrobe files"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'wardrobe' AND (storage.foldername(name))[1] = auth.uid()::text);
