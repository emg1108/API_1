import 'dotenv/config';
import { supabase, notion, slack } from './src/config/clients';

async function testConnections() {
  console.log('🚀 Starting Connection Test...\n');

  // 1. Test Supabase
  console.log('🔍 Testing Supabase connection...');
  try {
    const { data, error } = await supabase.from('bot_logs').select('*').limit(1);
    if (error) throw error;
    console.log('✅ Supabase connection: SUCCESS');
    console.log(`   Retrieved ${data?.length || 0} rows.`);
  } catch (error: any) {
    console.error('❌ Supabase connection: FAILED');
    console.error('   Error:', error.message);
  }

  console.log('\n-----------------------------------\n');

  // 2. Test Notion
  console.log('🔍 Testing Notion connection...');
  try {
    const databaseId = process.env.NOTION_DATABASE_ID;
    if (!databaseId) {
      throw new Error('NOTION_DATABASE_ID is not defined in .env');
    }

    const response = await notion.databases.retrieve({ database_id: databaseId });
    console.log('✅ Notion connection: SUCCESS');
    // @ts-ignore
    console.log(`   Database Title: ${response.title?.[0]?.plain_text || 'No title'}`);
  } catch (error: any) {
    console.error('❌ Notion connection: FAILED');
    console.error('   Error:', error.message);
  }

  console.log('\n-----------------------------------\n');

  // 3. Test Slack
  console.log('🔍 Testing Slack connection...');
  try {
    // auth.test는 가장 기본적인 연결 확인 메서드입니다.
    const result = await slack.auth.test();
    console.log('✅ Slack connection: SUCCESS');
    console.log(`   Bot Name: ${result.bot_id || result.user}`);
  } catch (error: any) {
    console.error('❌ Slack connection: FAILED');
    console.error('   Error:', error.message);
  }

  console.log('\n🚀 Test Completed.');
}

testConnections();
