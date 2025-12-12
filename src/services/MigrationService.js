/**
 * MigrationService.js
 * 
 * Service to migrate data from AsyncStorage to SQLite database.
 * This helps preserve existing user data when upgrading the app.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeDatabase, addEvent, getDatabaseStats } from './DatabaseService';

const MIGRATION_KEY = '@EventReminderApp:migrated';
const ASYNC_STORAGE_EVENTS_KEY = '@EventReminderApp:events';

/**
 * Check if migration has already been completed
 * @returns {Promise<boolean>} Migration status
 */
const isMigrationCompleted = async () => {
  try {
    const migrated = await AsyncStorage.getItem(MIGRATION_KEY);
    return migrated === 'true';
  } catch (error) {
    console.error('Error checking migration status:', error);
    return false;
  }
};

/**
 * Mark migration as completed
 */
const markMigrationCompleted = async () => {
  try {
    await AsyncStorage.setItem(MIGRATION_KEY, 'true');
    console.log('✅ Migration marked as completed');
  } catch (error) {
    console.error('Error marking migration as completed:', error);
  }
};

/**
 * Load events from AsyncStorage
 * @returns {Promise<Array>} Array of events from AsyncStorage
 */
const loadEventsFromAsyncStorage = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(ASYNC_STORAGE_EVENTS_KEY);
    const events = jsonValue != null ? JSON.parse(jsonValue) : [];
    console.log(`📱 Found ${events.length} events in AsyncStorage`);
    return events;
  } catch (error) {
    console.error('Error loading events from AsyncStorage:', error);
    return [];
  }
};

/**
 * Convert AsyncStorage event format to Database format
 * @param {Object} asyncEvent - Event from AsyncStorage
 * @returns {Object} Event formatted for database
 */
const convertAsyncEventToDbFormat = (asyncEvent) => {
  return {
    title: asyncEvent.title || '',
    description: asyncEvent.description || '',
    date: asyncEvent.date || '',
    time: asyncEvent.time || '',
    category: asyncEvent.category || 'Personal',
    notificationId: asyncEvent.notificationId || null,
    priority: 1 // Default priority
  };
};

/**
 * Migrate events from AsyncStorage to SQLite
 * @returns {Promise<Object>} Migration result
 */
export const migrateEventsToDatabase = async () => {
  try {
    console.log('🔄 Starting data migration from AsyncStorage to SQLite...');
    
    // Check if migration already completed
    const alreadyMigrated = await isMigrationCompleted();
    if (alreadyMigrated) {
      console.log('ℹ️ Migration already completed, skipping...');
      return { success: true, message: 'Migration already completed', eventsImported: 0 };
    }
    
    // Initialize database first
    const dbInitialized = await initializeDatabase();
    if (!dbInitialized) {
      throw new Error('Failed to initialize database');
    }
    
    // Load events from AsyncStorage
    const asyncStorageEvents = await loadEventsFromAsyncStorage();
    
    if (asyncStorageEvents.length === 0) {
      console.log('📭 No events found in AsyncStorage to migrate');
      await markMigrationCompleted();
      return { success: true, message: 'No events to migrate', eventsImported: 0 };
    }
    
    // Migrate each event
    let successCount = 0;
    let errorCount = 0;
    
    for (const asyncEvent of asyncStorageEvents) {
      try {
        // Convert format
        const dbEvent = convertAsyncEventToDbFormat(asyncEvent);
        
        // Add to database
        const result = await addEvent(dbEvent);
        
        if (result) {
          successCount++;
          console.log(`✅ Migrated event: ${dbEvent.title}`);
        } else {
          errorCount++;
          console.log(`❌ Failed to migrate event: ${dbEvent.title}`);
        }
      } catch (error) {
        errorCount++;
        console.error(`❌ Error migrating event:`, error);
      }
    }
    
    // Mark migration as completed
    await markMigrationCompleted();
    
    // Get final database stats
    const stats = await getDatabaseStats();
    
    console.log(`🎉 Migration completed! 
      - Total events in AsyncStorage: ${asyncStorageEvents.length}
      - Successfully migrated: ${successCount}
      - Failed migrations: ${errorCount}
      - Total events in database: ${stats.totalEvents}`);
    
    return {
      success: true,
      message: `Migration completed successfully`,
      eventsImported: successCount,
      eventsFound: asyncStorageEvents.length,
      errors: errorCount,
      databaseStats: stats
    };
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    return {
      success: false,
      message: `Migration failed: ${error.message}`,
      eventsImported: 0
    };
  }
};

/**
 * Clean up AsyncStorage after successful migration (optional)
 * @returns {Promise<boolean>} Success status
 */
export const cleanupAsyncStorageAfterMigration = async () => {
  try {
    console.log('🧹 Cleaning up AsyncStorage after migration...');
    
    // Check if migration was completed
    const migrated = await isMigrationCompleted();
    if (!migrated) {
      console.log('⚠️ Migration not completed, skipping cleanup');
      return false;
    }
    
    // Create backup before cleanup
    const events = await loadEventsFromAsyncStorage();
    if (events.length > 0) {
      const backupKey = `${ASYNC_STORAGE_EVENTS_KEY}_backup_${Date.now()}`;
      await AsyncStorage.setItem(backupKey, JSON.stringify(events));
      console.log(`💾 Created backup at key: ${backupKey}`);
    }
    
    // Remove events from AsyncStorage
    await AsyncStorage.removeItem(ASYNC_STORAGE_EVENTS_KEY);
    console.log('✅ AsyncStorage cleanup completed');
    
    return true;
  } catch (error) {
    console.error('❌ Error during AsyncStorage cleanup:', error);
    return false;
  }
};

/**
 * Force re-migration (for development/testing)
 * @returns {Promise<Object>} Migration result
 */
export const forceMigration = async () => {
  try {
    console.log('🔧 Forcing re-migration...');
    
    // Reset migration flag
    await AsyncStorage.removeItem(MIGRATION_KEY);
    
    // Run migration
    return await migrateEventsToDatabase();
  } catch (error) {
    console.error('❌ Force migration failed:', error);
    return {
      success: false,
      message: `Force migration failed: ${error.message}`,
      eventsImported: 0
    };
  }
};

/**
 * Get migration status and statistics
 * @returns {Promise<Object>} Migration status info
 */
export const getMigrationStatus = async () => {
  try {
    const migrated = await isMigrationCompleted();
    const asyncEvents = await loadEventsFromAsyncStorage();
    const dbStats = await getDatabaseStats();
    
    return {
      migrationCompleted: migrated,
      asyncStorageEvents: asyncEvents.length,
      databaseStats: dbStats,
      needsMigration: !migrated && asyncEvents.length > 0
    };
  } catch (error) {
    console.error('Error getting migration status:', error);
    return {
      migrationCompleted: false,
      asyncStorageEvents: 0,
      databaseStats: { totalEvents: 0, upcomingEvents: 0, completedEvents: 0 },
      needsMigration: false,
      error: error.message
    };
  }
};