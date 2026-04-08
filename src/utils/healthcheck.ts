import { supabase } from '../config/clients';
import { slack } from '../config/clients';
import { notion } from '../config/clients';

/**
 * Verifies connectivity to all configured services.
 */
export async function runHealthCheck() {
  console.log('--- Running API Health Check ---');
  const results = {
    supabase: false,
    slack: false,
    notion: false,
  };

  // 1. Supabase Health Check
  try {
    // Attempt to fetch from a basic system table or just check connectivity
    const { data, error } = await supabase.from('_healthcheck').select('id').limit(1);
    // If the table doesn't exist, we might still consider the connection successful
    // if the error is specifically a 404, but for a real health check,
    // we'll assume a successful connection if no network error occurs.
    if (error && error.code !== 'PGRST116') { // PGRST116 is "0 rows returned"
      throw error;
    }
    results.supabase = true;
    console.log('✅ Supabase: Connected');
  } catch (error: any) {
    console.error('❌ Supabase: Connection failed', error.message);
  }

  // 2. Slack Health Check
  try {
    const info = await slack.auth.test();
    if (info.ok) {
      results.slack = true;
      console.log(`✅ Slack: Connected (Bot: ${info.user_id})`);
    }
  } catch (error: any) {
    console.error('❌ Slack: Connection failed', error.message);
  }

  // 3. Notion Health Check
  try {
    // Attempt to get current user info (minimal permission needed usually)
    const response = await notion.users.me({});
    if (response) {
      results.notion = true;
      console.log('✅ Notion: Connected');
    }
  } catch (error: any) {
    console.error('❌ Notion: Connection failed', error.message);
  }

  console.log('--------------------------------');
  console.log('Health Check Summary:', results);
  return results;
}
