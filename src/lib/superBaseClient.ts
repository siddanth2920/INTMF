import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://zshaplzjyhgrbbltwpwe.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzaGFwbHpqeWhncmJibHR3cHdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4NDEwOTcsImV4cCI6MjA3NzQxNzA5N30.apVsiOtY1IrcivH5_iDphRev0G1sD65dxgG6f68a2q8";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
