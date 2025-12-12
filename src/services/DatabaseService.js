/**
 * DatabaseService.js
 * 
 * SQLite database service for the Event Reminder App.
 * Handles all database operations including table creation, CRUD operations,
 * and data migration from AsyncStorage.
 */

import * as SQLite from 'expo-sqlite';

// Database configuration
const DATABASE_NAME = 'EventReminder.db';
const DATABASE_VERSION = 1;

// Table names
const TABLES = {
  EVENTS: 'events',
  CATEGORIES: 'categories',
  SETTINGS: 'app_settings'
};

// Database instance
let db = null;

/**
 * Initialize database and create tables
 * @returns {Promise<boolean>} Success status
 */
export const initializeDatabase = async () => {
  try {
    console.log('🗄️ Initializing SQLite database...');
    
    // Try the new API first, fall back to legacy if it fails
    try {
      db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      console.log('📁 Database opened with new API');
    } catch (newApiError) {
      console.log('⚠️ New API failed, trying legacy API...');
      db = SQLite.openDatabase(DATABASE_NAME);
      console.log('📁 Database opened with legacy API');
    }
    
    // Create tables
    await createTables();
    
    // Insert default categories if they don't exist
    await insertDefaultCategories();
    
    console.log('✅ Database initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    return false;
  }
};

/**
 * Create database tables
 */
const createTables = async () => {
  try {
    console.log('📋 Creating database tables...');
    
    const createEventsTable = `
      CREATE TABLE IF NOT EXISTS ${TABLES.EVENTS} (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        category TEXT NOT NULL,
        notification_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        is_completed INTEGER DEFAULT 0,
        priority INTEGER DEFAULT 1
      );
    `;
    
    // Check if we're using new or legacy API
    if (db.execAsync) {
      await db.execAsync(createEventsTable);
    } else {
      // Legacy API
      return new Promise((resolve, reject) => {
        db.transaction(
          (tx) => {
            tx.executeSql(createEventsTable, [], () => {
              resolve();
            }, (_, error) => {
              reject(error);
            });
          },
          (error) => reject(error)
        );
      });
    }

    // Create categories table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS ${TABLES.CATEGORIES} (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        color TEXT NOT NULL,
        icon TEXT NOT NULL,
        is_default INTEGER DEFAULT 0,
        created_at TEXT NOT NULL
      );
    `);

    // Create app settings table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS ${TABLES.SETTINGS} (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);

    // Create indexes for better performance
    await db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_events_date ON ${TABLES.EVENTS} (date, time);
    `);
    
    await db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_events_category ON ${TABLES.EVENTS} (category);
    `);
    
    console.log('✅ Database tables created successfully');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  }
};

/**
 * Insert default categories
 */
const insertDefaultCategories = async () => {
  try {
    console.log('📂 Inserting default categories...');
    
    const defaultCategories = [
      { name: 'Birthday', color: '#FF6B6B', icon: 'gift-outline' },
      { name: 'Meeting', color: '#4ECDC4', icon: 'people-outline' },
      { name: 'Work', color: '#45B7D1', icon: 'briefcase-outline' },
      { name: 'Personal', color: '#96CEB4', icon: 'person-outline' }
    ];

    for (const category of defaultCategories) {
      await db.runAsync(
        `INSERT OR IGNORE INTO ${TABLES.CATEGORIES} (name, color, icon, is_default, created_at) VALUES (?, ?, ?, ?, ?)`,
        [category.name, category.color, category.icon, 1, new Date().toISOString()]
      );
    }
    
    console.log('✅ Default categories inserted successfully');
  } catch (error) {
    console.error('❌ Error inserting default categories:', error);
    throw error;
  }
};

/**
 * Generate unique ID for events
 * @returns {string} Unique ID
 */
const generateEventId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

/**
 * Add a new event to the database
 * @param {Object} eventData - Event data object
 * @returns {Promise<Object|null>} Created event or null if failed
 */
export const addEvent = async (eventData) => {
  if (!db) {
    console.error('Database not initialized');
    return null;
  }

  try {
    const eventId = generateEventId();
    const now = new Date().toISOString();
    
    const newEvent = {
      id: eventId,
      title: eventData.title,
      description: eventData.description || '',
      date: eventData.date,
      time: eventData.time,
      category: eventData.category,
      notification_id: eventData.notificationId || null,
      created_at: now,
      updated_at: now,
      is_completed: 0,
      priority: eventData.priority || 1
    };

    await db.runAsync(
      `INSERT INTO ${TABLES.EVENTS} 
       (id, title, description, date, time, category, notification_id, created_at, updated_at, is_completed, priority) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newEvent.id,
        newEvent.title,
        newEvent.description,
        newEvent.date,
        newEvent.time,
        newEvent.category,
        newEvent.notification_id,
        newEvent.created_at,
        newEvent.updated_at,
        newEvent.is_completed,
        newEvent.priority
      ]
    );

    console.log('✅ Event added to database:', newEvent.title);
    return newEvent;
  } catch (error) {
    console.error('❌ Error adding event:', error);
    return null;
  }
};

