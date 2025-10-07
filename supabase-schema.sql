-- Supabase Database Schema for Encrypted File Vault (Web3 Compatible)
-- Run this in your Supabase SQL Editor
-- This schema is designed for Web3 apps where users authenticate with wallets (not Supabase Auth)

-- Drop existing policies if they exist (clean slate)
DROP POLICY IF EXISTS "Users can view files they uploaded or have access to" ON files;
DROP POLICY IF EXISTS "Users can insert their own files" ON files;
DROP POLICY IF EXISTS "Users can update their own files" ON files;
DROP POLICY IF EXISTS "Users can view access records for files they own or have access to" ON file_access;
DROP POLICY IF EXISTS "File owners can grant access" ON file_access;

-- Create the files table
CREATE TABLE IF NOT EXISTS files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    uploader_address TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL, -- Path in Supabase Storage
    file_size BIGINT NOT NULL,
    file_type TEXT NOT NULL,
    contract_file_id BIGINT, -- ID from smart contract
    file_hash TEXT NOT NULL, -- Hash stored on blockchain
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create the file_access table for encrypted keys per user
CREATE TABLE IF NOT EXISTS file_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_id UUID REFERENCES files(id) ON DELETE CASCADE,
    wallet_address TEXT NOT NULL,
    encrypted_key TEXT NOT NULL, -- File key encrypted with user's public key
    granted_by TEXT NOT NULL, -- Address of who granted access
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure one access record per file per user
    UNIQUE(file_id, wallet_address)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_files_uploader ON files(uploader_address);
CREATE INDEX IF NOT EXISTS idx_files_hash ON files(file_hash);
CREATE INDEX IF NOT EXISTS idx_file_access_wallet ON file_access(wallet_address);
CREATE INDEX IF NOT EXISTS idx_file_access_file ON file_access(file_id);

-- DISABLE RLS for Web3 apps (since all users are 'anon' to Supabase)
-- Security comes from client-side encryption and blockchain verification
ALTER TABLE files DISABLE ROW LEVEL SECURITY;
ALTER TABLE file_access DISABLE ROW LEVEL SECURITY;

-- Grant permissions to anon users (Web3 users appear as anon to Supabase)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON files TO anon, authenticated;
GRANT ALL ON file_access TO anon, authenticated;

-- Create a view for easy file access queries
CREATE OR REPLACE VIEW file_with_access AS
SELECT 
    f.*,
    COALESCE(
        json_agg(
            json_build_object(
                'wallet_address', fa.wallet_address,
                'granted_by', fa.granted_by,
                'granted_at', fa.created_at
            )
        ) FILTER (WHERE fa.wallet_address IS NOT NULL),
        '[]'::json
    ) as shared_with
FROM files f
LEFT JOIN file_access fa ON f.id = fa.file_id
GROUP BY f.id, f.uploader_address, f.file_name, f.file_path, f.file_size, f.file_type, f.contract_file_id, f.file_hash, f.created_at, f.updated_at;

-- Function to get files accessible by a wallet address
CREATE OR REPLACE FUNCTION get_accessible_files(wallet_addr TEXT)
RETURNS TABLE (
    id UUID,
    uploader_address TEXT,
    file_name TEXT,
    file_path TEXT,
    file_size BIGINT,
    file_type TEXT,
    contract_file_id BIGINT,
    file_hash TEXT,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE,
    access_type TEXT,
    encrypted_key TEXT
) AS $$
BEGIN
    RETURN QUERY
    -- Files uploaded by the user
    SELECT 
        f.id, f.uploader_address, f.file_name, f.file_path, f.file_size, 
        f.file_type, f.contract_file_id, f.file_hash, f.created_at, f.updated_at,
        'owner'::TEXT as access_type,
        fa.encrypted_key
    FROM files f
    LEFT JOIN file_access fa ON f.id = fa.file_id AND fa.wallet_address = wallet_addr
    WHERE f.uploader_address = wallet_addr
    
    UNION
    
    -- Files shared with the user
    SELECT 
        f.id, f.uploader_address, f.file_name, f.file_path, f.file_size, 
        f.file_type, f.contract_file_id, f.file_hash, f.created_at, f.updated_at,
        'shared'::TEXT as access_type,
        fa.encrypted_key
    FROM files f
    INNER JOIN file_access fa ON f.id = fa.file_id
    WHERE fa.wallet_address = wallet_addr AND f.uploader_address != wallet_addr;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION get_accessible_files(TEXT) TO anon, authenticated;

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists, then create new one
DROP TRIGGER IF EXISTS update_files_updated_at ON files;
CREATE TRIGGER update_files_updated_at 
    BEFORE UPDATE ON files 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Create storage policies for the secure-files bucket
-- This allows anon users to upload/download files (needed for Web3 apps)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('secure-files', 'secure-files', false) 
ON CONFLICT (id) DO NOTHING;

-- Storage policies for anon users (Web3 authentication)
CREATE POLICY "Allow anon uploads" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'secure-files');

CREATE POLICY "Allow anon downloads" ON storage.objects
FOR SELECT USING (bucket_id = 'secure-files');

CREATE POLICY "Allow anon deletes" ON storage.objects
FOR DELETE USING (bucket_id = 'secure-files');

-- Schema setup complete!
-- This schema is optimized for Web3 apps where:
-- 1. Users authenticate with wallets (not Supabase Auth)
-- 2. All users appear as 'anon' to Supabase
-- 3. Security comes from client-side encryption + blockchain verification
-- 4. Storage policies allow anon access since files are encrypted
