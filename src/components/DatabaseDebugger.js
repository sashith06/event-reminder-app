/**
 * DatabaseDebugger.js
 * 
 * Component for debugging database operations during development.
 * This can be removed in production builds.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Import services
import { 
  getDatabaseStats, 
  loadEvents, 
  clearAllEvents,
  exportDatabaseData 
} from '../services/DatabaseService';
import { 
  getMigrationStatus,
  forceMigration,
  cleanupAsyncStorageAfterMigration 
} from '../services/MigrationService';

const DatabaseDebugger = ({ visible, onClose }) => {
  const [stats, setStats] = useState(null);
  const [migrationStatus, setMigrationStatus] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  /**
   * Load debug information
   */
  const loadDebugInfo = async () => {
    try {
      setLoading(true);
      
      const [dbStats, migration, allEvents] = await Promise.all([
        getDatabaseStats(),
        getMigrationStatus(),
        loadEvents()
      ]);
      
      setStats(dbStats);
      setMigrationStatus(migration);
      setEvents(allEvents);
    } catch (error) {
      console.error('Error loading debug info:', error);
      Alert.alert('Error', 'Failed to load debug information');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle force migration
   */
  const handleForceMigration = async () => {
    Alert.alert(
      'Force Migration',
      'This will re-run the migration process. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: async () => {
            try {
              setLoading(true);
              const result = await forceMigration();
              Alert.alert(
                'Migration Result',
                result.success 
                  ? `Success: ${result.message}\nEvents imported: ${result.eventsImported}`
                  : `Failed: ${result.message}`
              );
              await loadDebugInfo();
            } catch (error) {
              Alert.alert('Error', error.message);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  /**
   * Handle cleanup AsyncStorage
   */
  const handleCleanupAsyncStorage = async () => {
    Alert.alert(
      'Cleanup AsyncStorage',
      'This will remove events from AsyncStorage (backup will be created). Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: async () => {
            try {
              setLoading(true);
              const success = await cleanupAsyncStorageAfterMigration();
              Alert.alert(
                'Cleanup Result',
                success ? 'AsyncStorage cleaned up successfully' : 'Cleanup failed'
              );
              await loadDebugInfo();
            } catch (error) {
              Alert.alert('Error', error.message);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  /**
   * Handle clear database
   */
  const handleClearDatabase = async () => {
    Alert.alert(
      'Clear Database',
      'This will permanently delete all events from the database. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const success = await clearAllEvents();
              Alert.alert('Result', success ? 'Database cleared' : 'Failed to clear database');
              await loadDebugInfo();
            } catch (error) {
              Alert.alert('Error', error.message);
            } finally {
              setLoading(false);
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
      setLoading(true);
      const exportData = await exportDatabaseData();
      if (exportData) {
        console.log('📤 Export Data:', JSON.stringify(exportData, null, 2));
        Alert.alert(
          'Export Complete',
          `Exported ${exportData.events.length} events.\nCheck console for full data.`
        );
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      loadDebugInfo();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Database Debugger</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Database Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Database Statistics</Text>
            {stats ? (
              <View style={styles.statsContainer}>
                <Text style={styles.stat}>Total Events: {stats.totalEvents}</Text>
                <Text style={styles.stat}>Upcoming: {stats.upcomingEvents}</Text>
                <Text style={styles.stat}>Completed: {stats.completedEvents}</Text>
              </View>
            ) : (
              <Text style={styles.loading}>Loading...</Text>
            )}
          </View>

          {/* Migration Status */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Migration Status</Text>
            {migrationStatus ? (
              <View style={styles.statsContainer}>
                <Text style={styles.stat}>
                  Completed: {migrationStatus.migrationCompleted ? 'Yes' : 'No'}
                </Text>
                <Text style={styles.stat}>
                  AsyncStorage Events: {migrationStatus.asyncStorageEvents}
                </Text>
                <Text style={styles.stat}>
                  Needs Migration: {migrationStatus.needsMigration ? 'Yes' : 'No'}
                </Text>
              </View>
            ) : (
              <Text style={styles.loading}>Loading...</Text>
            )}
          </View>

          {/* Recent Events */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Events ({events.length})</Text>
            {events.slice(0, 3).map((event, index) => (
              <View key={event.id} style={styles.eventItem}>
                <Text style={styles.eventTitle}>{event.title}</Text>
                <Text style={styles.eventMeta}>
                  {event.date} at {event.time} | {event.category}
                </Text>
              </View>
            ))}
          </View>

          {/* Debug Actions */}
          <View style={styles.actions}>
            <TouchableOpacity 
              style={[styles.button, styles.primaryButton]} 
              onPress={loadDebugInfo}
              disabled={loading}
            >
              <Text style={styles.buttonText}>Refresh Data</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.button, styles.warningButton]} 
              onPress={handleForceMigration}
              disabled={loading}
            >
              <Text style={styles.buttonText}>Force Migration</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.button, styles.infoButton]} 
              onPress={handleExportData}
              disabled={loading}
            >
              <Text style={styles.buttonText}>Export Data</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.button, styles.warningButton]} 
              onPress={handleCleanupAsyncStorage}
              disabled={loading}
            >
              <Text style={styles.buttonText}>Cleanup AsyncStorage</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.button, styles.dangerButton]} 
              onPress={handleClearDatabase}
              disabled={loading}
            >
              <Text style={styles.buttonText}>Clear Database</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    backgroundColor: '#FFFFFF',
    width: '90%',
    height: '80%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  statsContainer: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
  },
  stat: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  loading: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  eventItem: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  eventMeta: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  actions: {
    gap: 12,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#6C5CE7',
  },
  infoButton: {
    backgroundColor: '#4ECDC4',
  },
  warningButton: {
    backgroundColor: '#FF9F43',
  },
  dangerButton: {
    backgroundColor: '#FF6B6B',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default DatabaseDebugger;