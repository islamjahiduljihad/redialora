import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';

import GlassCard from '../components/common/GlassCard';
import { requestRedialPermissions } from '../utils/permissions';
import { navigationRef } from '../navigation/navigationRef';

export default function OnboardingScreen() {
  const handleStart = async () => {
    await requestRedialPermissions();
    if (navigationRef.isReady()) {
      navigationRef.navigate('MainTabs', { screen: 'Dialer' });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg-base justify-between px-6 py-8">
      <View className="items-center mt-10">
        <View style={styles.heroIcon}>
          <Feather name="phone-forwarded" size={34} color="#8B9DFF" />
        </View>
        <Text className="text-fg-primary text-2xl font-extrabold mt-4">
          Redialora
        </Text>
        <Text className="text-fg-secondary text-xs mt-1">
          Automated Tonal Redialer
        </Text>
      </View>

      <View>
        <GlassCard className="mb-3 p-4 flex-row items-center">
          <Feather name="phone-call" size={20} color="#8B9DFF" />
          <Text className="text-fg-primary text-sm font-bold ml-4">
            Direct SIM Calling
          </Text>
        </GlassCard>
        <GlassCard className="mb-3 p-4 flex-row items-center">
          <Feather name="radio" size={20} color="#6EE7B7" />
          <Text className="text-fg-primary text-sm font-bold ml-4">
            Call State Detection
          </Text>
        </GlassCard>
        <GlassCard className="p-4 flex-row items-center">
          <Feather name="slash" size={20} color="#FDA4AF" />
          <Text className="text-fg-primary text-sm font-bold ml-4">
            Automated Ring Cutoff
          </Text>
        </GlassCard>
      </View>

      <TouchableOpacity onPress={handleStart} style={styles.ctaBtn}>
        <Text className="text-bg-base text-base font-extrabold">Continue</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  heroIcon: {
    width: 76,
    height: 76,
    borderRadius: 26,
    backgroundColor: '#232946',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaBtn: {
    height: 58,
    borderRadius: 24,
    backgroundColor: '#8B9DFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
