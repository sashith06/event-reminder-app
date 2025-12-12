/**
 * StorageService.js
 * 
 * This service handles all AsyncStorage operations for the Event Reminder App.
 * It provides methods to save, load, update, and delete events locally on the device.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const EVENTS_KEY = '@EventReminderApp:events';

/**
 * Generate a unique ID for new events
 * @returns {string} Unique event ID
 */
const generateEventId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

/**
 * Save all events to AsyncStorage
 * @param {Array} events - Array of event objects
 * @returns {Promise<boolean>} Success status
 */
export const saveEvents = async (events) => {
  try {
    const jsonValue = JSON.stringify(events);
    await AsyncStorage.setItem(EVENTS_KEY, jsonValue);
    return true;
  } catch (error) {
    console.error('Error saving events:', error);
    return false;
  }
};

/**
 * Load all events from AsyncStorage
 * @returns {Promise<Array>} Array of event objects
 */
export const loadEvents = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(EVENTS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (error) {
    console.error('Error loading events:', error);
    return [];
  }
};

/**
 * Add a new event
 * @param {Object} eventData - Event data object
 * @returns {Promise<Object|null>} Created event object or null if failed
 */
export const addEvent = async (eventData) => {
  try {
    const events = await loadEvents();
    const newEvent = {
      id: generateEventId(),
      ...eventData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    events.push(newEvent);
    const success = await saveEvents(events);
    
    return success ? newEvent : null;
  } catch (error) {
    console.error('Error adding event:', error);
    return null;
  }
};

/**
 * Update an existing event
 * @param {string} eventId - ID of the event to update
 * @param {Object} updatedData - Updated event data
 * @returns {Promise<Object|null>} Updated event object or null if failed
 */
export const updateEvent = async (eventId, updatedData) => {
  try {
    const events = await loadEvents();
    const eventIndex = events.findIndex(event => event.id === eventId);
    
    if (eventIndex === -1) {
      console.error('Event not found');
      return null;
    }
    
    events[eventIndex] = {
      ...events[eventIndex],
      ...updatedData,
      updatedAt: new Date().toISOString(),
    };
    
    const success = await saveEvents(events);
    return success ? events[eventIndex] : null;
  } catch (error) {
    console.error('Error updating event:', error);
    return null;
  }
};

/**
 * Delete an event
 * @param {string} eventId - ID of the event to delete
 * @returns {Promise<boolean>} Success status
 */
export const deleteEvent = async (eventId) => {
  try {
    const events = await loadEvents();
    const filteredEvents = events.filter(event => event.id !== eventId);
    
    if (filteredEvents.length === events.length) {
      console.error('Event not found');
      return false;
    }
    
    return await saveEvents(filteredEvents);
  } catch (error) {
    console.error('Error deleting event:', error);
    return false;
  }
};

/**
 * Get a single event by ID
 * @param {string} eventId - ID of the event
 * @returns {Promise<Object|null>} Event object or null if not found
 */
export const getEventById = async (eventId) => {
  try {
    const events = await loadEvents();
    return events.find(event => event.id === eventId) || null;
  } catch (error) {
    console.error('Error getting event by ID:', error);
    return null;
  }
};

/**
 * Get events filtered by category
 * @param {string} category - Category to filter by
 * @returns {Promise<Array>} Array of filtered events
 */
export const getEventsByCategory = async (category) => {
  try {
    const events = await loadEvents();
    return category === 'All' 
      ? events 
      : events.filter(event => event.category === category);
  } catch (error) {
    console.error('Error getting events by category:', error);
    return [];
  }
};

/**
 * Get upcoming events (sorted by date)
 * @returns {Promise<Array>} Array of upcoming events
 */
export const getUpcomingEvents = async () => {
  try {
    const events = await loadEvents();
    const now = new Date();
    
    return events
      .filter(event => new Date(event.date + 'T' + event.time) > now)
      .sort((a, b) => new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time));
  } catch (error) {
    console.error('Error getting upcoming events:', error);
    return [];
  }
};

/**
 * Clear all events (for testing purposes)
 * @returns {Promise<boolean>} Success status
 */
export const clearAllEvents = async () => {
  try {
    await AsyncStorage.removeItem(EVENTS_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing all events:', error);
    return false;
  }
};