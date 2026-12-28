import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAB_BAR_HEIGHT = 60;
const MIN_BOTTOM_OFFSET = 16;
const CONTENT_GAP = 24;

export function useFloatingTabBarSpacing() {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, MIN_BOTTOM_OFFSET);

  return {
    bottomOffset,
    contentPaddingBottom: bottomOffset + TAB_BAR_HEIGHT + CONTENT_GAP,
  };
}
