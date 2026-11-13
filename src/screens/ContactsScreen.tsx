import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
  Modal,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';

import GlassCard from '../components/common/GlassCard';
import RedialModule, { DeviceContact } from '../native/RedialModule';
import { useRedialStore, SpeedDialPreset } from '../store/useRedialStore';
import { navigationRef } from '../navigation/navigationRef';

export default function ContactsScreen() {
  const {
    presets,
    addPreset,
    removePreset,
    setPhoneNumber,
    setAttempts,
    setIntervalSec,
  } = useRedialStore();

  const [contacts, setContacts] = useState<DeviceContact[]>([]);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetNumber, setPresetNumber] = useState('');
  const [presetAttempts, setPresetAttempts] = useState('10');
  const [presetInterval, setPresetInterval] = useState('5');

  const loadContacts = async () => {
    if (Platform.OS !== 'android') return;
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
    );
    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      const list = await RedialModule.getDeviceContacts();
      setContacts(list);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const filtered = contacts.filter(
    c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phoneNumber.includes(search),
  );

  const launchPreset = (p: SpeedDialPreset) => {
    setPhoneNumber(p.phoneNumber);
    setAttempts(p.attempts);
    setIntervalSec(p.intervalSec);
    if (navigationRef.isReady()) {
      navigationRef.navigate('ActiveRedial', {
        phoneNumber: p.phoneNumber,
        attempts: p.attempts,
        interval: p.intervalSec,
        simSlot: p.simSlot,
      });
    }
  };

  const selectContact = (c: DeviceContact, direct: boolean) => {
    setPhoneNumber(c.phoneNumber);
    if (!navigationRef.isReady()) return;
    if (direct) {
      navigationRef.navigate('ActiveRedial', {
        phoneNumber: c.phoneNumber,
        attempts: 10,
        interval: 5,
        simSlot: 0,
      });
    } else {
      navigationRef.navigate('MainTabs', { screen: 'Dialer' });
    }
  };

  const savePreset = () => {
    if (!presetName.trim() || !presetNumber.trim()) return;
    addPreset({
      name: presetName.trim(),
      phoneNumber: presetNumber.trim(),
      attempts: parseInt(presetAttempts, 10) || 10,
      intervalSec: parseInt(presetInterval, 10) || 5,
      simSlot: 0,
    });
    setPresetName('');
    setPresetNumber('');
    setModalVisible(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-bg-base">
      {/* Top Bar */}
      <View className="flex-row items-center justify-between px-5 pt-3 pb-3">
        <Text className="text-fg-primary text-xl font-bold">Contacts</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.addBtn}
        >
          <Feather name="plus" size={18} color="#0E1015" />
        </TouchableOpacity>
      </View>

      {/* Search Pill */}
      <View style={styles.searchBox}>
        <Feather name="search" size={17} color="#5E6478" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search..."
          placeholderTextColor="#5E6478"
          className="flex-1 text-fg-primary text-sm ml-3 py-2"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Feather name="x" size={16} color="#949AB1" />
          </TouchableOpacity>
        )}
      </View>

      {/* Speed Dial Pills */}
      {presets.length > 0 && (
        <View className="mb-3">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {presets.map(p => (
              <TouchableOpacity
                key={p.id}
                onPress={() => launchPreset(p)}
                onLongPress={() => removePreset(p.id)}
                activeOpacity={0.8}
                style={styles.presetCard}
              >
                <View className="flex-row items-center justify-between mb-2">
                  <View style={styles.zapIcon}>
                    <Feather name="zap" size={14} color="#8B9DFF" />
                  </View>
                  <Text className="text-fg-secondary text-[11px] font-bold">
                    {p.attempts}x
                  </Text>
                </View>
                <Text
                  numberOfLines={1}
                  className="text-fg-primary text-xs font-bold"
                >
                  {p.name}
                </Text>
                <Text
                  numberOfLines={1}
                  className="text-fg-muted text-[11px] mt-0.5"
                >
                  {p.phoneNumber}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Contact List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id + item.phoneNumber}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => selectContact(item, false)}
          >
            <GlassCard className="mb-2.5 p-3.5 flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View style={styles.avatar}>
                  <Text className="text-accent text-sm font-bold">
                    {item.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View className="flex-1 ml-3">
                  <Text
                    numberOfLines={1}
                    className="text-fg-primary text-sm font-bold"
                  >
                    {item.name}
                  </Text>
                  <Text className="text-fg-secondary text-xs mt-0.5">
                    {item.phoneNumber}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => selectContact(item, true)}
                style={styles.callIconBtn}
              >
                <Feather name="phone-forwarded" size={15} color="#8B9DFF" />
              </TouchableOpacity>
            </GlassCard>
          </TouchableOpacity>
        )}
      />

      {/* Minimal Preset Modal */}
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
                New Preset
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Feather name="x" size={20} color="#949AB1" />
              </TouchableOpacity>
            </View>

            <TextInput
              value={presetName}
              onChangeText={setPresetName}
              placeholder="Label"
              placeholderTextColor="#5E6478"
              style={styles.input}
            />
            <TextInput
              value={presetNumber}
              onChangeText={setPresetNumber}
              placeholder="Phone number"
              placeholderTextColor="#5E6478"
              keyboardType="phone-pad"
              style={styles.input}
            />

            <View className="flex-row justify-between mb-4">
              <TextInput
                value={presetAttempts}
                onChangeText={setPresetAttempts}
                placeholder="Attempts"
                placeholderTextColor="#5E6478"
                keyboardType="number-pad"
                style={[styles.input, { width: '48%', marginBottom: 0 }]}
              />
              <TextInput
                value={presetInterval}
                onChangeText={setPresetInterval}
                placeholder="Interval (s)"
                placeholderTextColor="#5E6478"
                keyboardType="number-pad"
                style={[styles.input, { width: '48%', marginBottom: 0 }]}
              />
            </View>

            <TouchableOpacity onPress={savePreset} style={styles.saveBtn}>
              <Text className="text-bg-base text-sm font-extrabold">Save</Text>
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
  searchBox: {
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#161922',
    borderWidth: 1,
    borderColor: '#222634',
    flexDirection: 'row',
    alignItems: 'center',
  },
  presetCard: {
    width: 125,
    padding: 12,
    borderRadius: 22,
    backgroundColor: '#161922',
    borderWidth: 1,
    borderColor: '#222634',
    marginRight: 10,
  },
  zapIcon: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: '#232946',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#1E222D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#232946',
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
  saveBtn: {
    height: 52,
    borderRadius: 20,
    backgroundColor: '#8B9DFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