/**
 * Get all events from database
 * @returns {Promise<Array>} Array of events
 */
export const loadEvents = async () => {
  if (!db) {
    console.error('Database not initialized');
    return [];
  }

  try {
    const result = await db.getAllAsync(
      `SELECT * FROM ${TABLES.EVENTS} ORDER BY date ASC, time ASC`
    );

    const events = result.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      date: row.date,
      time: row.time,
      category: row.category,
      notificationId: row.notification_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      isCompleted: row.is_completed === 1,
      priority: row.priority
    }));

    console.log(`📚 Loaded ${events.length} events from database`);
    return events;
  } catch (error) {
    console.error('❌ Error loading events:', error);
    return [];
  }
};

/**
 * Update an existing event
 * @param {string} eventId - Event ID
 * @param {Object} updatedData - Updated event data
 * @returns {Promise<Object|null>} Updated event or null if failed
 */
export const updateEvent = async (eventId, updatedData) => {
  if (!db) {
    console.error('Database not initialized');
    return null;
  }

  try {
    const updatedAt = new Date().toISOString();
    
    // First, get the current event
    const currentEvent = await db.getFirstAsync(
      `SELECT * FROM ${TABLES.EVENTS} WHERE id = ?`,
      [eventId]
    );
    
    if (!currentEvent) {
      console.error('Event not found');
      return null;
    }
    
    // Merge current data with updates
    const updatedEvent = {
      title: updatedData.title || currentEvent.title,
      description: updatedData.description !== undefined ? updatedData.description : currentEvent.description,
      date: updatedData.date || currentEvent.date,
      time: updatedData.time || currentEvent.time,
      category: updatedData.category || currentEvent.category,
      notification_id: updatedData.notificationId !== undefined ? updatedData.notificationId : currentEvent.notification_id,
      is_completed: updatedData.isCompleted !== undefined ? (updatedData.isCompleted ? 1 : 0) : currentEvent.is_completed,
      priority: updatedData.priority !== undefined ? updatedData.priority : currentEvent.priority,
      updated_at: updatedAt
    };
    
    // Update the event
    const result = await db.runAsync(
      `UPDATE ${TABLES.EVENTS} 
       SET title = ?, description = ?, date = ?, time = ?, category = ?, 
           notification_id = ?, is_completed = ?, priority = ?, updated_at = ?
       WHERE id = ?`,
      [
        updatedEvent.title,
        updatedEvent.description,
        updatedEvent.date,
        updatedEvent.time,
        updatedEvent.category,
        updatedEvent.notification_id,
        updatedEvent.is_completed,
        updatedEvent.priority,
        updatedEvent.updated_at,
        eventId
      ]
    );

    if (result.changes > 0) {
      console.log('✅ Event updated in database:', updatedEvent.title);
      return {
        id: eventId,
        title: updatedEvent.title,
        description: updatedEvent.description,
        date: updatedEvent.date,
        time: updatedEvent.time,
        category: updatedEvent.category,
        notificationId: updatedEvent.notification_id,
        createdAt: currentEvent.created_at,
        updatedAt: updatedEvent.updated_at,
        isCompleted: updatedEvent.is_completed === 1,
        priority: updatedEvent.priority
      };
    } else {
      console.error('No rows affected during update');
      return null;
    }
  } catch (error) {
    console.error('❌ Error in updateEvent:', error);
    return null;
  }
};

