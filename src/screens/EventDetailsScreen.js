/**
 * EventDetailsScreen.js
 * 
 * Screen that displays detailed information about a specific event.
 * Users can view all event details and navigate to edit the event.
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// Import services
import { deleteEvent } from '../services/DatabaseService';
import { cancelEventNotification } from '../services/LocalNotificationService';

// Import utils
import { 
  formatDate, 
  formatTime, 
  getTimeUntilEvent, 
  isToday, 
  isTomorrow 
} from '../utils/helpers';
import { CATEGORY_COLORS, CATEGORY_ICONS, SCREEN_NAMES } from '../utils/constants';

const EventDetailsScreen = ({ navigation, route }) => {
  const { event } = route.params;
  
  const categoryColor = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Personal;
  const categoryIcon = CATEGORY_ICONS[event.category] || CATEGORY_ICONS.Personal;

  /**
   * Get formatted date with special labels
   */
  const getFormattedDate = () => {
    if (isToday(event.date)) {
      return 'Today';
    } else if (isTomorrow(event.date)) {
      return 'Tomorrow';
    } else {
      return formatDate(event.date);
    }
  };

  /**
   * Handle edit event
   */
  const handleEditEvent = () => {
    navigation.navigate(SCREEN_NAMES.EDIT_EVENT, { event });
  };

  /**
   * Handle delete event
   */
  const handleDeleteEvent = () => {
    Alert.alert(
      'Delete Event',
      `Are you sure you want to delete "${event.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Cancel notification if exists
              if (event.notificationId) {
                await cancelEventNotification(event.notificationId);
              }
              
              // Delete from storage
              const success = await deleteEvent(event.id);
              if (success) {
                Alert.alert(
                  'Success',
                  'Event deleted successfully!',
                  [
                    {
                      text: 'OK',
                      onPress: () => navigation.goBack()
                    }
                  ]
                );
              } else {
                Alert.alert('Error', 'Failed to delete event. Please try again.');
              }
            } catch (error) {
              console.error('Error deleting event:', error);
              Alert.alert('Error', 'Failed to delete event. Please try again.');
            }
          },
        },
      ]
    );
  };

  /**
   * Get event status
   */
  const getEventStatus = () => {
    const eventDateTime = new Date(event.date + 'T' + event.time);
    const now = new Date();
    
    if (eventDateTime < now) {
      return { text: 'Past Event', color: '#999', icon: 'time-outline' };
    } else if (isToday(event.date)) {
      return { text: 'Today', color: '#FF6B6B', icon: 'today-outline' };
    } else if (isTomorrow(event.date)) {
      return { text: 'Tomorrow', color: '#4ECDC4', icon: 'calendar-outline' };
    } else {
      return { text: 'Upcoming', color: '#6C5CE7', icon: 'calendar-outline' };
    }
  };

  const eventStatus = getEventStatus();

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header Card */}
        <View style={[styles.headerCard, { borderLeftColor: categoryColor }]}>
          <View style={styles.headerContent}>
            <View style={styles.categoryHeader}>
              <View style={styles.categoryInfo}>
                <Ionicons 
                  name={categoryIcon} 
                  size={24} 
                  color={categoryColor} 
                  style={styles.categoryIcon}
                />
                <View>
                  <Text style={[styles.categoryText, { color: categoryColor }]}>
                    {event.category}
                  </Text>
                  <View style={styles.statusContainer}>
                    <Ionicons 
                      name={eventStatus.icon} 
                      size={14} 
                      color={eventStatus.color} 
                    />
                    <Text style={[styles.statusText, { color: eventStatus.color }]}>
                      {eventStatus.text}
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.actionButtons}>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={handleEditEvent}
                >
                  <Ionicons name="create-outline" size={20} color="#6C5CE7" />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.deleteActionButton]}
                  onPress={handleDeleteEvent}
                >
                  <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
                </TouchableOpacity>
              </View>
            </View>
            
            <Text style={styles.eventTitle}>{event.title}</Text>
            
            {event.description ? (
              <Text style={styles.eventDescription}>{event.description}</Text>
            ) : null}
          </View>
        </View>

        {/* Date & Time Card */}
        <View style={styles.detailCard}>
          <Text style={styles.cardTitle}>Date & Time</Text>
          
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="calendar" size={20} color="#6C5CE7" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Date</Text>
              <Text style={styles.detailValue}>{getFormattedDate()}</Text>
              <Text style={styles.detailSubValue}>{formatDate(event.date)}</Text>
            </View>
          </View>
          
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="time" size={20} color="#4ECDC4" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Time</Text>
              <Text style={styles.detailValue}>{formatTime(event.time)}</Text>
            </View>
          </View>
          
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="hourglass" size={20} color="#96CEB4" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Time Until Event</Text>
              <Text style={styles.detailValue}>
                {getTimeUntilEvent(event.date, event.time)}
              </Text>
            </View>
          </View>
        </View>

        {/* Event Info Card */}
        <View style={styles.detailCard}>
          <Text style={styles.cardTitle}>Event Information</Text>
          
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name={categoryIcon} size={20} color={categoryColor} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Category</Text>
              <Text style={[styles.detailValue, { color: categoryColor }]}>
                {event.category}
              </Text>
            </View>
          </View>
          
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="create" size={20} color="#666" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Created</Text>
              <Text style={styles.detailValue}>
                {event.createdAt ? formatDate(event.createdAt.split('T')[0]) : 'Unknown'}
              </Text>
            </View>
          </View>
          
          {event.updatedAt && event.updatedAt !== event.createdAt && (
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="refresh" size={20} color="#666" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Last Updated</Text>
                <Text style={styles.detailValue}>
                  {formatDate(event.updatedAt.split('T')[0])}
                </Text>
              </View>
            </View>
          )}
          
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons 
                name={event.notificationId ? "notifications" : "notifications-off"} 
                size={20} 
                color={event.notificationId ? "#4ECDC4" : "#999"} 
              />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Reminder</Text>
              <Text style={styles.detailValue}>
                {event.notificationId ? 'Scheduled' : 'Not Set'}
              </Text>
              {event.notificationId && (
                <Text style={styles.detailSubValue}>
                  15 minutes before event
                </Text>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View style={styles.bottomActions}>
        <TouchableOpacity 
          style={styles.editButton}
          onPress={handleEditEvent}
        >
          <Ionicons name="create" size={20} color="#FFFFFF" />
          <Text style={styles.editButtonText}>Edit Event</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 16,
    borderLeftWidth: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerContent: {
    padding: 20,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    marginRight: 12,
  },
  categoryText: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  deleteActionButton: {
    backgroundColor: '#FFE6E6',
  },
  eventTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
    lineHeight: 34,
  },
  eventDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  detailSubValue: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  bottomActions: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6C5CE7',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#6C5CE7',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
});

export default EventDetailsScreen;