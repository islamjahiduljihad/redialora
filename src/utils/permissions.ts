import { PermissionsAndroid, Platform, Alert } from 'react-native';

export async function requestRedialPermissions(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;

  try {
    const permissions = [
      PermissionsAndroid.PERMISSIONS.CALL_PHONE,
      PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
      PermissionsAndroid.PERMISSIONS.ANSWER_PHONE_CALLS,
    ];

    const granted = await PermissionsAndroid.requestMultiple(permissions);

    const allGranted =
      granted[PermissionsAndroid.PERMISSIONS.CALL_PHONE] ===
        PermissionsAndroid.RESULTS.GRANTED &&
      granted[PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE] ===
        PermissionsAndroid.RESULTS.GRANTED &&
      granted[PermissionsAndroid.PERMISSIONS.ANSWER_PHONE_CALLS] ===
        PermissionsAndroid.RESULTS.GRANTED;

    if (!allGranted) {
      Alert.alert(
        'Permissions Required',
        'Redialora needs Phone, Call State, and Hang-up permissions to automatically redial numbers.',
      );
      return false;
    }

    return true;
  } catch (err) {
    console.warn(err);
    return false;
  }
}
