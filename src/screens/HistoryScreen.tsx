import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';

import GlassCard from '../components/common/GlassCard';
import { useRedialStore, RedialHistoryItem } from '../store/useRedialStore';
import { navigationRef } from '../navigation/navigationRef';

export default function HistoryScreen() {
  const { history, clearHistory, setPhoneNumber, setSimSlot } =
    useRedialStore();

  const totalCalls = history.reduce((sum, i) => sum + i.totalAttempts, 0);

  const redialItem = (item: RedialHistoryItem) => {
    setPhoneNumber(item.phoneNumber);
    setSimSlot(item.simSlot);
    if (navigationRef.isReady()) {
      navigationRef.navigate('ActiveRedial', {
        phoneNumber: item.phoneNumber,
        attempts: item.maxAttempts,
        interval: 5,
        simSlot: item.simSlot,
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg-base">
      <View className="flex-row items-center justify-between px-5 pt-3 pb-3">
        <Text className="text-fg-primary text-xl font-bold">Activity</Text>
        {history.length > 0 && (
          <TouchableOpacity onPress={clearHistory} style={styles.trashBtn}>
            <Feather name="trash-2" size={16} color="#FDA4AF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Visual Metric Header */}
      <View className="flex-row justify-between mx-5 mb-3">
        <GlassCard className="w-[48.5%] p-4 flex-row items-center justify-between">
          <View>
            <Text className="text-fg-primary text-2xl font-extrabold">
              {history.length}
            </Text>
            <Text className="text-fg-muted text-xs font-semibold">
              Sessions
            </Text>
          </View>
          <Feather name="layers" size={20} color="#8B9DFF" />
        </GlassCard>

        <GlassCard className="w-[48.5%] p-4 flex-row items-center justify-between">
          <View>
            <Text className="text-fg-primary text-2xl font-extrabold">
              {totalCalls}
            </Text>
            <Text className="text-fg-muted text-xs font-semibold">Calls</Text>
          </View>
          <Feather name="phone-outgoing" size={20} color="#6EE7B7" />
        </GlassCard>
      </View>

      <FlatList
        data={history}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
        ListEmptyComponent={
          <View className="items-center justify-center mt-24">
            <Feather name="bar-chart-2" size={28} color="#5E6478" />
            <Text className="text-fg-secondary text-sm mt-2">No logs yet</Text>
          </View>
        }
        renderItem={({ item }) => (
          <GlassCard className="mb-2.5 p-3.5 flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <View style={styles.statusIcon}>
                <Feather
                  name={
                    item.status === 'COMPLETED' ? 'check' : 'phone-forwarded'
                  }
                  size={16}
                  color={item.status === 'COMPLETED' ? '#6EE7B7' : '#8B9DFF'}
                />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-fg-primary text-base font-bold">
                  {item.phoneNumber}
                </Text>
                <Text className="text-fg-secondary text-xs mt-0.5">
                  {item.totalAttempts}x • {item.durationSec}s
                  {item.simCarrier && item.simCarrier !== 'Default'
                    ? ` • ${item.simCarrier}`
                    : ''}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => redialItem(item)}
              style={styles.playBtn}
            >
              <Feather name="repeat" size={15} color="#8B9DFF" />
            </TouchableOpacity>
          </GlassCard>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  trashBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#311B24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#1E222D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#232946',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
