/**
 * SettingsScreen.js
 * 
 * Screen for app settings and user preferences.
 * Includes options for managing notifications, clearing data, and app information.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  StyleSheet,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// Import components
import DatabaseDebugger from '../components/DatabaseDebugger';
import DatabaseViewer from '../components/DatabaseViewer';

// Import services
import { 
  clearAllEvents, 
  loadEvents,
  getUpcomingEvents,
  getDatabaseStats,
  exportDatabaseData
} from '../services/DatabaseService';
import { getMigrationStatus } from '../services/MigrationService';
import { 
  cancelAllNotifications,
  getScheduledNotifications,
  requestNotificationPermissions 
} from '../services/LocalNotificationService';

const SettingsScreen = ({ navigation }) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [eventCount, setEventCount] = useState(0);
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showDebugger, setShowDebugger] = useState(false);
  const [showDatabaseViewer, setShowDatabaseViewer] = useState(false);

  /**
   * Load app statistics
   */
  const loadAppStats = async () => {
    try {
      const dbStats = await getDatabaseStats();
      const notifications = await getScheduledNotifications();
      const migrationStatus = await getMigrationStatus();
      
      setEventCount(dbStats.totalEvents);
      setUpcomingCount(dbStats.upcomingEvents);
      setNotificationCount(notifications.length);
      
      console.log('📊 Database Stats:', dbStats);
      console.log('🔄 Migration Status:', migrationStatus);
    } catch (error) {
      console.error('Error loading app stats:', error);
    }
  };

  /**
   * Handle notification permission toggle
   */
  const handleNotificationToggle = async (value) => {
    try {
      if (value) {
        const granted = await requestNotificationPermissions();
        setNotificationsEnabled(granted);
        if (!granted) {
          Alert.alert(
            'Permission Required',
            'Please enable notifications in your device settings to receive event reminders.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() }
            ]
          );
        }
      } else {
        setNotificationsEnabled(false);
        // Optionally cancel all notifications
        Alert.alert(
          'Disable Notifications',
          'Do you want to cancel all scheduled notifications?',
          [
            { text: 'Keep Notifications', style: 'cancel' },
            { 
              text: 'Cancel All', 
              onPress: async () => {
                await cancelAllNotifications();
                await loadAppStats();
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Error handling notification toggle:', error);
    }
  };

  /**
   * Handle clear all data
   */
  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your events and cannot be undone. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              // Cancel all notifications
              await cancelAllNotifications();
              
              // Clear all events
              const success = await clearAllEvents();
              
              if (success) {
                Alert.alert('Success', 'All data has been cleared.');
                await loadAppStats();
              } else {
                Alert.alert('Error', 'Failed to clear data. Please try again.');
              }
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('Error', 'Failed to clear data. Please try again.');
            }
          }
        }
      ]
    );
  };

  /**
   * Handle export data
   */
  const handleExportData = async () => {
    try {
      const exportData = await exportDatabaseData();
      if (exportData) {
        Alert.alert(
          'Export Successful',
          `Exported ${exportData.events.length} events.\n\nIn a full app, this data would be saved to a file or shared.`,
          [{ text: 'OK' }]
        );
        console.log('📤 Exported data:', exportData);
      } else {
        Alert.alert('Error', 'Failed to export data. Please try again.');
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      Alert.alert('Error', 'Failed to export data. Please try again.');
    }
  };

  /**
   * Handle about app
   */
  const handleAboutApp = () => {
    Alert.alert(
      'Event Reminder App',
      'Version 1.0.0\n\nA simple and elegant way to manage your events and never miss important moments.\n\nBuilt with React Native and Expo.',
      [{ text: 'OK' }]
    );
  };

  /**
   * Load stats when screen comes into focus
   */
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadAppStats();
    });

    return unsubscribe;
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSubtitle}>
            Manage your preferences and app data
          </Text>
        </View>

        {/* Statistics Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Statistics</Text>
          
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#6C5CE7' + '20' }]}>
                <Ionicons name="calendar" size={24} color="#6C5CE7" />
              </View>
              <Text style={styles.statValue}>{eventCount}</Text>
              <Text style={styles.statLabel}>Total Events</Text>
            </View>
            
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#4ECDC4' + '20' }]}>
                <Ionicons name="time" size={24} color="#4ECDC4" />
              </View>
              <Text style={styles.statValue}>{upcomingCount}</Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </View>
            
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#FF6B6B' + '20' }]}>
                <Ionicons name="notifications" size={24} color="#FF6B6B" />
              </View>
              <Text style={styles.statValue}>{notificationCount}</Text>
              <Text style={styles.statLabel}>Reminders</Text>
            </View>
          </View>
        </View>

        {/* Notifications Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notifications</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications-outline" size={24} color="#6C5CE7" style={styles.settingIcon} />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Event Reminders</Text>
                <Text style={styles.settingDescription}>
                  Get notified 15 minutes before your events
                </Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleNotificationToggle}
              trackColor={{ false: '#E0E0E0', true: '#6C5CE7' + '40' }}
              thumbColor={notificationsEnabled ? '#6C5CE7' : '#999'}
            />
          </View>
        </View>

        {/* Data Management Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Data Management</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="server-outline" size={24} color="#96CEB4" style={styles.settingIcon} />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Database</Text>
                <Text style={styles.settingDescription}>
                  SQLite - Local storage enabled
                </Text>
              </View>
            </View>
            <Ionicons name="checkmark-circle" size={20} color="#96CEB4" />
          </View>
          
          <TouchableOpacity style={styles.settingRow} onPress={handleExportData}>
            <View style={styles.settingInfo}>
              <Ionicons name="download-outline" size={24} color="#4ECDC4" style={styles.settingIcon} />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Export Data</Text>
                <Text style={styles.settingDescription}>
                  Backup your events from database
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingRow} onPress={handleClearAllData}>
            <View style={styles.settingInfo}>
              <Ionicons name="trash-outline" size={24} color="#FF6B6B" style={styles.settingIcon} />
              <View style={styles.settingText}>
                <Text style={[styles.settingLabel, { color: '#FF6B6B' }]}>Clear All Data</Text>
                <Text style={styles.settingDescription}>
                  Delete all events from database
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        {/* App Information Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>App Information</Text>
          
          <TouchableOpacity style={styles.settingRow} onPress={handleAboutApp}>
            <View style={styles.settingInfo}>
              <Ionicons name="information-circle-outline" size={24} color="#96CEB4" style={styles.settingIcon} />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>About</Text>
                <Text style={styles.settingDescription}>
                  App version and information
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => Linking.openURL('mailto:support@eventreminder.com')}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="help-circle-outline" size={24} color="#45B7D1" style={styles.settingIcon} />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Support</Text>
                <Text style={styles.settingDescription}>
                  Get help and send feedback
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => setShowDatabaseViewer(true)}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="library-outline" size={24} color="#6C5CE7" style={styles.settingIcon} />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Database Viewer</Text>
                <Text style={styles.settingDescription}>
                  View and explore database contents
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingRow} 
            onPress={() => setShowDebugger(true)}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="bug-outline" size={24} color="#FF9F43" style={styles.settingIcon} />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>Database Debugger</Text>
                <Text style={styles.settingDescription}>
                  Development tools and database info
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Made with ❤️ using React Native & Expo
          </Text>
          <Text style={styles.footerVersion}>Version 1.0.0</Text>
        </View>
      </ScrollView>
      
      {/* Database Viewer Modal */}
      {showDatabaseViewer && (
        <DatabaseViewer 
          onClose={() => setShowDatabaseViewer(false)}
        />
      )}

      {/* Database Debugger Modal */}
      <DatabaseDebugger 
        visible={showDebugger}
        onClose={() => setShowDebugger(false)}
      />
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
  header: {
    padding: 20,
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
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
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
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 16,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  footer: {
    alignItems: 'center',
    padding: 40,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  footerVersion: {
    fontSize: 12,
    color: '#999',
  },
});

export default SettingsScreen;