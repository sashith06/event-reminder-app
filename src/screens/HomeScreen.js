/**
 * HomeScreen.js
 * 
 * The main screen of the app that displays all events with filtering capabilities.
 * Users can view their events, filter by category, and navigate to other screens.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

// Import components
import EventCard from '../components/EventCard';
import CategoryFilter from '../components/CategoryFilter';
import LoadingScreen from '../components/LoadingScreen';
import EmptyState from '../components/EmptyState';

// Import context
import { useTheme } from '../context/ThemeContext';

// Import services
import { loadEvents, deleteEvent } from '../services/DatabaseService';
import { cancelEventNotification } from '../services/LocalNotificationService';

// Import utils
import { sortEventsByDateTime } from '../utils/helpers';
import { SCREEN_NAMES } from '../utils/constants';

const HomeScreen = ({ navigation }) => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  // const { theme } = useTheme(); // Temporarily disabled

  /**
   * Load events from storage
   */
  const loadEventsFromStorage = async () => {
    try {
      setLoading(true);
      const storedEvents = await loadEvents();
      const sortedEvents = sortEventsByDateTime(storedEvents);
      setEvents(sortedEvents);
      filterEventsByCategory(sortedEvents, selectedCategory);
    } catch (error) {
      console.error('Error loading events:', error);
      Alert.alert('Error', 'Failed to load events. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filter events by selected category
   */
  const filterEventsByCategory = (eventList, category) => {
    if (category === 'All') {
      setFilteredEvents(eventList);
    } else {
      const filtered = eventList.filter(event => event.category === category);
      setFilteredEvents(filtered);
    }
  };

  /**
   * Handle category selection
   */
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    filterEventsByCategory(events, category);
  };

  /**
   * Handle event deletion
   */
  const handleDeleteEvent = (event) => {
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
                // Reload events
                await loadEventsFromStorage();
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
   * Handle event card press
   */
  const handleEventPress = (event) => {
    navigation.navigate(SCREEN_NAMES.EVENT_DETAILS, { event });
  };

  /**
   * Handle refresh
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadEventsFromStorage();
    setRefreshing(false);
  };

  /**
   * Handle add event button press
   */
  const handleAddEvent = () => {
    navigation.navigate('Add', { screen: SCREEN_NAMES.ADD_EVENT });
  };

  /**
   * Render event item
   */
  const renderEventItem = ({ item }) => (
    <EventCard
      event={item}
      onPress={() => handleEventPress(item)}
      onDelete={handleDeleteEvent}
    />
  );

  /**
   * Load events when screen comes into focus
   */
  useFocusEffect(
    useCallback(() => {
      loadEventsFromStorage();
    }, [])
  );

  /**
   * Update filtered events when events or category changes
   */
  useEffect(() => {
    filterEventsByCategory(events, selectedCategory);
  }, [events, selectedCategory]);

  // Show loading screen
  if (loading) {
    return <LoadingScreen message="Loading your events..." />;
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Events</Text>
        <Text style={styles.headerSubtitle}>
          {events.length} event{events.length !== 1 ? 's' : ''} total
        </Text>
      </View>

      {/* Category Filter */}
      <CategoryFilter 
        selectedCategory={selectedCategory}
        onCategorySelect={handleCategorySelect}
      />

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <EmptyState
          title={selectedCategory === 'All' ? 'No Events Found' : `No ${selectedCategory} Events`}
          message={
            selectedCategory === 'All' 
              ? 'You haven\'t added any events yet. Start by creating your first event!'
              : `You don't have any ${selectedCategory.toLowerCase()} events. Try selecting a different category or add a new event.`
          }
          buttonText="Add Event"
          onButtonPress={handleAddEvent}
          icon="calendar-outline"
        />
      ) : (
        <FlatList
          data={filteredEvents}
          renderItem={renderEventItem}
          keyExtractor={(item) => item.id}
          style={styles.eventsList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#6C5CE7']}
              tintColor="#6C5CE7"
            />
          }
          contentContainerStyle={{
            paddingBottom: 100, // Extra space for tab bar
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
  },
  eventsList: {
    flex: 1,
  },
});

export default HomeScreen;