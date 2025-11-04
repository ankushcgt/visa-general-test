import Toast from 'react-native-toast-message';

const DEFAULT_VISIBILITY_TIME = 3000;

export function showToast(message: string) {
  Toast.show({
    type: 'info',
    text1: 'Info',
    text2: message,
    autoHide: true,
    visibilityTime: DEFAULT_VISIBILITY_TIME,
    position: 'top',
  });
}

export function showSuccess(message: string) {
  Toast.show({
    type: 'success',
    text1: 'Success',
    text2: message,
    autoHide: true,
    visibilityTime: DEFAULT_VISIBILITY_TIME,
    position: 'top',
  });
}

export function showError(message: string) {
  Toast.show({
    type: 'error',
    text1: 'Error',
    text2: message,
    autoHide: true,
    visibilityTime: DEFAULT_VISIBILITY_TIME,
    position: 'top',
  });
}
