import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// Initialize Supabase Client using Inazi Coffee environment configuration
const supabaseUrl = 'https://chwsxftbfxwthtlvdvqn.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNod3N4ZnRiZnh3dGh0bHZkdnFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwMDEzMTMsImV4cCI6MjA4OTU3NzMxM30.UsUnYstIoUBSwNm7PkLO0ywoKIec5lrALlBruaCMXkw'

export const supabase = createClient(supabaseUrl, supabaseKey)
