/**
 * NotificationService.js
 * 
 * This service handles all push notification operations for the Event Reminder App.
 * It provides methods to schedule, cancel, and manage local notifications using Expo Notifications.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Configure how notifications are handled when the app is running
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Request notification permissions from the user
 * @returns {Promise<boolean>} Permission granted status
 */
export const requestNotificationPermissions = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return false;
    }
    
    // Configure notification channel for Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('event-reminders', {
        name: 'Event Reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
        sound: 'default',
        enableVibrate: true,
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
};

/**
 * Schedule a notification for an event
 * @param {Object} event - Event object containing title, description, date, time
 * @returns {Promise<string|null>} Notification identifier or null if failed
 */
export const scheduleEventNotification = async (event) => {
  try {
    // Combine date and time to create a Date object
    const eventDateTime = new Date(event.date + 'T' + event.time);
    const now = new Date();
    
    // Don't schedule notifications for past events
    if (eventDateTime <= now) {
      console.log('Event is in the past, not scheduling notification');
      return null;
    }
    
    // Schedule notification 15 minutes before the event
    const notificationTime = new Date(eventDateTime.getTime() - 15 * 60 * 1000);
    
    // If notification time is in the past, schedule for event time
    const triggerTime = notificationTime > now ? notificationTime : eventDateTime;
    
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Event Reminder: ${event.title}`,
        body: event.description || `Your event "${event.title}" is starting soon!`,
        data: {
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.date,
          eventTime: event.time,
        },
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.HIGH,
        categoryIdentifier: 'event-reminder',
      },
      trigger: {
        date: triggerTime,
      },
    });
    
    console.log(`Notification scheduled for event "${event.title}" at ${triggerTime.toLocaleString()}`);
    return notificationId;
    
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return null;
  }
};

/**
 * Cancel a scheduled notification
 * @param {string} notificationId - Notification identifier to cancel
 * @returns {Promise<boolean>} Success status
 */
export const cancelEventNotification = async (notificationId) => {
  try {
    if (!notificationId) {
      console.log('No notification ID provided');
      return false;
    }
    
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    console.log(`Notification ${notificationId} cancelled`);
    return true;
  } catch (error) {
    console.error('Error cancelling notification:', error);
    return false;
  }
};

/**
 * Cancel all scheduled notifications
 * @returns {Promise<boolean>} Success status
 */
export const cancelAllNotifications = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('All notifications cancelled');
    return true;
  } catch (error) {
    console.error('Error cancelling all notifications:', error);
    return false;
  }
};

/**
 * Get all scheduled notifications
 * @returns {Promise<Array>} Array of scheduled notifications
 */
export const getScheduledNotifications = async () => {
  try {
    const notifications = await Notifications.getAllScheduledNotificationsAsync();
    return notifications;
  } catch (error) {
    console.error('Error getting scheduled notifications:', error);
    return [];
  }
};

/**
 * Reschedule notification for an updated event
 * @param {Object} event - Updated event object
 * @param {string} oldNotificationId - Previous notification ID to cancel
 * @returns {Promise<string|null>} New notification identifier or null if failed
 */
export const rescheduleEventNotification = async (event, oldNotificationId) => {
  try {
    // Cancel old notification
    if (oldNotificationId) {
      await cancelEventNotification(oldNotificationId);
    }
    
    // Schedule new notification
    return await scheduleEventNotification(event);
  } catch (error) {
    console.error('Error rescheduling notification:', error);
    return null;
  }
};

/**
 * Add notification response listener for handling notification taps
 * @param {Function} callback - Function to call when notification is tapped
 * @returns {Object} Subscription object
 */
export const addNotificationResponseListener = (callback) => {
  return Notifications.addNotificationResponseReceivedListener(callback);
};

/**
 * Add notification received listener for handling notifications while app is running
 * @param {Function} callback - Function to call when notification is received
 * @returns {Object} Subscription object
 */
export const addNotificationReceivedListener = (callback) => {
  return Notifications.addNotificationReceivedListener(callback);
};

/**
 * Format notification categories for iOS
 */
export const configureNotificationCategories = async () => {
  try {
    if (Platform.OS === 'ios') {
      await Notifications.setNotificationCategoryAsync('event-reminder', [
        {
          identifier: 'view',
          buttonTitle: 'View Event',
          options: { foreground: true },
        },
        {
          identifier: 'dismiss',
          buttonTitle: 'Dismiss',
          options: { destructive: true },
        },
      ]);
    }
  } catch (error) {
    console.error('Error configuring notification categories:', error);
  }
};