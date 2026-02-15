-- RLS policies and triggers

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Public read access for tours, destinations, categories
ALTER TABLE tours ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read tours" ON tours FOR SELECT USING (is_active = true);

ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read destinations" ON destinations FOR SELECT USING (is_active = true);

ALTER TABLE tour_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read tour_categories" ON tour_categories FOR SELECT USING (is_active = true);

ALTER TABLE tour_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read tour_images" ON tour_images FOR SELECT USING (true);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read blog_posts" ON blog_posts FOR SELECT USING (is_active = true);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read testimonials" ON testimonials FOR SELECT USING (is_active = true);

-- App settings: public can read non-secret
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read non-secret settings" ON app_settings FOR SELECT 
  USING (is_secret = false);