/**
 * Delete an event from database
 * @param {string} eventId - Event ID
 * @returns {Promise<boolean>} Success status
 */
export const deleteEvent = async (eventId) => {
  if (!db) {
    console.error('Database not initialized');
    return false;
  }

  try {
    const result = await db.runAsync(
      `DELETE FROM ${TABLES.EVENTS} WHERE id = ?`,
      [eventId]
    );

    if (result.changes > 0) {
      console.log('🗑️ Event deleted from database');
      return true;
    } else {
      console.log('❌ Event not found for deletion');
      return false;
    }
  } catch (error) {
    console.error('❌ Error deleting event:', error);
    return false;
  }
};

/**
 * Get event by ID
 * @param {string} eventId - Event ID
 * @returns {Promise<Object|null>} Event object or null
 */
export const getEventById = async (eventId) => {
  if (!db) {
    console.error('Database not initialized');
    return null;
  }

  try {
    const result = await db.getFirstAsync(
      `SELECT * FROM ${TABLES.EVENTS} WHERE id = ?`,
      [eventId]
    );

    if (result) {
      return {
        id: result.id,
        title: result.title,
        description: result.description,
        date: result.date,
        time: result.time,
        category: result.category,
        notificationId: result.notification_id,
        createdAt: result.created_at,
        updatedAt: result.updated_at,
        isCompleted: result.is_completed === 1,
        priority: result.priority
      };
    }
    return null;
  } catch (error) {
    console.error('❌ Error getting event by ID:', error);
    return null;
  }
};

/**
 * Get events by category
 * @param {string} category - Category name
 * @returns {Promise<Array>} Array of events
 */
export const getEventsByCategory = async (category) => {
  if (!db) {
    console.error('Database not initialized');
    return [];
  }

  try {
    const query = category === 'All' 
      ? `SELECT * FROM ${TABLES.EVENTS} ORDER BY date ASC, time ASC`
      : `SELECT * FROM ${TABLES.EVENTS} WHERE category = ? ORDER BY date ASC, time ASC`;
    
    const params = category === 'All' ? [] : [category];
    
    const result = await db.getAllAsync(query, params);

    const events = result.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      date: row.date,
      time: row.time,
      category: row.category,
      notificationId: row.notification_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      isCompleted: row.is_completed === 1,
      priority: row.priority
    }));

    return events;
  } catch (error) {
    console.error('❌ Error getting events by category:', error);
    return [];
  }
};

/**
 * Get upcoming events
 * @returns {Promise<Array>} Array of upcoming events
 */
export const getUpcomingEvents = async () => {
  if (!db) {
    console.error('Database not initialized');
    return [];
  }

  try {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().split(' ')[0].substr(0, 5);

    const rows = await db.getAllAsync(
      `SELECT * FROM ${TABLES.EVENTS} 
       WHERE (date > ? OR (date = ? AND time > ?))
       ORDER BY date ASC, time ASC`,
      [currentDate, currentDate, currentTime]
    );

    const events = rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      date: row.date,
      time: row.time,
      category: row.category,
      notificationId: row.notification_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      isCompleted: row.is_completed === 1,
      priority: row.priority
    }));

    console.log('✅ Loaded upcoming events from database:', events.length);
    return events;
  } catch (error) {
    console.error('❌ Error getting upcoming events:', error);
    return [];
  }
};

