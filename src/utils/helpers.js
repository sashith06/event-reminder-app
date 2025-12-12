/**
 * helpers.js
 * 
 * This file contains helper functions used throughout the Event Reminder App.
 */

/**
 * Format date to display format
 * @param {string} dateString - Date string in YYYY-MM-DD format
 * @returns {string} Formatted date string
 */
export const formatDate = (dateString) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (error) {
    return dateString;
  }
};

/**
 * Format time to display format
 * @param {string} timeString - Time string in HH:mm format
 * @returns {string} Formatted time string
 */
export const formatTime = (timeString) => {
  try {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours, 10));
    date.setMinutes(parseInt(minutes, 10));
    
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  } catch (error) {
    return timeString;
  }
};

/**
 * Get time until event in human readable format
 * @param {string} eventDate - Event date string
 * @param {string} eventTime - Event time string
 * @returns {string} Time until event
 */
export const getTimeUntilEvent = (eventDate, eventTime) => {
  try {
    const eventDateTime = new Date(eventDate + 'T' + eventTime);
    const now = new Date();
    const diffMs = eventDateTime - now;
    
    if (diffMs < 0) {
      return 'Past event';
    }
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) {
      return `In ${diffDays} day${diffDays > 1 ? 's' : ''}`;
    } else if (diffHours > 0) {
      return `In ${diffHours} hour${diffHours > 1 ? 's' : ''}`;
    } else {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return `In ${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
    }
  } catch (error) {
    return 'Unknown';
  }
};

/**
 * Check if event is today
 * @param {string} eventDate - Event date string
 * @returns {boolean} True if event is today
 */
export const isToday = (eventDate) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    return eventDate === today;
  } catch (error) {
    return false;
  }
};

/**
 * Check if event is tomorrow
 * @param {string} eventDate - Event date string
 * @returns {boolean} True if event is tomorrow
 */
export const isTomorrow = (eventDate) => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    return eventDate === tomorrowStr;
  } catch (error) {
    return false;
  }
};

/**
 * Get current date in YYYY-MM-DD format
 * @returns {string} Current date string
 */
export const getCurrentDate = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Get current time in HH:mm format
 * @returns {string} Current time string
 */
export const getCurrentTime = () => {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

/**
 * Validate event data
 * @param {Object} eventData - Event data object
 * @returns {Object} Validation result with isValid and errors
 */
export const validateEventData = (eventData) => {
  const errors = [];
  
  if (!eventData.title || eventData.title.trim().length === 0) {
    errors.push('Title is required');
  }
  
  if (!eventData.date) {
    errors.push('Date is required');
  }
  
  if (!eventData.time) {
    errors.push('Time is required');
  }
  
  if (!eventData.category) {
    errors.push('Category is required');
  }
  
  // Check if date and time are in the future (optional warning)
  if (eventData.date && eventData.time) {
    const eventDateTime = new Date(eventData.date + 'T' + eventData.time);
    const now = new Date();
    
    if (eventDateTime <= now) {
      errors.push('Event date and time should be in the future');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Sort events by date and time
 * @param {Array} events - Array of event objects
 * @returns {Array} Sorted events array
 */
export const sortEventsByDateTime = (events) => {
  return events.sort((a, b) => {
    const dateTimeA = new Date(a.date + 'T' + a.time);
    const dateTimeB = new Date(b.date + 'T' + b.time);
    return dateTimeA - dateTimeB;
  });
};