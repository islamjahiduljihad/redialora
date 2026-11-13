import { NativeModules, NativeEventEmitter } from 'react-native';

export type CallStateType = 'IDLE' | 'RINGING' | 'OFFHOOK' | 'UNKNOWN';

export interface SimInfo {
  slotIndex: number;
  subscriptionId: number;
  carrierName: string;
  number: string;
}

export interface DeviceContact {
  id: string;
  name: string;
  phoneNumber: string;
}

interface IRedialModule {
  getActiveSims(): Promise<SimInfo[]>;
  startCall(phoneNumber: string, simSlot: number): Promise<boolean>;
  endCall(): Promise<boolean>;
  setSpeakerphoneOn(enable: boolean): void;
  startCallStateListener(): void;
  stopCallStateListener(): void;
  getDeviceContacts(): Promise<DeviceContact[]>;
}

const { RedialModule } = NativeModules;

export const redialEmitter = new NativeEventEmitter(RedialModule);

export default RedialModule as IRedialModule;
