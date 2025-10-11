-- Fix SQL function conflicts
-- Run this BEFORE running the complete schema

-- Drop existing functions that might conflict
DROP FUNCTION IF EXISTS get_accessible_files(text);
DROP FUNCTION IF EXISTS get_emergency_files_for_responder(text);
DROP FUNCTION IF EXISTS sync_emergency_file_status(integer, integer, text, boolean);

-- Drop existing emergency access table if it exists
DROP TABLE IF EXISTS emergency_file_access CASCADE;

-- Now you can run the complete schema without conflicts
