/**
 * EventCard.js
 * 
 * A reusable component to display event information in a card format.
 * Used in HomeScreen to show the list of events.
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../utils/constants';
import { formatDate, formatTime, getTimeUntilEvent, isToday, isTomorrow } from '../utils/helpers';

const EventCard = ({ event, onPress, onDelete }) => {
  const categoryColor = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Personal;
  const categoryIcon = CATEGORY_ICONS[event.category] || CATEGORY_ICONS.Personal;
  
  const getDateLabel = () => {
    if (isToday(event.date)) {
      return 'Today';
    } else if (isTomorrow(event.date)) {
      return 'Tomorrow';
    } else {
      return formatDate(event.date);
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* Category Color Bar */}
      <View style={[styles.categoryBar, { backgroundColor: categoryColor }]} />
      
      <View style={styles.cardContent}>
        {/* Header with title and delete button */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Ionicons 
              name={categoryIcon} 
              size={20} 
              color={categoryColor} 
              style={styles.categoryIcon}
            />
            <Text style={styles.title} numberOfLines={1}>
              {event.title}
            </Text>
          </View>
          
          {onDelete && (
            <TouchableOpacity 
              onPress={() => onDelete(event)} 
              style={styles.deleteButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Description */}
        {event.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {event.description}
          </Text>
        ) : null}
        
        {/* Date and Time Info */}
        <View style={styles.dateTimeContainer}>
          <View style={styles.dateTimeRow}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.dateText}>{getDateLabel()}</Text>
          </View>
          
          <View style={styles.dateTimeRow}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.timeText}>{formatTime(event.time)}</Text>
          </View>
        </View>
        
        {/* Time Until Event */}
        <View style={styles.footer}>
          <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '20' }]}>
            <Text style={[styles.categoryText, { color: categoryColor }]}>
              {event.category}
            </Text>
          </View>
          
          <Text style={styles.timeUntil}>
            {getTimeUntilEvent(event.date, event.time)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  categoryBar: {
    width: 4,
  },
  cardContent: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  deleteButton: {
    padding: 4,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  dateTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    fontWeight: '500',
  },
  timeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timeUntil: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default EventCard;