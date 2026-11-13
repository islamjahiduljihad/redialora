/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useRef, useState, useCallback } from 'react';
import { Vibration } from 'react-native';
import RedialModule, {
  redialEmitter,
  CallStateType,
} from '../native/RedialModule';
import { useRedialStore } from '../store/useRedialStore';
import { requestRedialPermissions } from '../utils/permissions';

export type RedialStatus =
  | 'PREPARING'
  | 'DIALING'
  | 'WAITING_NEXT'
  | 'COMPLETED'
  | 'STOPPED';

export function useRedialEngine(onFinish?: () => void) {
  const {
    phoneNumber,
    attempts,
    intervalSec,
    ringDurationSec,
    simSlot,
    autoSpeaker,
    vibrateOnConnect,
    autoHangup,
  } = useRedialStore();

  const [status, setStatus] = useState<RedialStatus>('PREPARING');
  const [currentAttempt, setCurrentAttempt] = useState<number>(1);
  const [countdown, setCountdown] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  const isRunningRef = useRef<boolean>(false);
  const attemptRef = useRef<number>(1);
  const wasOffhookRef = useRef<boolean>(false);
  const hangupTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const clearTimers = () => {
    if (hangupTimeoutRef.current) clearTimeout(hangupTimeoutRef.current);
    if (countdownIntervalRef.current)
      clearInterval(countdownIntervalRef.current);
  };

  // মেইন কল ট্রিগার ফাংশন
  const makeCall = useCallback(
    async (attemptNum: number) => {
      if (!isRunningRef.current) return;

      setStatus('DIALING');
      setCurrentAttempt(attemptNum);
      wasOffhookRef.current = false;

      try {
        await RedialModule.startCall(phoneNumber, simSlot);

        if (autoSpeaker) {
          setTimeout(() => RedialModule.setSpeakerphoneOn(true), 1500);
        }

        // Auto Hang-up Timer (নির্দিষ্ট সেকেন্ড রিং হওয়ার পর অটো কেটে দেবে)
        if (autoHangup) {
          hangupTimeoutRef.current = setTimeout(async () => {
            if (isRunningRef.current) {
              await RedialModule.endCall();
            }
          }, ringDurationSec * 1000);
        }
      } catch (e) {
        stopEngine();
      }
    },
    [phoneNumber, simSlot, autoSpeaker, autoHangup, ringDurationSec],
  );

  // পরবর্তী কলের জন্য কাউন্টডাউন
  const scheduleNextCall = useCallback(() => {
    if (!isRunningRef.current) return;

    const nextAttempt = attemptRef.current + 1;
    // চেক করা হচ্ছে লিমিট শেষ কি না (0 মানে Infinite)
    if (attempts !== 0 && nextAttempt > attempts) {
      isRunningRef.current = false;
      setStatus('COMPLETED');
      if (vibrateOnConnect) Vibration.vibrate(400);
      return;
    }

    attemptRef.current = nextAttempt;
    setStatus('WAITING_NEXT');
    setCountdown(intervalSec);

    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (countdownIntervalRef.current)
            clearInterval(countdownIntervalRef.current);
          makeCall(nextAttempt);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [attempts, intervalSec, makeCall, vibrateOnConnect]);

  // ইঞ্জিন স্টপ করার ফাংশন
  const stopEngine = useCallback(async () => {
    isRunningRef.current = false;
    clearTimers();
    RedialModule.stopCallStateListener();
    RedialModule.setSpeakerphoneOn(false);
    await RedialModule.endCall();
    setStatus('STOPPED');
    if (onFinish) onFinish();
  }, [onFinish]);

  // ইঞ্জিন স্টার্ট ও ইভেন্ট লিসেনার
  useEffect(() => {
    let elapsedTimer: NodeJS.Timeout;

    const init = async () => {
      const hasPerm = await requestRedialPermissions();
      if (!hasPerm) {
        if (onFinish) onFinish();
        return;
      }

      isRunningRef.current = true;
      RedialModule.startCallStateListener();
      makeCall(1);

      elapsedTimer = setInterval(() => {
        if (isRunningRef.current) {
          setElapsedSec(prev => prev + 1);
        }
      }, 1000);
    };

    const sub = redialEmitter.addListener(
      'onCallStateChanged',
      (event: { state: CallStateType }) => {
        if (!isRunningRef.current) return;

        if (event.state === 'OFFHOOK') {
          wasOffhookRef.current = true;
          if (vibrateOnConnect) Vibration.vibrate(150);
        } else if (event.state === 'IDLE' && wasOffhookRef.current) {
          // কল কেটে গেছে বা বিজি ছিল -> এবার পরের কলের প্রস্তুতি নাও
          wasOffhookRef.current = false;
          if (hangupTimeoutRef.current) clearTimeout(hangupTimeoutRef.current);
          scheduleNextCall();
        }
      },
    );

    init();

    return () => {
      isRunningRef.current = false;
      clearTimers();
      clearInterval(elapsedTimer);
      sub.remove();
      RedialModule.stopCallStateListener();
    };
  }, []);

  return {
    status,
    currentAttempt,
    countdown,
    elapsedSec,
    stopEngine,
  };
}
