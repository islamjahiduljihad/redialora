import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';

import Header from '../components/common/Header';
import NumberInputCard from '../components/dialer/NumberInputCard';
import SimSelector from '../components/dialer/SimSelector';
import BentoConfigGrid from '../components/dialer/BentoConfigGrid';
import { useRedialStore } from '../store/useRedialStore';
import { navigationRef } from '../navigation/navigationRef';

export default function DialerScreen() {
  const { phoneNumber, attempts, intervalSec, simSlot } = useRedialStore();

  const handleStartRedial = () => {
    if (!phoneNumber.trim() || phoneNumber.trim().length < 3) {
      Alert.alert('Number Required', 'Enter or select a phone number first.');
      return;
    }

    if (navigationRef.isReady()) {
      navigationRef.navigate('ActiveRedial', {
        phoneNumber: phoneNumber.trim(),
        attempts,
        interval: intervalSec,
        simSlot,
      });
    }
  };

  const handleOpenContacts = () => {
    if (navigationRef.isReady()) {
      navigationRef.navigate('MainTabs', { screen: 'Contacts' });
    }
  };

  const handleOpenSchedule = () => {
    if (navigationRef.isReady()) {
      navigationRef.navigate('MainTabs', { screen: 'Schedule' });
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Top & Middle Section */}
        <View>
          <NumberInputCard onOpenContacts={handleOpenContacts} />
          <SimSelector />
          <BentoConfigGrid />
        </View>

        {/* Bottom Docked Launch Deck (Eliminates Bottom Empty Space) */}
        <View style={styles.bottomDeck}>
          {/* Secondary Schedule Trigger Button */}
          <TouchableOpacity
            onPress={handleOpenSchedule}
            activeOpacity={0.8}
            style={styles.scheduleBtn}
          >
            <Feather name="calendar" size={20} color="#8B9DFF" />
          </TouchableOpacity>

          {/* Primary Launch CTA */}
          <TouchableOpacity
            onPress={handleStartRedial}
            activeOpacity={0.85}
            style={styles.launchBtn}
          >
            <View style={styles.launchLeft}>
              <View style={styles.launchIconBox}>
                <Feather name="phone-outgoing" size={18} color="#8B9DFF" />
              </View>
              <View>
                <Text style={styles.launchTitle}>Start Auto Redial</Text>
                <Text style={styles.launchSub}>
                  {attempts === 0 ? 'Infinite Loop' : `${attempts} Attempts`} •{' '}
                  {intervalSec}s Interval
                </Text>
              </View>
            </View>

            <View style={styles.arrowCircle}>
              <Feather name="arrow-right" size={18} color="#0E1015" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0E1015',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingBottom: 98, // Exact clearance for the floating bottom tab dock
  },
  bottomDeck: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 14,
  },
  scheduleBtn: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#161922',
    borderWidth: 1,
    borderColor: '#242938',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  launchBtn: {
    flex: 1,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#8B9DFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  launchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  launchIconBox: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: '#0E1015',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  launchTitle: {
    color: '#0E1015',
    fontSize: 15,
    fontWeight: '800',
  },
  launchSub: {
    color: 'rgba(14, 16, 21, 0.7)',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 1,
  },
  arrowCircle: {
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: 'rgba(14, 16, 21, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
