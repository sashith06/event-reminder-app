/**
 * App.js
 * 
 * Main entry point for the Event Reminder App.
 * Sets up notification permissions and initializes the navigation.
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';

// Import navigation
import AppNavigator from './src/navigation/AppNavigator';

// Import components
import LoadingScreen from './src/components/LoadingScreen';
import ThemeToggleButton from './src/components/ThemeToggleButton';

// Import context
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

// Import services
import { 
  requestNotificationPermissions, 
  configureNotificationCategories,
  addNotificationResponseListener,
  showNotificationInfo
} from './src/services/LocalNotificationService';
import { initializeDatabase } from './src/services/DatabaseService';
import { migrateEventsToDatabase } from './src/services/MigrationService';

function AppContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [notificationListener, setNotificationListener] = useState(null);
  const { theme, isDark } = useTheme();

  /**
   * Initialize the app
   */
  const initializeApp = async () => {
    try {
      console.log('🚀 Starting Event Reminder App initialization...');
      
      // Initialize SQLite database
      console.log('🗄️ Initializing database...');
      const dbInitialized = await initializeDatabase();
      if (!dbInitialized) {
        throw new Error('Failed to initialize database');
      }
      
      // Migrate data from AsyncStorage to SQLite
      console.log('🔄 Checking for data migration...');
      const migrationResult = await migrateEventsToDatabase();
      console.log('📊 Migration result:', migrationResult);
      
      // Request notification permissions
      console.log('🔔 Requesting notification permissions...');
      const permissionGranted = await requestNotificationPermissions();
      
      // Show notification info about Expo Go limitations - Disabled to prevent errors
      // if (permissionGranted) {
      //   setTimeout(() => {
      //     showNotificationInfo();
      //   }, 3000);
      // }
      
      // Configure notification categories
      console.log('⚙️ Configuring notification categories...');
      await configureNotificationCategories();
      
      // Set up notification response listener
      console.log('👂 Setting up notification listeners...');
      const responseListener = addNotificationResponseListener((response) => {
        console.log('Notification tapped:', response);
        // Handle notification tap here
        // You can navigate to specific screens based on notification data
      });
      
      setNotificationListener(responseListener);
      
      console.log('✅ App initialization complete!');
    } catch (error) {
      console.error('❌ Error initializing app:', error);
    } finally {
      // Add a small delay to show the loading screen
      setTimeout(() => {
        setIsLoading(false);
      }, 2000);
    }
  };

  /**
   * Initialize app on mount
   */
  useEffect(() => {
    initializeApp();
    
    // Cleanup notification listener on unmount
    return () => {
      if (notificationListener) {
        notificationListener.remove();
      }
    };
  }, []);

  // Show loading screen while initializing
  if (isLoading) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <LoadingScreen message="Setting up Event Reminder..." />
      </View>
    );
  }

  // Main app with navigation
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <AppNavigator />
      {/* <ThemeToggleButton /> */}
    </View>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
});
