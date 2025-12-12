import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  getDatabaseInfo, 
  executeRawQuery, 
  loadEvents,
  getDatabaseStats 
} from '../services/DatabaseService';

const DatabaseViewer = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState('events');
  const [events, setEvents] = useState([]);
  const [dbInfo, setDbInfo] = useState(null);
  const [stats, setStats] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [customQuery, setCustomQuery] = useState('');
  const [queryResult, setQueryResult] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setRefreshing(true);
      
      const [eventsData, dbInfoData, statsData] = await Promise.all([
        loadEvents(),
        getDatabaseInfo(),
        getDatabaseStats()
      ]);
      
      setEvents(eventsData);
      setDbInfo(dbInfoData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading database data:', error);
      Alert.alert('Error', 'Failed to load database information');
    } finally {
      setRefreshing(false);
    }
  };

  const executeCustomQuery = async () => {
    if (!customQuery.trim()) {
      Alert.alert('Error', 'Please enter a SQL query');
      return;
    }

    try {
      const result = await executeRawQuery(customQuery);
      setQueryResult(result);
    } catch (error) {
      console.error('Query execution error:', error);
      Alert.alert('Query Error', error.message || 'Failed to execute query');
      setQueryResult({ error: error.message });
    }
  };

  const renderEvents = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Database Statistics</Text>
        {stats && (
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.totalEvents}</Text>
              <Text style={styles.statLabel}>Total Events</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.upcomingEvents}</Text>
              <Text style={styles.statLabel}>Upcoming</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.completedEvents}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
          </View>
        )}
      </View>

      <Text style={styles.sectionTitle}>Events Table ({events.length} records)</Text>
      {events.map((event, index) => (
        <View key={event.id} style={styles.eventCard}>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <View style={styles.eventDetails}>
            <Text style={styles.eventDetail}>ID: {event.id}</Text>
            <Text style={styles.eventDetail}>Date: {event.date}</Text>
            <Text style={styles.eventDetail}>Time: {event.time}</Text>
            <Text style={styles.eventDetail}>Category: {event.category}</Text>
            <Text style={styles.eventDetail}>
              Status: {event.isCompleted ? 'Completed' : 'Pending'}
            </Text>
            <Text style={styles.eventDetail}>Priority: {event.priority}</Text>
            <Text style={styles.eventDetail}>Created: {event.createdAt}</Text>
            {event.updatedAt !== event.createdAt && (
              <Text style={styles.eventDetail}>Updated: {event.updatedAt}</Text>
            )}
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderSchema = () => (
    <ScrollView style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Database Schema</Text>
      {dbInfo && (
        <View style={styles.schemaContainer}>
          <Text style={styles.schemaText}>{JSON.stringify(dbInfo, null, 2)}</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderQuery = () => (
    <ScrollView style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Custom SQL Query</Text>
      
      <View style={styles.queryContainer}>
        <TextInput
          style={styles.queryInput}
          placeholder="Enter SQL query (e.g., SELECT * FROM events LIMIT 10)"
          value={customQuery}
          onChangeText={setCustomQuery}
          multiline
          numberOfLines={4}
        />
        
        <TouchableOpacity 
          style={styles.executeButton} 
          onPress={executeCustomQuery}
        >
          <Ionicons name="play" size={16} color="#fff" />
          <Text style={styles.executeButtonText}>Execute Query</Text>
        </TouchableOpacity>
      </View>

      {queryResult && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Query Result:</Text>
          {queryResult.error ? (
            <Text style={styles.errorText}>{queryResult.error}</Text>
          ) : (
            <ScrollView horizontal>
              <Text style={styles.resultText}>
                {JSON.stringify(queryResult, null, 2)}
              </Text>
            </ScrollView>
          )}
        </View>
      )}

      <View style={styles.exampleQueries}>
        <Text style={styles.exampleTitle}>Example Queries:</Text>
        <TouchableOpacity 
          onPress={() => setCustomQuery('SELECT * FROM events ORDER BY date DESC LIMIT 5')}
        >
          <Text style={styles.exampleQuery}>• Recent 5 events</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setCustomQuery('SELECT category, COUNT(*) as count FROM events GROUP BY category')}
        >
          <Text style={styles.exampleQuery}>• Events by category</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setCustomQuery('SELECT * FROM events WHERE is_completed = 1')}
        >
          <Text style={styles.exampleQuery}>• Completed events</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Database Viewer</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'events' && styles.activeTab]}
          onPress={() => setActiveTab('events')}
        >
          <Ionicons 
            name="calendar" 
            size={16} 
            color={activeTab === 'events' ? '#007AFF' : '#666'} 
          />
          <Text style={[styles.tabText, activeTab === 'events' && styles.activeTabText]}>
            Events
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'schema' && styles.activeTab]}
          onPress={() => setActiveTab('schema')}
        >
          <Ionicons 
            name="library-outline" 
            size={16} 
            color={activeTab === 'schema' ? '#007AFF' : '#666'} 
          />
          <Text style={[styles.tabText, activeTab === 'schema' && styles.activeTabText]}>
            Schema
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'query' && styles.activeTab]}
          onPress={() => setActiveTab('query')}
        >
          <Ionicons 
            name="code" 
            size={16} 
            color={activeTab === 'query' ? '#007AFF' : '#666'} 
          />
          <Text style={[styles.tabText, activeTab === 'query' && styles.activeTabText]}>
            Query
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {activeTab === 'events' && (
          <ScrollView
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={loadData} />
            }
          >
            {renderEvents()}
          </ScrollView>
        )}
        {activeTab === 'schema' && renderSchema()}
        {activeTab === 'query' && renderQuery()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF',
  },
  tabText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#666',
  },
  activeTabText: {
    color: '#007AFF',
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  statsContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  eventCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  eventDetails: {
    gap: 4,
  },
  eventDetail: {
    fontSize: 12,
    color: '#666',
  },
  schemaContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
  },
  schemaText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#333',
  },
  queryContainer: {
    marginBottom: 20,
  },
  queryInput: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
    fontFamily: 'monospace',
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  executeButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
  },
  executeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  resultContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  resultText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#333',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    fontFamily: 'monospace',
  },
  exampleQueries: {
    marginTop: 20,
  },
  exampleTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  exampleQuery: {
    fontSize: 12,
    color: '#007AFF',
    paddingVertical: 4,
  },
});

export default DatabaseViewer;