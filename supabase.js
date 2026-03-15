import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = "https://sgeznodasgdvzweetowo.supabase.co"
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnZXpub2Rhc2dkdnp3ZWV0b3dvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0ODUzOTUsImV4cCI6MjA4OTA2MTM5NX0.LWoQgcPTU_kgnCK2k5lToqw95-Hwcy4-eWiZp1cju3c"

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
