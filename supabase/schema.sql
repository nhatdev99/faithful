-- Faithful (Trung Tín) Database Schema for Supabase
-- Based on API_REFERENCE.md and SRS.md

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS & AUTH
-- ============================================

-- Users table (main user table)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE,
  name TEXT,
  image TEXT,
  bio TEXT,
  location TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Auto-create public profile row whenever a new auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, image)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(COALESCE(NEW.email, ''), '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    name = COALESCE(users.name, EXCLUDED.name),
    image = COALESCE(users.image, EXCLUDED.image),
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

-- Auth accounts (for OAuth providers)
CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INT,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT,
  UNIQUE(provider, provider_account_id)
);

-- Auth sessions
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_token TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Verification tokens (for password reset, etc.)
CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires TIMESTAMP WITH TIME ZONE NOT NULL,
  UNIQUE(identifier, token)
);

-- ============================================
-- BIBLE STUDY
-- ============================================

-- Reading position (user's current reading position)
CREATE TABLE IF NOT EXISTS reading_position (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL,
  chapter INT NOT NULL,
  verse INT DEFAULT 1,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reading history (tracking reading sessions)
CREATE TABLE IF NOT EXISTS reading_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL,
  book_name TEXT NOT NULL,
  chapter INT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_reading_history_user_id ON reading_history(user_id);

-- Highlights (highlighted verses)
CREATE TABLE IF NOT EXISTS highlights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL,
  chapter INT NOT NULL,
  verse INT NOT NULL,
  selection_text TEXT,
  color TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_highlights_user_book_chapter ON highlights(user_id, book_id, chapter);

-- Notes (user notes on verses)
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL,
  chapter INT NOT NULL,
  verse INT NOT NULL,
  title TEXT,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notes_user_book_chapter ON notes(user_id, book_id, chapter);

-- ============================================
-- ENGAGEMENT
-- ============================================

-- Verse collections (favorite verses)
CREATE TABLE IF NOT EXISTS verse_collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL,
  chapter INT NOT NULL,
  verse INT NOT NULL,
  text TEXT,
  collection_name TEXT DEFAULT 'Yêu thích',
  pinned BOOLEAN DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_verse_collections_user_collection ON verse_collections(user_id, collection_name);

-- Streak (reading streak tracking)
CREATE TABLE IF NOT EXISTS streak (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  total_read_days INT DEFAULT 0,
  last_read_date TIMESTAMP WITH TIME ZONE,
  today_read_completed BOOLEAN DEFAULT false
);

-- Sermons (user-created sermons)
CREATE TABLE IF NOT EXISTS sermons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT NOT NULL,
  verse_references JSONB,
  tags TEXT[] DEFAULT '{}',
  visibility TEXT DEFAULT 'private',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_sermons_user_id ON sermons(user_id);

-- ============================================
-- COMMUNITY
-- ============================================

-- Communities
CREATE TABLE IF NOT EXISTS communities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  icon TEXT DEFAULT 'groups',
  cover_image_url TEXT,
  creator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE communities
  ADD COLUMN IF NOT EXISTS icon TEXT DEFAULT 'groups';

ALTER TABLE communities
  ADD COLUMN IF NOT EXISTS image_url TEXT;

ALTER TABLE communities
  ADD COLUMN IF NOT EXISTS cover_image_url TEXT;

CREATE INDEX idx_communities_creator_id ON communities(creator_id);

-- Community members
CREATE TABLE IF NOT EXISTS community_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  community_id UUID NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(community_id, user_id)
);

CREATE INDEX idx_community_members_community_id ON community_members(community_id);
CREATE INDEX idx_community_members_user_id ON community_members(user_id);

-- Posts (community posts)
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  community_id UUID REFERENCES communities(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  likes INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_community_id ON posts(community_id);

-- Post likes
CREATE TABLE IF NOT EXISTS post_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

CREATE INDEX idx_post_likes_post_id ON post_likes(post_id);
CREATE INDEX idx_post_likes_user_id ON post_likes(user_id);

-- Post comments
CREATE TABLE IF NOT EXISTS post_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_post_comments_post_id ON post_comments(post_id);
CREATE INDEX idx_post_comments_user_id ON post_comments(user_id);

-- Post shares to personal profile/journal
CREATE TABLE IF NOT EXISTS post_shares (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

CREATE INDEX idx_post_shares_post_id ON post_shares(post_id);
CREATE INDEX idx_post_shares_user_id ON post_shares(user_id);

-- ============================================
-- HYMNS
-- ============================================

-- Hymns (hymn songs)
CREATE TABLE IF NOT EXISTS hymns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  number INT UNIQUE,
  title TEXT NOT NULL,
  lyrics TEXT NOT NULL,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Setlists (user-created setlists)
CREATE TABLE IF NOT EXISTS setlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  hymn_ids TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_position ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE highlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE verse_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE streak ENABLE ROW LEVEL SECURITY;
ALTER TABLE sermons ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE hymns ENABLE ROW LEVEL SECURITY;
ALTER TABLE setlists ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Users: users can read all public profiles, update their own
CREATE POLICY "Users can read all profiles" ON users
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE POLICY "Admins can update any user profile" ON users
  FOR UPDATE TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- Accounts: users can only see their own accounts
CREATE POLICY "Users can view own accounts" ON accounts
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can insert own accounts" ON accounts
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- Sessions: users can only manage their own sessions
CREATE POLICY "Users can manage own sessions" ON sessions
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Verification tokens: allow insert only
CREATE POLICY "Anyone can insert verification tokens" ON verification_tokens
  FOR INSERT TO anon WITH CHECK (true);

-- Reading position: users can only see/update their own
CREATE POLICY "Users can manage own reading position" ON reading_position
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Reading history: users can only see their own
CREATE POLICY "Users can manage own reading history" ON reading_history
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Highlights: users can only see/update their own
CREATE POLICY "Users can manage own highlights" ON highlights
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Notes: users can only see/update their own
CREATE POLICY "Users can manage own notes" ON notes
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Verse collections: users can only see/update their own
CREATE POLICY "Users can manage own verse collections" ON verse_collections
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Streak: users can only see/update their own
CREATE POLICY "Users can manage own streak" ON streak
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Sermons: users can see public sermons, manage their own
CREATE POLICY "Anyone can view public sermons" ON sermons
  FOR SELECT TO anon, authenticated USING (visibility = 'public' OR user_id = auth.uid());

CREATE POLICY "Users can manage own sermons" ON sermons
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Posts: all authenticated users can read, users can manage their own
CREATE POLICY "Authenticated users can view posts" ON posts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can manage own posts" ON posts
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Communities: everyone can read public communities
CREATE POLICY "Users can read public communities" ON communities
  FOR SELECT TO authenticated USING (is_public = true OR creator_id = auth.uid());

CREATE POLICY "Users can create communities" ON communities
  FOR INSERT TO authenticated WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Owners can update communities" ON communities
  FOR UPDATE TO authenticated USING (creator_id = auth.uid());

-- Community memberships
CREATE POLICY "Users can view memberships" ON community_members
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can join communities" ON community_members
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can leave own memberships" ON community_members
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Post likes
CREATE POLICY "Users can view post likes" ON post_likes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can manage own post likes" ON post_likes
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Post comments
CREATE POLICY "Users can view post comments" ON post_comments
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can create post comments" ON post_comments
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own post comments" ON post_comments
  FOR UPDATE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can delete own post comments" ON post_comments
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Post shares
CREATE POLICY "Users can view post shares" ON post_shares
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can manage own post shares" ON post_shares
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- Hymns: anyone can read
CREATE POLICY "Anyone can view hymns" ON hymns
  FOR SELECT TO anon, authenticated USING (true);

-- Setlists: users can only manage their own
CREATE POLICY "Users can manage own setlists" ON setlists
  FOR ALL TO authenticated USING (user_id = auth.uid());

-- ============================================
-- UTILITY FUNCTIONS
-- ============================================

-- Function to get current authenticated user
CREATE OR REPLACE FUNCTION get_current_user()
RETURNS UUID AS $$
  SELECT auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- Function to record reading session
CREATE OR REPLACE FUNCTION record_reading_session(
  p_book_id TEXT,
  p_chapter INT,
  p_book_name TEXT
)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  -- Insert reading history
  INSERT INTO reading_history (user_id, book_id, book_name, chapter)
  VALUES (v_user_id, p_book_id, p_book_name, p_chapter);

  -- Update reading position
  INSERT INTO reading_position (user_id, book_id, chapter, verse)
  VALUES (v_user_id, p_book_id, p_chapter, 1)
  ON CONFLICT (user_id) DO UPDATE
  SET book_id = EXCLUDED.book_id,
      chapter = EXCLUDED.chapter,
      verse = EXCLUDED.verse,
      updated_at = NOW();

  -- Update streak (simplified)
  UPDATE streak SET
    total_read_days = total_read_days + 1,
    last_read_date = NOW(),
    today_read_completed = true
  WHERE user_id = v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- ============================================
-- ADMIN UTILITY FUNCTIONS
-- ============================================

-- Function to set user role (admin only)
CREATE OR REPLACE FUNCTION set_user_role(
  target_user_id UUID,
  new_role TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  v_current_user_id UUID := auth.uid();
  v_is_admin BOOLEAN;
BEGIN
  -- Check if current user is admin
  SELECT role = 'admin' INTO v_is_admin
  FROM users
  WHERE id = v_current_user_id;

  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Only admins can change user roles';
  END IF;

  UPDATE users
  SET role = new_role, updated_at = NOW()
  WHERE id = target_user_id;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin');
$$ LANGUAGE SQL SECURITY DEFINER;

-- Create a simple admin user function (for initial setup)
CREATE OR REPLACE FUNCTION create_admin_user(
  p_email TEXT,
  p_name TEXT
)
RETURNS UUID AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Check if user exists
  SELECT id INTO v_user_id FROM users WHERE email = p_email;
  
  IF v_user_id IS NULL THEN
    INSERT INTO users (email, name, role)
    VALUES (p_email, p_name, 'admin')
    RETURNING id INTO v_user_id;
  ELSE
    UPDATE users SET role = 'admin', updated_at = NOW() WHERE id = v_user_id;
  END IF;
  
  RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
