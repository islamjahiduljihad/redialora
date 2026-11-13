import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Share,
  Linking,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';

import GlassCard from '../components/common/GlassCard';
import { useRedialStore } from '../store/useRedialStore';
import { requestRedialPermissions } from '../utils/permissions';

export default function SettingsScreen() {
  const {
    autoSpeaker,
    toggleAutoSpeaker,
    vibrateOnConnect,
    toggleVibrateOnConnect,
    autoHangup,
    toggleAutoHangup,
    history,
    presets,
    resetConfig,
  } = useRedialStore();

  const handleExport = async () => {
    await Share.share({
      message: JSON.stringify({ presets, history }, null, 2),
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-bg-base">
      <View className="px-5 pt-3 pb-3">
        <Text className="text-fg-primary text-xl font-bold">Preferences</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        {/* Group 1: Audio & Call Engine */}
        <Text className="text-fg-muted text-xs font-bold uppercase tracking-wider mb-2 ml-1">
          Engine
        </Text>
        <GlassCard className="mb-4 p-3.5">
          <View style={styles.settingRow}>
            <View className="flex-row items-center">
              <View style={styles.iconBox}>
                <Feather name="volume-2" size={16} color="#8B9DFF" />
              </View>
              <Text className="text-fg-primary text-sm font-bold ml-3">
                Auto Speakerphone
              </Text>
            </View>
            <Switch
              value={autoSpeaker}
              onValueChange={toggleAutoSpeaker}
              trackColor={{ false: '#1E222D', true: '#3B456E' }}
              thumbColor={autoSpeaker ? '#8B9DFF' : '#5E6478'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View className="flex-row items-center">
              <View style={styles.iconBox}>
                <Feather name="slash" size={16} color="#8B9DFF" />
              </View>
              <Text className="text-fg-primary text-sm font-bold ml-3">
                Smart Ring Cutoff
              </Text>
            </View>
            <Switch
              value={autoHangup}
              onValueChange={toggleAutoHangup}
              trackColor={{ false: '#1E222D', true: '#3B456E' }}
              thumbColor={autoHangup ? '#8B9DFF' : '#5E6478'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View className="flex-row items-center">
              <View style={styles.iconBox}>
                <Feather name="smartphone" size={16} color="#8B9DFF" />
              </View>
              <Text className="text-fg-primary text-sm font-bold ml-3">
                Haptic Feedback
              </Text>
            </View>
            <Switch
              value={vibrateOnConnect}
              onValueChange={toggleVibrateOnConnect}
              trackColor={{ false: '#1E222D', true: '#3B456E' }}
              thumbColor={vibrateOnConnect ? '#8B9DFF' : '#5E6478'}
            />
          </View>
        </GlassCard>

        {/* Group 2: Permissions & Backup */}
        <Text className="text-fg-muted text-xs font-bold uppercase tracking-wider mb-2 ml-1">
          System
        </Text>
        <GlassCard className="mb-4 p-3.5">
          <TouchableOpacity
            onPress={requestRedialPermissions}
            style={styles.settingRow}
          >
            <View className="flex-row items-center">
              <View style={styles.iconBox}>
                <Feather name="shield" size={16} color="#6EE7B7" />
              </View>
              <Text className="text-fg-primary text-sm font-bold ml-3">
                Permissions Check
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color="#5E6478" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity onPress={handleExport} style={styles.settingRow}>
            <View className="flex-row items-center">
              <View style={styles.iconBox}>
                <Feather name="download" size={16} color="#8B9DFF" />
              </View>
              <Text className="text-fg-primary text-sm font-bold ml-3">
                Export JSON Backup
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color="#5E6478" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity onPress={resetConfig} style={styles.settingRow}>
            <View className="flex-row items-center">
              <View style={styles.iconBox}>
                <Feather name="rotate-ccw" size={16} color="#FDA4AF" />
              </View>
              <Text className="text-fg-primary text-sm font-bold ml-3">
                Reset Defaults
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color="#5E6478" />
          </TouchableOpacity>
        </GlassCard>

        {/* Group 3: Open Source Card */}
        <Text className="text-fg-muted text-xs font-bold uppercase tracking-wider mb-2 ml-1">
          Open Source
        </Text>
        <GlassCard className="p-4 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View style={styles.iconBox}>
              <Feather name="github" size={18} color="#ECEFF4" />
            </View>
            <View className="ml-3">
              <Text className="text-fg-primary text-sm font-bold">
                Redialora • v1.0
              </Text>
              <Text className="text-fg-secondary text-xs">MIT License</Text>
            </View>
          </View>

          <View className="flex-row">
            <TouchableOpacity
              onPress={() => Linking.openURL('https://github.com/jahidul2004')}
              style={styles.linkPill}
            >
              <Feather name="code" size={15} color="#8B9DFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                Linking.openURL('https://jahidulislamjihad.vercel.app')
              }
              style={[styles.linkPill, { marginLeft: 8 }]}
            >
              <Feather name="external-link" size={15} color="#8B9DFF" />
            </TouchableOpacity>
          </View>
        </GlassCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#222634',
    marginVertical: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#1E222D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkPill: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#232946',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
