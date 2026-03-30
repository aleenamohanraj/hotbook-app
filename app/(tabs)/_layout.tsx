import { Colors } from '@/constants/theme';
import { Tabs } from 'expo-router';
import { Calendar, Heart, Home, User } from 'lucide-react-native';
import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

/**
 * Custom Tab Bar component that matches the design exactly
 */
function CustomTabBar({ state, descriptors, navigation }: any) {
  const focusedRouteName = state.routes[state.index].name;
  const filteredRoutes = state.routes.filter((route: any) => route.name !== 'saved-details');

  return (
    <View style={styles.tabContainer}>
      {filteredRoutes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocusedInState = state.routes[state.index].name === route.name;
        // Also highlight "Saved" if we're in "saved-details"
        const isFocused = isFocusedInState || (route.name === 'saved' && focusedRouteName === 'saved-details');

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        // Icon Selection
        const renderIcon = (color: string) => {
          const size = 26;
          const stroke = 1.6;
          switch (route.name) {
            case 'index': return <Home size={size} color={color} strokeWidth={stroke} />;
            case 'saved': return (
              <View style={[styles.circleIcon, { borderColor: color }]}>
                <Heart size={size - 10} color={color} strokeWidth={stroke + 0.2} fill="transparent" />
              </View>
            );
            case 'explore': return <Calendar size={size} color={color} strokeWidth={stroke} />;
            case 'profile': return <User size={size} color={color} strokeWidth={stroke} />;
            default: return <Home size={size} color={color} strokeWidth={stroke} />;
          }
        };

        // Labels precisely matching the design
        let label = '';
        switch (route.name) {
          case 'index': label = 'Home'; break;
          case 'saved': label = 'Saved'; break;
          case 'explore': label = 'Bookings'; break;
          case 'profile': label = 'Profile'; break;
          default: label = route.name;
        }

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabItem}
          >
            <View style={[styles.tabContent, isFocused && styles.activeTabPill]}>
              {renderIcon(isFocused ? '#fff' : '#94A3B8')}
              <Text style={[styles.tabLabel, isFocused ? styles.activeLabel : styles.inactiveLabel]}>
                {label}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: '' }} />
      <Tabs.Screen name="saved" options={{ title: '' }} />
      <Tabs.Screen name="explore" options={{ title: '' }} />
      <Tabs.Screen name="profile" options={{ title: '' }} />
      <Tabs.Screen name="saved-details" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    height: Platform.OS === 'ios' ? 110 : 95,
    paddingBottom: Platform.OS === 'ios' ? 30 : 15,
    paddingTop: 10,
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    width: '90%',
    borderRadius: 50, // Perfect capsule
  },
  activeTabPill: {
    borderRadius: 30,
    backgroundColor: Colors.primary,
  },
  circleIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabLabel: {
    fontSize: 14,
    marginTop: 6,
    fontWeight: '500',
    color: '#94A3B8',
  },
  activeLabel: {
    color: '#fff',
    fontWeight: '700',
  },
  inactiveLabel: {
    color: '#94A3B8',
  },
});
