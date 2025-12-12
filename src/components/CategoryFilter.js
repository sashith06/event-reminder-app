/**
 * CategoryFilter.js
 * 
 * A component that displays category filter buttons for filtering events.
 * Used in HomeScreen to allow users to filter events by category.
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EVENT_CATEGORIES, CATEGORY_COLORS, CATEGORY_ICONS } from '../utils/constants';

const CategoryFilter = ({ selectedCategory, onCategorySelect }) => {
  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {EVENT_CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category;
          const categoryColor = CATEGORY_COLORS[category];
          const categoryIcon = CATEGORY_ICONS[category];
          
          return (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterButton,
                isSelected && { 
                  backgroundColor: categoryColor,
                  borderColor: categoryColor 
                }
              ]}
              onPress={() => onCategorySelect(category)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={categoryIcon}
                size={18}
                color={isSelected ? '#FFFFFF' : categoryColor}
                style={styles.icon}
              />
              <Text
                style={[
                  styles.filterText,
                  isSelected && { color: '#FFFFFF' }
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
    minWidth: 80,
  },
  icon: {
    marginRight: 6,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
});

export default CategoryFilter;