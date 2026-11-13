/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  BackHandler,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';

import GlassCard from '../components/common/GlassCard';
import { useRedialEngine } from '../hooks/useRedialEngine';
import { useRedialStore } from '../store/useRedialStore';
import RedialModule from '../native/RedialModule';
import { navigationRef } from '../navigation/navigationRef';

export default function ActiveRedialScreen() {
  const {
    phoneNumber,
    attempts,
    simSlot,
    availableSims,
    autoSpeaker,
    addHistoryItem,
  } = useRedialStore();

  const [speakerOn, setSpeakerOn] = useState<boolean>(autoSpeaker);
  const hasLoggedRef = useRef<boolean>(false);

  const { status, currentAttempt, countdown, elapsedSec, stopEngine } =
    useRedialEngine();

  const activeSimObj = availableSims.find(s => s.slotIndex === simSlot);
  const simLabel = activeSimObj ? activeSimObj.carrierName : '';

  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleStopAndExit();
      return true;
    });
    return () => sub.remove();
  }, [currentAttempt, elapsedSec]);

  const recordSession = (finalStatus: 'COMPLETED' | 'STOPPED') => {
    if (hasLoggedRef.current) return;
    hasLoggedRef.current = true;
    addHistoryItem({
      phoneNumber,
      totalAttempts: currentAttempt,
      maxAttempts: attempts,
      durationSec: elapsedSec,
      status: finalStatus,
      simCarrier: simLabel || 'Default',
      simSlot,
    });
  };

  useEffect(() => {
    if (status === 'COMPLETED') {
      recordSession('COMPLETED');
    }
  }, [status]);

  const handleStopAndExit = async () => {
    recordSession(status === 'COMPLETED' ? 'COMPLETED' : 'STOPPED');
    await stopEngine();
    if (navigationRef.isReady() && navigationRef.canGoBack()) {
      navigationRef.goBack();
    }
  };

  const toggleLiveSpeaker = () => {
    const next = !speakerOn;
    setSpeakerOn(next);
    RedialModule.setSpeakerphoneOn(next);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const isWaiting = status === 'WAITING_NEXT';
  const isCompleted = status === 'COMPLETED';
  const toneColor = isWaiting ? '#6EE7B7' : '#8B9DFF';

  return (
    <SafeAreaView className="flex-1 bg-bg-base justify-between px-6 py-5">
      {/* Minimal Status Pill Bar */}
      <View className="flex-row items-center justify-between">
        <View style={styles.pillBadge}>
          <View style={[styles.dot, { backgroundColor: toneColor }]} />
          <Text className="text-fg-primary text-xs font-bold">
            {status === 'DIALING'
              ? 'Dialing'
              : isWaiting
              ? 'Cooldown'
              : isCompleted
              ? 'Done'
              : 'Ready'}
          </Text>
        </View>

        {simLabel ? (
          <View style={styles.pillBadge}>
            <Feather name="cpu" size={12} color="#8B9DFF" />
            <Text className="text-fg-secondary text-xs font-bold ml-1.5">
              {simLabel}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Center Visual Pulse & Number */}
      <View className="items-center justify-center">
        <View className="w-52 h-52 items-center justify-center">
          {!isCompleted && (
            <Animated.View
              style={[
                styles.pulseRing,
                {
                  borderColor: toneColor,
                  transform: [
                    {
                      scale: pulseAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.7, 1.45],
                      }),
                    },
                  ],
                  opacity: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.6, 0],
                  }),
                },
              ]}
            />
          )}

          <View style={[styles.coreCircle, { borderColor: toneColor }]}>
            {isWaiting ? (
              <Text
                style={{ color: toneColor }}
                className="text-4xl font-extrabold"
              >
                {countdown}s
              </Text>
            ) : isCompleted ? (
              <Feather name="check" size={44} color="#6EE7B7" />
            ) : (
              <Feather name="phone-call" size={38} color="#8B9DFF" />
            )}
          </View>
        </View>

        <Text className="text-fg-primary text-3xl font-extrabold tracking-wider mt-4">
          {phoneNumber}
        </Text>
      </View>

      {/* Visual Metric Bar + Stop Controls */}
      <View>
        <GlassCard className="flex-row items-center justify-around py-4 mb-4">
          <View className="items-center">
            <Feather name="repeat" size={16} color="#8B9DFF" />
            <Text className="text-fg-primary text-xl font-extrabold mt-1">
              {currentAttempt} / {attempts === 0 ? '∞' : attempts}
            </Text>
          </View>

          <View style={styles.vDivider} />

          <View className="items-center">
            <Feather name="clock" size={16} color="#6EE7B7" />
            <Text className="text-fg-primary text-xl font-extrabold mt-1">
              {formatTime(elapsedSec)}
            </Text>
          </View>
        </GlassCard>

        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={toggleLiveSpeaker}
            activeOpacity={0.8}
            style={[styles.speakerBtn, speakerOn && styles.speakerBtnActive]}
          >
            <Feather
              name={speakerOn ? 'volume-2' : 'volume-x'}
              size={20}
              color={speakerOn ? '#8B9DFF' : '#949AB1'}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleStopAndExit}
            activeOpacity={0.85}
            style={styles.stopBtn}
          >
            <Feather
              name={isCompleted ? 'check' : 'phone-off'}
              size={18}
              color="#FDA4AF"
            />
            <Text style={styles.stopText}>
              {isCompleted ? 'Close' : 'Stop'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161922',
    borderWidth: 1,
    borderColor: '#222634',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  pulseRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
  },
  coreCircle: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: '#161922',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#222634',
  },
  speakerBtn: {
    width: 60,
    height: 60,
    borderRadius: 24,
    backgroundColor: '#161922',
    borderWidth: 1,
    borderColor: '#222634',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakerBtnActive: {
    backgroundColor: '#232946',
    borderColor: '#3B456E',
  },
  stopBtn: {
    flex: 1,
    marginLeft: 12,
    height: 60,
    borderRadius: 24,
    backgroundColor: '#311B24',
    borderWidth: 1,
    borderColor: '#522938',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopText: {
    color: '#FDA4AF',
    fontSize: 16,
    fontWeight: '800',
    marginLeft: 10,
  },
});