/**
 * Clear all events from database
 * @returns {Promise<boolean>} Success status
 */
export const clearAllEvents = async () => {
  if (!db) {
    console.error('Database not initialized');
    return false;
  }

  try {
    const result = await db.runAsync(`DELETE FROM ${TABLES.EVENTS}`);
    console.log(`🗑️ Cleared ${result.changes} events from database`);
    return true;
  } catch (error) {
    console.error('❌ Error clearing events:', error);
    return false;
  }
};

/**
 * Get database statistics
 * @returns {Promise<Object>} Database stats
 */
export const getDatabaseStats = async () => {
  if (!db) {
    console.error('Database not initialized');
    return { totalEvents: 0, upcomingEvents: 0, completedEvents: 0 };
  }

  try {
    // Get total events
    const totalResult = await db.getFirstAsync(
      `SELECT COUNT(*) as total FROM ${TABLES.EVENTS}`
    );
    const totalEvents = totalResult.total;
    
    // Get upcoming events
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().split(' ')[0].substr(0, 5);
    
    const upcomingResult = await db.getFirstAsync(
      `SELECT COUNT(*) as upcoming FROM ${TABLES.EVENTS} 
       WHERE (date > ? OR (date = ? AND time > ?))`,
      [currentDate, currentDate, currentTime]
    );
    const upcomingEvents = upcomingResult.upcoming;
    
    // Get completed events
    const completedResult = await db.getFirstAsync(
      `SELECT COUNT(*) as completed FROM ${TABLES.EVENTS} WHERE is_completed = 1`
    );
    const completedEvents = completedResult.completed;
    
    console.log('✅ Database stats retrieved:', { totalEvents, upcomingEvents, completedEvents });
    return {
      totalEvents,
      upcomingEvents,
      completedEvents
    };
  } catch (error) {
    console.error('❌ Error getting database stats:', error);
    return { totalEvents: 0, upcomingEvents: 0, completedEvents: 0 };
  }
};

/**
 * Export database data (for backup)
 * @returns {Promise<Object>} Database export data
 */
export const exportDatabaseData = async () => {
  try {
    const events = await loadEvents();
    return {
      events,
      exportDate: new Date().toISOString(),
      version: DATABASE_VERSION
    };
  } catch (error) {
    console.error('Error exporting database data:', error);
    return null;
  }
};

/**
 * Get database information for debugging
 * @returns {Promise<Object>} Database information
 */
export const getDatabaseInfo = async () => {
  if (!db) {
    return { error: 'Database not initialized' };
  }

  try {
    // Get table information
    const tables = await db.getAllAsync(
      "SELECT name FROM sqlite_master WHERE type='table'"
    );

    // Get events table schema
    const eventsSchema = await db.getAllAsync(
      `PRAGMA table_info(${TABLES.EVENTS})`
    );

    // Get sample events
    const sampleEvents = await db.getAllAsync(
      `SELECT * FROM ${TABLES.EVENTS} LIMIT 5`
    );

    // Get categories
    const categories = await db.getAllAsync(
      `SELECT * FROM ${TABLES.CATEGORIES}`
    );

    return {
      databaseName: DATABASE_NAME,
      tables: tables.map(t => t.name),
      eventsSchema,
      sampleEvents,
      categories,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('❌ Error getting database info:', error);
    return { error: error.message };
  }
};

/**
 * Execute raw SQL query (for debugging)
 * @param {string} query - SQL query to execute
 * @returns {Promise<Array>} Query results
 */
export const executeRawQuery = async (query) => {
  if (!db) {
    throw new Error('Database not initialized');
  }

  try {
    console.log('🔍 Executing query:', query);
    const result = await db.getAllAsync(query);
    console.log('📊 Query result:', result);
    return result;
  } catch (error) {
    console.error('❌ Error executing query:', error);
    throw error;
  }
};