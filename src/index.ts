import { config } from './config/clients';
import { runHealthCheck } from './utils/healthcheck';
import { notionService } from './services/NotionService';
import { slackService } from './services/SlackService';
import { supabaseService } from './services/SupabaseService';

async function startApp() {
  console.log('🚀 Starting API Automation Bot...');

  try {
    // 1. Run Health Checks
    console.log('🔍 Performing initial health checks...');
    const healthStatus = await runHealthCheck();

    if (!healthStatus.supabase || !healthStatus.slack || !healthStatus.notion) {
      console.warn('⚠️ Warning: Some services are not reachable. The bot may not function correctly.');
    } else {
      console.log('✨ All systems operational!');
    }

    // 2. Application Logic Loop
    console.log('🤖 Bot is now active. Running recurring tasks every 1 hour...');

    const interval = 60 * 60 * 1000; // 1 hour

    // Immediate first run
    await performAutomatedTasks();

    setInterval(async () => {
      console.log(`\n🕒 [${new Date().toISOString()}] Starting scheduled task run...`);
      await performAutomatedTasks();
    }, interval);

  } catch (error) {
    console.error('💥 Fatal error during startup:', error);
    process.exit(1);
  }
}

/**
 * The core automation logic.
 * Uses service layer to perform tasks with individual error handling.
 */
async function performAutomatedTasks() {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] Executing automation task...`);

  // 1. Heartbeat Task (Slack + Supabase)
  try {
    console.log('--- Task: Heartbeat ---');

    // Log heartbeat to Supabase
    await supabaseService.insert('bot_logs', {
      event: 'heartbeat',
      timestamp: timestamp
    });

    // Send heartbeat to Slack
    if (config.slackBotToken && config.slackChannelId) {
      await slackService.postNotification(config.slackChannelId, `🤖 Automation Bot Heartbeat: All systems operational at ${timestamp}.`);
    }

    console.log('✅ Heartbeat task completed.');
  } catch (error) {
    console.error('❌ Heartbeat task failed:', error);
  }

  // 2. Notion to Slack Sync Task
  try {
    console.log('--- Task: Notion to Slack Sync ---');

    if (!config.notionDatabaseId) {
      throw new Error('NOTION_DATABASE_ID is not configured in .env');
    }

    // 1. Fetch pages from Notion
    const pages = await notionService.queryDatabase(config.notionDatabaseId);
    console.log(`Found ${pages.length} pages in Notion.`);

    if (pages.length > 0 && config.slackChannelId) {
      // 2. Build a summary message
      const summary = pages.map(page => {
        let title = 'Untitled';
        if ('properties' in page && page.properties && (page.properties as any).Name) {
          title = (page.properties as any).Name?.title?.[0]?.plain_text || title;
        }
        return `• ${title}`;
      }).join('\n');

      const message = `📋 *Notion Database Sync Update*\nFound *${pages.length}* items in database: \n${summary}`;

      // 3. Send to Slack
      await slackService.postNotification(config.slackChannelId, message);

      console.log('✅ Notion to Slack sync completed.');
    } else if (pages.length === 0) {
      console.log('ℹ️ No pages found in Notion to sync.');
    } else {
      console.log('⚠️ Slack Channel ID is missing. Skipping Notion sync.');
    }

    // 4. Log success to Supabase
    await supabaseService.insert('bot_logs', {
      event: 'notion_sync_success',
      timestamp: timestamp,
      details: { count: pages.length }
    });

  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('❌ Notion sync task failed:', error);

    // Log failure to Supabase
    try {
      await supabaseService.insert('bot_logs', {
        event: 'notion_sync_failure',
        timestamp: timestamp,
        details: { error: errorMsg }
      });
    } catch (logError) {
      console.error('Failed to log error to Supabase:', logError);
    }
  }

  console.log(`[${timestamp}] Automation run finished.\n`);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

startApp();
