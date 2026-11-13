import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import RedialModule from '../../native/RedialModule';
import { useRedialStore } from '../../store/useRedialStore';

export default function SimSelector() {
  const { simSlot, setSimSlot, availableSims, setAvailableSims } =
    useRedialStore();

  useEffect(() => {
    let mounted = true;
    const fetchSims = async () => {
      if (Platform.OS !== 'android') return;
      try {
        const hasPerm = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
        );
        if (!hasPerm) {
          const status = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
          );
          if (status !== PermissionsAndroid.RESULTS.GRANTED) return;
        }
        const sims = await RedialModule.getActiveSims();
        if (mounted && Array.isArray(sims)) {
          setAvailableSims(sims);
        }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e) {
        // Ignore silently
      }
    };
    fetchSims();
    return () => {
      mounted = false;
    };
  }, [setAvailableSims]);

  // যদি ফোনে ১টি বা ০টি সিম থাকে, তাহলে এই সেকশন সম্পূর্ণ হাইড থাকবে
  if (!availableSims || availableSims.length <= 1) {
    return null;
  }

  return (
    <View style={styles.container}>
      {availableSims.map(sim => {
        const isSelected = simSlot === sim.slotIndex;
        return (
          <TouchableOpacity
            key={`sim-${sim.slotIndex}`}
            onPress={() => setSimSlot(sim.slotIndex)}
            activeOpacity={0.8}
            style={[
              styles.simPill,
              isSelected ? styles.simPillActive : styles.simPillInactive,
            ]}
          >
            <View
              style={[
                styles.slotBadge,
                isSelected ? styles.slotBadgeActive : styles.slotBadgeInactive,
              ]}
            >
              <Text
                style={[
                  styles.slotText,
                  { color: isSelected ? '#232946' : '#949AB1' },
                ]}
              >
                {sim.slotIndex + 1}
              </Text>
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.carrierText,
                { color: isSelected ? '#ECEFF4' : '#949AB1' },
              ]}
            >
              {sim.carrierName}
            </Text>
          </TouchableOpacity>
        );
      })}

      {/* System Ask Option */}
      <TouchableOpacity
        onPress={() => setSimSlot(-1)}
        activeOpacity={0.8}
        style={[
          styles.askPill,
          simSlot === -1 ? styles.simPillActive : styles.simPillInactive,
        ]}
      >
        <Feather
          name="help-circle"
          size={15}
          color={simSlot === -1 ? '#8B9DFF' : '#5E6478'}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 5,
    borderRadius: 22,
    backgroundColor: '#161922',
    borderWidth: 1,
    borderColor: '#222634',
    flexDirection: 'row',
    alignItems: 'center',
  },
  simPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 17,
    marginRight: 4,
  },
  askPill: {
    width: 44,
    height: 40,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  simPillActive: {
    backgroundColor: '#232946',
    borderWidth: 1,
    borderColor: '#3B456E',
  },
  simPillInactive: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  slotBadge: {
    width: 18,
    height: 18,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  slotBadgeActive: {
    backgroundColor: '#8B9DFF',
  },
  slotBadgeInactive: {
    backgroundColor: '#1E222D',
  },
  slotText: {
    fontSize: 10,
    fontWeight: '800',
  },
  carrierText: {
    fontSize: 13,
    fontWeight: '700',
    maxWidth: 110,
  },
});
