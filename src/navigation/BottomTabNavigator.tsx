/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import { BottomTabParamList } from './types';

import DialerScreen from '../screens/DialerScreen';
import ContactsScreen from '../screens/ContactsScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import HistoryScreen from '../screens/HistoryScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator<BottomTabParamList>();

function CustomFloatingTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.dockWrapper} pointerEvents="box-none">
      <View style={styles.dockContainer}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;

          let iconName = 'phone-forwarded';
          if (route.name === 'Dialer') iconName = 'phone-forwarded';
          else if (route.name === 'Contacts') iconName = 'users';
          else if (route.name === 'Schedule') iconName = 'calendar';
          else if (route.name === 'History') iconName = 'bar-chart-2';
          else if (route.name === 'Settings') iconName = 'sliders';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              style={styles.tabItem}
            >
              <View
                collapsable={false}
                style={[
                  styles.iconPillBase,
                  {
                    backgroundColor: isFocused ? '#232946' : 'transparent',
                    borderColor: isFocused ? '#3B456E' : 'transparent',
                  },
                ]}
              >
                <Feather
                  name={iconName}
                  size={20}
                  color={isFocused ? '#8B9DFF' : '#5E6478'}
                />
                {isFocused && <View style={styles.activeDot} />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={props => <CustomFloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Dialer" component={DialerScreen} />
      <Tab.Screen name="Contacts" component={ContactsScreen} />
      <Tab.Screen name="Schedule" component={ScheduleScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  dockWrapper: {
    position: 'absolute',
    bottom: 16,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  dockContainer: {
    width: '100%',
    height: 64,
    backgroundColor: '#161922',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#242938',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillBase: {
    width: 52,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    overflow: 'hidden', // Android clipping lock
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDot: {},
});
