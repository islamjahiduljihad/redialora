import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Clipboard,
  StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useRedialStore, SpeedDialPreset } from '../../store/useRedialStore';

interface NumberInputCardProps {
  onOpenContacts?: () => void;
}

export default function NumberInputCard({
  onOpenContacts,
}: NumberInputCardProps) {
  const {
    phoneNumber,
    setPhoneNumber,
    setAttempts,
    setIntervalSec,
    presets,
    history,
  } = useRedialStore();

  const handlePaste = async () => {
    const text = await Clipboard.getString();
    if (text) {
      setPhoneNumber(text.replace(/[^0-9+*#]/g, ''));
    }
  };

  const handleBackspace = () => {
    if (phoneNumber.length > 0) {
      setPhoneNumber(phoneNumber.slice(0, -1));
    }
  };

  const applyPreset = (p: SpeedDialPreset) => {
    setPhoneNumber(p.phoneNumber);
    setAttempts(p.attempts);
    setIntervalSec(p.intervalSec);
  };

  const recentUnique = Array.from(
    new Set(history.map(h => h.phoneNumber)),
  ).slice(0, 3);

  return (
    <View style={styles.card}>
      {/* Top Status & Utility Row */}
      <View style={styles.topRow}>
        <View style={styles.statusTag}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor:
                  phoneNumber.length >= 3 ? '#6EE7B7' : '#8B9DFF',
              },
            ]}
          />
          <Text style={styles.statusText}>
            {phoneNumber.length >= 3 ? 'READY TO DIAL' : 'TARGET NUMBER'}
          </Text>
        </View>

        <View style={styles.topActions}>
          <TouchableOpacity
            onPress={handlePaste}
            activeOpacity={0.75}
            style={styles.pillBtn}
          >
            <Feather name="clipboard" size={13} color="#949AB1" />
            <Text style={styles.pillBtnText}>Paste</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onOpenContacts}
            activeOpacity={0.75}
            style={[styles.pillBtn, styles.contactPillBtn]}
          >
            <Feather name="users" size={13} color="#8B9DFF" />
            <Text style={[styles.pillBtnText, { color: '#8B9DFF' }]}>Book</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Hero Number Input */}
      <View style={styles.inputRow}>
        <TextInput
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          placeholder="01XXX-XXXXXX"
          placeholderTextColor="#363C4F"
          keyboardType="phone-pad"
          style={styles.heroInput}
        />

        {phoneNumber.length > 0 && (
          <TouchableOpacity
            onPress={handleBackspace}
            onLongPress={() => setPhoneNumber('')}
            activeOpacity={0.7}
            style={styles.clearBtn}
          >
            <Feather name="delete" size={18} color="#FDA4AF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Quick Presets & Recent Chips Strip */}
      {(presets.length > 0 || recentUnique.length > 0) && (
        <View style={styles.chipsSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {presets.map(p => {
              const isCurrent = phoneNumber === p.phoneNumber;
              return (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => applyPreset(p)}
                  activeOpacity={0.8}
                  style={[
                    styles.quickChip,
                    isCurrent && styles.quickChipActive,
                  ]}
                >
                  <Feather
                    name="zap"
                    size={11}
                    color={isCurrent ? '#8B9DFF' : '#6EE7B7'}
                  />
                  <Text
                    style={[
                      styles.chipTitle,
                      isCurrent && { color: '#ECEFF4' },
                    ]}
                  >
                    {p.name}
                  </Text>
                  <View style={styles.chipMetaBadge}>
                    <Text style={styles.chipMetaText}>{p.attempts}x</Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            {recentUnique.map(num => {
              const isCurrent = phoneNumber === num;
              return (
                <TouchableOpacity
                  key={num}
                  onPress={() => setPhoneNumber(num)}
                  activeOpacity={0.8}
                  style={[
                    styles.quickChip,
                    isCurrent && styles.quickChipActive,
                  ]}
                >
                  <Feather name="clock" size={11} color="#949AB1" />
                  <Text style={styles.chipTitle}>{num}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 28,
    backgroundColor: '#161922',
    borderWidth: 1,
    borderColor: '#242938',
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0E1015',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#222634',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    color: '#949AB1',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E222D',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
    marginLeft: 8,
  },
  contactPillBtn: {
    backgroundColor: '#232946',
    borderWidth: 1,
    borderColor: '#3B456E',
  },
  pillBtnText: {
    color: '#ECEFF4',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  heroInput: {
    flex: 1,
    color: '#ECEFF4',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 1.2,
    paddingVertical: 4,
  },
  clearBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#311B24',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  chipsSection: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#222634',
  },
  chipsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0E1015',
    borderWidth: 1,
    borderColor: '#222634',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginRight: 8,
  },
  quickChipActive: {
    backgroundColor: '#232946',
    borderColor: '#3B456E',
  },
  chipTitle: {
    color: '#949AB1',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 5,
  },
  chipMetaBadge: {
    backgroundColor: '#1E222D',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 6,
    marginLeft: 6,
  },
  chipMetaText: {
    color: '#8B9DFF',
    fontSize: 9,
    fontWeight: '800',
  },
});
