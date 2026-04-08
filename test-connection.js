require('dotenv').config();
const { supabase } = require('./src/config/clients');
const { notion } = require('./src/config/clients');

async function testConnections() {
  console.log('🚀 Starting Connection Test...\n');

  // 1. Test Supabase
  console.log('🔍 Testing Supabase connection...');
  try {
    const { data, error } = await supabase.from('bot_logs').select('*').limit(1);
    if (error) throw error;
    console.log('✅ Supabase connection: SUCCESS');
  } catch (error) {
    console.error('❌ Supabase connection: FAILED');
    console.error('   Error:', error.message);
  }

  console.log('\n-----------------------------------\n');

  // 2. Test Notion
  console.log('🔍 Testing Notion connection...');
  try {
    // Notion testing typically requires a database ID or page ID
    const databaseId = process.env.NOTION_DATABASE_ID;
    if (!databaseId) {
      throw new Error('NOTION_DATABASE_ID is not defined in .env');
    }

    const response = await notion.databases.retrieve({ database_id: databaseId });
    console.log('✅ Notion connection: SUCCESS');
    console.log(`   Database Title: ${response.title[0]?.plain_text || 'No title'}`);
  } catch (error) {
    console.error('❌ Notion connection: FAILED');
    console.error('   Error:', error.message);
  }

  console.log('\n🚀 Test Completed.');
}

testConnections();
