/**
 * constants.js
 * 
 * This file contains all the constants used throughout the Event Reminder App.
 */

// Event Categories
export const EVENT_CATEGORIES = [
  'All',
  'Birthday',
  'Meeting',
  'Work',
  'Personal'
];

// Category Colors for UI
export const CATEGORY_COLORS = {
  Birthday: '#FF6B6B',
  Meeting: '#4ECDC4',
  Work: '#45B7D1',
  Personal: '#96CEB4',
  All: '#6C5CE7'
};

// Category Icons
export const CATEGORY_ICONS = {
  Birthday: 'gift-outline',
  Meeting: 'people-outline',
  Work: 'briefcase-outline',
  Personal: 'person-outline',
  All: 'apps-outline'
};

// Date and Time Formats
export const DATE_FORMAT = 'YYYY-MM-DD';
export const TIME_FORMAT = 'HH:mm';
export const DISPLAY_DATE_FORMAT = 'MMM DD, YYYY';
export const DISPLAY_TIME_FORMAT = 'h:mm A';

// Screen Names for Navigation
export const SCREEN_NAMES = {
  HOME: 'Home',
  ADD_EVENT: 'AddEvent',
  EDIT_EVENT: 'EditEvent',
  EVENT_DETAILS: 'EventDetails',
  SETTINGS: 'Settings'
};

// Tab Names
export const TAB_NAMES = {
  EVENTS: 'Events',
  ADD: 'Add',
  SETTINGS: 'Settings'
};