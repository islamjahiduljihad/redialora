import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import GlassCard from '../common/GlassCard';
import { useRedialStore } from '../../store/useRedialStore';

interface NumericStepperRowProps {
  icon: string;
  label: string;
  unit?: string;
  value: number;
  onChange: (val: number) => void;
  allowInfinite?: boolean;
  step?: number;
  disabled?: boolean;
}

function NumericStepperRow({
  icon,
  label,
  unit = '',
  value,
  onChange,
  allowInfinite = false,
  step = 1,
  disabled = false,
}: NumericStepperRowProps) {
  const [textVal, setTextVal] = useState(
    value === 0 && allowInfinite ? '∞' : String(value),
  );

  useEffect(() => {
    setTextVal(value === 0 && allowInfinite ? '∞' : String(value));
  }, [value, allowInfinite]);

  const handleTextChange = (txt: string) => {
    const cleaned = txt.replace(/[^0-9]/g, '');
    setTextVal(cleaned);
    if (cleaned !== '') {
      onChange(parseInt(cleaned, 10));
    }
  };

  const handleBlur = () => {
    if (textVal === '' || isNaN(Number(textVal))) {
      setTextVal(value === 0 && allowInfinite ? '∞' : String(value));
    }
  };

  return (
    <View style={[styles.rowContainer, disabled && { opacity: 0.45 }]}>
      {/* Left Icon & Short Label */}
      <View className="flex-row items-center">
        <View style={styles.iconBox}>
          <Feather name={icon} size={17} color="#8B9DFF" />
        </View>
        <View className="ml-3">
          <Text className="text-fg-primary text-sm font-bold">{label}</Text>
          {unit ? (
            <Text className="text-fg-muted text-[11px] font-medium">
              {unit}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Right Direct Input + Stepper Pill */}
      <View className="flex-row items-center">
        {allowInfinite && (
          <TouchableOpacity
            onPress={() => onChange(value === 0 ? 10 : 0)}
            style={[styles.infBtn, value === 0 && styles.infBtnActive]}
          >
            <Feather
              name="Command"
              size={13}
              color={value === 0 ? '#8B9DFF' : '#5E6478'}
            />
          </TouchableOpacity>
        )}

        <View style={styles.stepperPill}>
          <TouchableOpacity
            disabled={disabled}
            onPress={() =>
              onChange(Math.max(allowInfinite ? 0 : 1, value - step))
            }
            style={styles.stepBtn}
          >
            <Feather name="minus" size={15} color="#949AB1" />
          </TouchableOpacity>

          <TextInput
            editable={!disabled}
            value={textVal}
            onChangeText={handleTextChange}
            onBlur={handleBlur}
            keyboardType="number-pad"
            selectTextOnFocus
            maxLength={3}
            style={styles.numericInput}
          />

          <TouchableOpacity
            disabled={disabled}
            onPress={() => onChange(value === 0 ? 5 : value + step)}
            style={styles.stepBtn}
          >
            <Feather name="plus" size={15} color="#ECEFF4" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default function BentoConfigGrid() {
  const {
    attempts,
    setAttempts,
    intervalSec,
    setIntervalSec,
    ringDurationSec,
    setRingDurationSec,
    autoSpeaker,
    toggleAutoSpeaker,
    vibrateOnConnect,
    toggleVibrateOnConnect,
    autoHangup,
    toggleAutoHangup,
  } = useRedialStore();

  return (
    <View className="mx-5">
      {/* Group 1: Unified Timing & Loop Parameters */}
      <GlassCard className="mb-3 p-3.5">
        <NumericStepperRow
          icon="repeat"
          label="Attempts"
          unit={attempts === 0 ? 'Infinite loop' : 'Total calls'}
          value={attempts}
          onChange={setAttempts}
          allowInfinite
        />

        <View style={styles.divider} />

        <NumericStepperRow
          icon="clock"
          label="Interval"
          unit="Seconds between calls"
          value={intervalSec}
          onChange={setIntervalSec}
        />

        <View style={styles.divider} />

        <NumericStepperRow
          icon="phone-off"
          label="Ring Cutoff"
          unit="Auto hang-up seconds"
          value={ringDurationSec}
          onChange={setRingDurationSec}
          step={5}
          disabled={!autoHangup}
        />
      </GlassCard>

      {/* Group 2: Icon-Driven Quick Action Toggles (3 Visual Tiles) */}
      <View className="flex-row justify-between mb-4">
        {/* Tile 1: Auto Speaker */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={toggleAutoSpeaker}
          style={[
            styles.toggleTile,
            autoSpeaker ? styles.toggleTileActive : styles.toggleTileInactive,
          ]}
        >
          <View
            style={[
              styles.tileIconCircle,
              autoSpeaker ? styles.tileIconActive : styles.tileIconInactive,
            ]}
          >
            <Feather
              name={autoSpeaker ? 'volume-2' : 'volume-x'}
              size={18}
              color={autoSpeaker ? '#8B9DFF' : '#5E6478'}
            />
          </View>
          <Text
            style={[
              styles.tileLabel,
              { color: autoSpeaker ? '#ECEFF4' : '#949AB1' },
            ]}
          >
            Speaker
          </Text>
        </TouchableOpacity>

        {/* Tile 2: Auto Cutoff */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={toggleAutoHangup}
          style={[
            styles.toggleTile,
            autoHangup ? styles.toggleTileActive : styles.toggleTileInactive,
          ]}
        >
          <View
            style={[
              styles.tileIconCircle,
              autoHangup ? styles.tileIconActive : styles.tileIconInactive,
            ]}
          >
            <Feather
              name="slash"
              size={18}
              color={autoHangup ? '#8B9DFF' : '#5E6478'}
            />
          </View>
          <Text
            style={[
              styles.tileLabel,
              { color: autoHangup ? '#ECEFF4' : '#949AB1' },
            ]}
          >
            Cutoff
          </Text>
        </TouchableOpacity>

        {/* Tile 3: Vibrate */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={toggleVibrateOnConnect}
          style={[
            styles.toggleTile,
            vibrateOnConnect
              ? styles.toggleTileActive
              : styles.toggleTileInactive,
          ]}
        >
          <View
            style={[
              styles.tileIconCircle,
              vibrateOnConnect
                ? styles.tileIconActive
                : styles.tileIconInactive,
            ]}
          >
            <Feather
              name="smartphone"
              size={18}
              color={vibrateOnConnect ? '#8B9DFF' : '#5E6478'}
            />
          </View>
          <Text
            style={[
              styles.tileLabel,
              { color: vibrateOnConnect ? '#ECEFF4' : '#949AB1' },
            ]}
          >
            Haptics
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  divider: {
    height: 1,
    backgroundColor: '#222634',
    marginVertical: 8,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#1E222D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infBtn: {
    width: 34,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#1E222D',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  infBtnActive: {
    backgroundColor: '#232946',
    borderColor: '#3B456E',
  },
  stepperPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0E1015',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#222634',
    padding: 3,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#1E222D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numericInput: {
    minWidth: 48,
    textAlign: 'center',
    color: '#ECEFF4',
    fontSize: 16,
    fontWeight: '800',
    paddingHorizontal: 6,
    paddingVertical: 0,
  },
  toggleTile: {
    width: '31.5%',
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  toggleTileInactive: {
    backgroundColor: '#161922',
    borderColor: '#222634',
  },
  toggleTileActive: {
    backgroundColor: '#1B2032',
    borderColor: '#3B456E',
  },
  tileIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  tileIconInactive: {
    backgroundColor: '#1E222D',
  },
  tileIconActive: {
    backgroundColor: '#232946',
  },
  tileLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
});
