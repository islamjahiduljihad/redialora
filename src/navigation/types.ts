import { NavigatorScreenParams } from '@react-navigation/native';

export type BottomTabParamList = {
  Dialer: undefined;
  Contacts: undefined;
  Schedule: undefined;
  History: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<BottomTabParamList>;
  ActiveRedial: {
    phoneNumber: string;
    attempts: number;
    interval: number;
    simSlot: number;
  };
};
