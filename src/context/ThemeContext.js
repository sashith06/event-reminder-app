import React, { createContext, useContext, useState, useEffect } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  const lightTheme = {
    background: '#F8F9FA',
    surface: '#FFFFFF',
    primary: '#007AFF',
    text: '#000000',
    textSecondary: '#666666',
    border: '#E0E0E0',
    card: '#FFFFFF',
    shadow: '#000000',
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
  };

  const darkTheme = {
    background: '#1C1C1E',
    surface: '#2C2C2E',
    primary: '#0A84FF',
    text: '#FFFFFF',
    textSecondary: '#AEAEB2',
    border: '#38383A',
    card: '#2C2C2E',
    shadow: '#000000',
    success: '#30D158',
    warning: '#FF9F0A',
    error: '#FF453A',
  };

  const theme = isDark ? darkTheme : lightTheme;

  const toggleTheme = async () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    try {
      await AsyncStorage.setItem('theme', newTheme ? 'dark' : 'light');
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme) {
        setIsDark(savedTheme === 'dark');
      } else {
        // Use system theme as default, fallback to light if system detection fails
        try {
          const systemTheme = Appearance.getColorScheme();
          setIsDark(systemTheme === 'dark');
        } catch (systemError) {
          console.log('System theme detection failed, defaulting to light');
          setIsDark(false);
        }
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
      setIsDark(false); // Fallback to light theme
    }
  };

  useEffect(() => {
    loadTheme();
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};