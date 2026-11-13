import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Switch,
  Modal,
  TextInput,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';

import GlassCard from '../components/common/GlassCard';
import { useRedialStore, ScheduledRedial } from '../store/useRedialStore';
import { navigationRef } from '../navigation/navigationRef';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ScheduleScreen() {
  const {
    schedules,
    addSchedule,
    toggleSchedule,
    removeSchedule,
    setPhoneNumber,
    setAttempts,
    setIntervalSec,
  } = useRedialStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [label, setLabel] = useState('');
  const [phoneNum, setPhoneNum] = useState('');
  const [time, setTime] = useState('09:00 AM');
  const [selectedDays, setSelectedDays] = useState<string[]>([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
  ]);
  const [att, setAtt] = useState('15');
  const [intSec, setIntSec] = useState('5');

  const toggleDay = (d: string) => {
    setSelectedDays(prev =>
      prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d],
    );
  };

  const handleSave = () => {
    if (!phoneNum.trim()) return;
    addSchedule({
      label: label.trim() || 'Auto Task',
      phoneNumber: phoneNum.trim(),
      time: time.trim() || '09:00 AM',
      days: selectedDays,
      attempts: parseInt(att, 10) || 15,
      intervalSec: parseInt(intSec, 10) || 5,
      simSlot: 0,
      enabled: true,
    });
    setLabel('');
    setPhoneNum('');
    setModalVisible(false);
  };

  const runTask = (item: ScheduledRedial) => {
    setPhoneNumber(item.phoneNumber);
    setAttempts(item.attempts);
    setIntervalSec(item.intervalSec);
    if (navigationRef.isReady()) {
      navigationRef.navigate('ActiveRedial', {
        phoneNumber: item.phoneNumber,
        attempts: item.attempts,
        interval: item.intervalSec,
        simSlot: item.simSlot,
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bg-base">
      <View className="flex-row items-center justify-between px-5 pt-3 pb-3">
        <Text className="text-fg-primary text-xl font-bold">Schedules</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.addBtn}
        >
          <Feather name="plus" size={18} color="#0E1015" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={schedules}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
        ListEmptyComponent={
          <View className="items-center justify-center mt-24">
            <View style={styles.emptyIcon}>
              <Feather name="calendar" size={24} color="#5E6478" />
            </View>
            <Text className="text-fg-secondary text-sm font-medium mt-3">
              No scheduled tasks
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <GlassCard active={item.enabled} className="mb-3 p-4">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-fg-primary text-2xl font-extrabold">
                  {item.time}
                </Text>
                <Text className="text-fg-secondary text-xs font-medium mt-0.5">
                  {item.label} • {item.phoneNumber}
                </Text>
              </View>

              <Switch
                value={item.enabled}
                onValueChange={() => toggleSchedule(item.id)}
                trackColor={{ false: '#1E222D', true: '#3B456E' }}
                thumbColor={item.enabled ? '#8B9DFF' : '#5E6478'}
              />
            </View>

            <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-border-subtle">
              <View className="flex-row items-center">
                {item.days.map(d => (
                  <View key={d} style={styles.dayChip}>
                    <Text className="text-fg-secondary text-[10px] font-bold">
                      {d}
                    </Text>
                  </View>
                ))}
              </View>

              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={() => runTask(item)}
                  style={styles.iconAction}
                >
                  <Feather name="play" size={14} color="#6EE7B7" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => removeSchedule(item.id)}
                  style={[styles.iconAction, { marginLeft: 8 }]}
                >
                  <Feather name="trash-2" size={14} color="#FDA4AF" />
                </TouchableOpacity>
              </View>
            </View>
          </GlassCard>
        )}
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-black/75 justify-end">
          <View style={styles.modalSheet}>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-fg-primary text-lg font-bold">
                New Schedule
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={20} color="#949AB1" />
              </TouchableOpacity>
            </View>

            <TextInput
              value={label}
              onChangeText={setLabel}
              placeholder="Label"
              placeholderTextColor="#5E6478"
              style={styles.input}
            />
            <View className="flex-row justify-between">
              <TextInput
                value={phoneNum}
                onChangeText={setPhoneNum}
                placeholder="Phone number"
                placeholderTextColor="#5E6478"
                keyboardType="phone-pad"
                style={[styles.input, { width: '58%' }]}
              />
              <TextInput
                value={time}
                onChangeText={setTime}
                placeholder="09:00 AM"
                placeholderTextColor="#5E6478"
                style={[styles.input, { width: '39%' }]}
              />
            </View>

            <View className="flex-row justify-between my-2">
              {DAY_KEYS.map((key, idx) => {
                const active = selectedDays.includes(key);
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => toggleDay(key)}
                    style={[styles.dayCircle, active && styles.dayCircleActive]}
                  >
                    <Text
                      style={{
                        color: active ? '#0E1015' : '#949AB1',
                        fontWeight: '800',
                        fontSize: 12,
                      }}
                    >
                      {DAYS[idx]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View className="flex-row justify-between mt-2 mb-4">
              <TextInput
                value={att}
                onChangeText={setAtt}
                placeholder="Attempts"
                placeholderTextColor="#5E6478"
                keyboardType="number-pad"
                style={[styles.input, { width: '48%', marginBottom: 0 }]}
              />
              <TextInput
                value={intSec}
                onChangeText={setIntSec}
                placeholder="Interval (s)"
                placeholderTextColor="#5E6478"
                keyboardType="number-pad"
                style={[styles.input, { width: '48%', marginBottom: 0 }]}
              />
            </View>

            <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
              <Text className="text-bg-base text-sm font-extrabold">
                Save Task
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#8B9DFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: '#161922',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#1E222D',
    marginRight: 5,
  },
  iconAction: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#1E222D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSheet: {
    backgroundColor: '#161922',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 22,
    borderTopWidth: 1,
    borderColor: '#222634',
  },
  input: {
    backgroundColor: '#0E1015',
    color: '#ECEFF4',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#222634',
  },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#0E1015',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleActive: {
    backgroundColor: '#8B9DFF',
  },
  saveBtn: {
    height: 52,
    borderRadius: 20,
    backgroundColor: '#8B9DFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
