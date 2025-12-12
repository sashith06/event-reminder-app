import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const ThemeToggleButton = () => {
  const { isDark, toggleTheme, theme } = useTheme();

  // Safety fallback if theme is not properly loaded
  const safeTheme = theme || {
    surface: '#FFFFFF',
    border: '#E0E0E0',
    primary: '#007AFF'
  };

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: safeTheme.surface, borderColor: safeTheme.border }]}
      onPress={toggleTheme}
      activeOpacity={0.7}
    >
      <Ionicons
        name={isDark ? 'sunny' : 'moon'}
        size={24}
        color={safeTheme.primary}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    zIndex: 1000,
    borderWidth: 1,
  },
});

export default ThemeToggleButton;