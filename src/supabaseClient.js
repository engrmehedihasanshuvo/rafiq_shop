import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://beudvorjrkijktdxennz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJldWR2b3Jqcmtpamt0ZHhlbm56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY1OTMwOTAsImV4cCI6MjA4MjE2OTA5MH0.o4aNBl3MY1cQEChVe-VQ898rCbv7QG4UaLaFEj2miig';

const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJldWR2b3Jqcmtpamt0ZHhlbm56Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU5MzA5MCwiZXhwIjoyMDgyMTY5MDkwfQ.503rvp_RzKoAFEmy1ZmTsSSRu3IrAnXLs17tHaRm41k';

const publishableKey = "sb_publishable_-Ph5M4QYjGyuC8k3kNtSHQ_NsX2_KIn";
const secretKey = "sb_secret_kTu686Bu4IoqwClzh2Kd9w_YJGK72Uq";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Check Supabase connection (for use in App.tsx)
export async function checkSupabaseConnection() {
  try {
    // Check connection by selecting from the n8n_chat_histories table
    const { data, error } = await supabase.from('n8n_chat_histories').select('id').limit(1);
    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// Fetch conversations with search, sort, pagination, and report filter
export async function fetchConversations({ page = 1, pageSize = 20 } = {}) {
  // Fetch up to 20 rows (server-side pagination)
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await supabase
    .from('n8n_chat_histories')
    .select('*', { count: 'exact' })
    .range(from, to);
  if (error) {
    console.error('Supabase error:', error.message || error);
  }
  return { data, error, count };
}

// Fetch report stats for quick summary
export async function fetchConversationStats() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const stats = [];
  // Daily
  let { count: dailyCount } = await supabase
    .from('n8n_chat_histories')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', today.toISOString());
  stats.push({ label: 'Today', count: dailyCount || 0 });
  // Yesterday
  let { count: yestCount } = await supabase
    .from('n8n_chat_histories')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', yesterday.toISOString())
    .lt('created_at', today.toISOString());
  stats.push({ label: 'Yesterday', count: yestCount || 0 });
  // Weekly
  let { count: weekCount } = await supabase
    .from('n8n_chat_histories')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', weekStart.toISOString());
  stats.push({ label: 'This Week', count: weekCount || 0 });
  // Monthly
  let { count: monthCount } = await supabase
    .from('n8n_chat_histories')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', monthStart.toISOString());
  stats.push({ label: 'This Month', count: monthCount || 0 });
  return stats;
}
