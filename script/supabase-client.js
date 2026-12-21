// Conexões supabase

// URL do projeto
const SUPABASE_URL = 'https://bdlxmeaamjgeojcaoclg.supabase.co';

// Chave pública
const SUPABASE_KEY = 'sb_publishable_CoLkbuSyGOYNev5vDmSYbA_pIUXU1Rs';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);