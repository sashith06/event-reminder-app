/**
 * AppNavigator.js
 * 
 * Main navigation configuration for the Event Reminder App.
 * Combines Stack and Tab navigation to provide a seamless user experience.
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

// Import screens
import HomeScreen from '../screens/HomeScreen';
import AddEventScreen from '../screens/AddEventScreen';
import EditEventScreen from '../screens/EditEventScreen';
import EventDetailsScreen from '../screens/EventDetailsScreen';
import SettingsScreen from '../screens/SettingsScreen';

// Import constants
import { SCREEN_NAMES, TAB_NAMES } from '../utils/constants';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Home Stack Navigator
 * Contains all screens related to viewing and managing events
 */
const HomeStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#FFFFFF',
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 3.84,
          elevation: 5,
        },
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
          color: '#333',
        },
        headerTintColor: '#333',
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen 
        name={SCREEN_NAMES.HOME} 
        component={HomeScreen}
        options={{
          headerShown: false, // HomeScreen has its own header
        }}
      />
      <Stack.Screen 
        name={SCREEN_NAMES.EVENT_DETAILS} 
        component={EventDetailsScreen}
        options={{
          title: 'Event Details',
          headerStyle: {
            backgroundColor: '#F8F9FA',
          },
        }}
      />
      <Stack.Screen 
        name={SCREEN_NAMES.EDIT_EVENT} 
        component={EditEventScreen}
        options={{
          title: 'Edit Event',
          headerStyle: {
            backgroundColor: '#F8F9FA',
          },
        }}
      />
    </Stack.Navigator>
  );
};

/**
 * Add Event Stack Navigator
 * Contains screens for adding new events
 */
const AddEventStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#F8F9FA',
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 3.84,
          elevation: 5,
        },
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        headerTintColor: '#333',
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen 
        name={SCREEN_NAMES.ADD_EVENT} 
        component={AddEventScreen}
        options={{
          title: 'Add Event',
        }}
      />
    </Stack.Navigator>
  );
};

/**
 * Settings Stack Navigator
 * Contains screens for app settings and preferences
 */
const SettingsStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#FFFFFF',
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 3.84,
          elevation: 5,
        },
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        headerTintColor: '#333',
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen 
        name="SettingsMain" 
        component={SettingsScreen}
        options={{
          headerShown: false, // SettingsScreen has its own header
        }}
      />
    </Stack.Navigator>
  );
};

/**
 * Tab Navigator
 * Main bottom tab navigation
 */
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === TAB_NAMES.EVENTS) {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === TAB_NAMES.ADD) {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === TAB_NAMES.SETTINGS) {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6C5CE7',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          paddingTop: 8,
          paddingBottom: 8,
          height: 80,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 15,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name={TAB_NAMES.EVENTS} 
        component={HomeStackNavigator}
        options={{
          title: 'Events',
        }}
      />
      <Tab.Screen 
        name={TAB_NAMES.ADD} 
        component={AddEventStackNavigator}
        options={{
          title: 'Add Event',
        }}
      />
      <Tab.Screen 
        name={TAB_NAMES.SETTINGS} 
        component={SettingsStackNavigator}
        options={{
          title: 'Settings',
        }}
      />
    </Tab.Navigator>
  );
};

/**
 * Main App Navigator
 * Root navigation container
 */
const AppNavigator = () => {
  // Temporarily disable custom theme to isolate the error
  return (
    <NavigationContainer>
      <TabNavigator />
    </NavigationContainer>
  );
};

export default AppNavigator;