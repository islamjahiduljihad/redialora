import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useRedialStore } from '../../store/useRedialStore';

export default function Header() {
  const resetConfig = useRedialStore(s => s.resetConfig);

  return (
    <View className="flex-row items-center justify-between px-5 pt-3 pb-3">
      <View className="flex-row items-center">
        <View style={styles.logoBox}>
          <Feather name="phone-forwarded" size={18} color="#8B9DFF" />
        </View>
        <Text className="text-fg-primary text-lg font-bold tracking-tight ml-3">
          Redialora
        </Text>
      </View>

      <TouchableOpacity
        onPress={resetConfig}
        activeOpacity={0.7}
        style={styles.iconBtn}
      >
        <Feather name="rotate-ccw" size={16} color="#949AB1" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  logoBox: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#232946',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: '#161922',
    borderWidth: 1,
    borderColor: '#222634',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
