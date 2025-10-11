# 📊 Supabase Database Setup Guide

## 🚀 Quick Setup (Recommended)

**Use the single complete script:**
1. Copy `supabase-complete-schema.sql` 
2. Paste into Supabase SQL Editor
3. Execute - Done! ✅

This single script includes everything: core tables, folder support, functions, storage bucket, and security settings.

## 📁 Alternative: Two-File Setup (Legacy)

If you prefer to understand the separation, Blaut originally used two SQL schema files that must be executed in the correct order to set up the complete database structure.

## 📁 Schema Files

### 1. `supabase-schema.sql` (Core Schema)
**Purpose**: Sets up the fundamental file storage and access control system.

**What it creates**:
- `files` table - Stores file metadata (name, size, type, blockchain hash, etc.)
- `file_access` table - Stores encrypted keys for each user per file
- Database functions for querying accessible files
- Storage bucket policies for encrypted file storage
- Indexes for optimal performance

**Key Features**:
- Web3-compatible (works with wallet authentication)
- Disabled Row Level Security (RLS) for anon users
- Encrypted key management per user
- Blockchain integration support

### 2. `supabase-folders-schema.sql` (Folder Extension)
**Purpose**: Adds folder organization and hierarchical structure support.

**What it creates**:
- `folders` table - Hierarchical folder structure with parent/child relationships
- `folder_access` table - Folder sharing permissions (read/write/admin)
- Adds `folder_id` column to existing `files` table
- Functions for folder path generation and navigation
- Folder-specific query functions

**Key Features**:
- Unlimited folder nesting depth
- Folder sharing with granular permissions
- Breadcrumb path generation
- Efficient folder content queries

## 🚀 Setup Instructions

### Step 1: Run Core Schema
1. Open your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy the entire contents of `supabase-schema.sql`
4. Paste into SQL Editor and execute
5. Verify tables are created: `files`, `file_access`

### Step 2: Run Folder Extension
1. In the same SQL Editor (or new query)
2. Copy the entire contents of `supabase-folders-schema.sql`
3. Paste and execute
4. Verify new tables: `folders`, `folder_access`
5. Verify `files` table now has `folder_id` column

### Step 3: Verify Setup
Check that these tables exist:
- ✅ `files` (with `folder_id` column)
- ✅ `file_access`
- ✅ `folders`
- ✅ `folder_access`

## 📋 Database Schema Overview

```
┌─────────────────┐    ┌─────────────────┐
│     folders     │    │      files      │
├─────────────────┤    ├─────────────────┤
│ id (UUID)       │◄──┤ folder_id       │
│ name            │    │ id (UUID)       │
│ parent_folder_id│    │ uploader_address│
│ creator_address │    │ file_name       │
│ created_at      │    │ file_path       │
│ updated_at      │    │ file_size       │
└─────────────────┘    │ contract_file_id│
                       │ file_hash       │
┌─────────────────┐    │ created_at      │
│ folder_access   │    │ updated_at      │
├─────────────────┤    └─────────────────┘
│ id (UUID)       │              │
│ folder_id       │              │
│ wallet_address  │              ▼
│ granted_by      │    ┌─────────────────┐
│ permission      │    │   file_access   │
│ created_at      │    ├─────────────────┤
└─────────────────┘    │ id (UUID)       │
                       │ file_id         │
                       │ wallet_address  │
                       │ encrypted_key   │
                       │ granted_by      │
                       │ created_at      │
                       └─────────────────┘
```

## 🔧 Key Functions Created

### File Functions
- `get_accessible_files(wallet_addr)` - Get all files user can access
- `get_files_in_folder(folder_id, wallet_addr)` - Get files in specific folder

### Folder Functions  
- `get_accessible_folders(wallet_addr)` - Get all folders user can access
- `get_folder_path(folder_id)` - Generate breadcrumb path for folder

### Utility Functions
- `update_updated_at_column()` - Auto-update timestamps on record changes

## 🔒 Security Configuration

### Row Level Security (RLS)
- **Disabled** for Web3 apps where users authenticate with wallets
- All users appear as "anon" to Supabase
- Security handled by client-side encryption + blockchain verification

### Storage Policies
- `secure-files` bucket created for encrypted file storage
- Anon users can upload/download (files are encrypted)
- Policies allow necessary operations for Web3 authentication

### Permissions
- `anon` and `authenticated` users have full access to tables
- Security comes from encryption, not database-level restrictions
- Blockchain provides access control verification

## ⚠️ Important Notes

### Execution Order
**CRITICAL**: Always run `supabase-schema.sql` FIRST, then `supabase-folders-schema.sql`

The folder schema extends the core schema and depends on:
- Existing `files` table (adds `folder_id` column)
- Existing `update_updated_at_column()` function
- Existing permission grants

### Web3 Compatibility
Both schemas are designed for Web3 applications where:
- Users authenticate with crypto wallets (not Supabase Auth)
- All users appear as "anon" to Supabase
- Security comes from client-side encryption
- Blockchain provides access control

### Storage Bucket
The core schema creates a `secure-files` storage bucket. Ensure this bucket exists in your Supabase Storage section after running the schema.

## 🔍 Troubleshooting

### Common Issues

**Error: Table already exists**
- Safe to ignore if re-running schema
- Use `CREATE TABLE IF NOT EXISTS` (already in schemas)

**Error: Function already exists**  
- Schemas use `CREATE OR REPLACE FUNCTION` to handle this
- Safe to re-run schemas multiple times

**Error: Permission denied**
- Ensure you're running as database owner/admin
- Check that anon permissions are granted correctly

**Missing folder_id column**
- Ensure core schema ran successfully first
- Check that `ALTER TABLE files ADD COLUMN folder_id` executed

### Verification Queries

Check tables exist:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('files', 'file_access', 'folders', 'folder_access');
```

Check folder_id column exists:
```sql
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'files' AND column_name = 'folder_id';
```

Check functions exist:
```sql
SELECT routine_name FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name LIKE '%folder%' OR routine_name LIKE '%file%';
```

## 📞 Support

If you encounter issues:
1. Check Supabase logs for detailed error messages
2. Verify you have admin permissions on the database
3. Ensure both schema files are complete and unmodified
4. Try running schemas in a fresh Supabase project to isolate issues

---

**Success Indicator**: After both schemas run successfully, you should be able to create folders, upload files to folders, and share both files and folders with other users.
