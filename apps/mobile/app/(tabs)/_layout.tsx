import React from 'react';
import { Platform, StyleSheet, View, type ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii } from '@apex/shared';
import { ApexIcon, type ApexIconName } from '@/components/ui/ApexIcon';
import { useResponsive } from '@/components/ui/useResponsive';
import { useAppTheme } from '@/theme/useAppTheme';

function FloatingTabIcon({
  name,
  focused,
  color,
}: {
  name: ApexIconName;
  focused: boolean;
  color: ColorValue;
}) {
  const iconColor = focused
    ? colors.brand.jadeGreen
    : typeof color === 'string'
    ? color
    : colors.brand.deepGreen;

  return (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      <ApexIcon
        name={name}
        size={22}
        variant={focused ? 'filled' : 'outline'}
        color={iconColor}
      />
    </View>
  );
}

export default function TabsLayout() {
  const { maxContentWidth } = useResponsive();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 12);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarItemStyle: styles.tabItem,
        tabBarIconStyle: styles.tabIconWrap,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: bottomOffset,
          height: 66,
          borderRadius: radii.pill,
          backgroundColor: theme.isDark
            ? 'rgba(20, 38, 32, 0.94)'
            : 'rgba(255, 253, 245, 0.96)',
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: theme.isDark
            ? theme.border
            : 'rgba(230, 222, 197, 0.92)',
          paddingHorizontal: 6,
          paddingTop: 0,
          paddingBottom: 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          ...floatingShadow,
          ...(Platform.OS === 'web'
            ? {
                maxWidth: Math.min(maxContentWidth - 32, 420),
                marginHorizontal: 'auto',
                backdropFilter: 'blur(16px)',
              }
            : {}),
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Trang chủ',
          tabBarAccessibilityLabel: 'Trang chủ',
          tabBarIcon: ({ color, focused }) => (
            <FloatingTabIcon name="home" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Bản đồ',
          tabBarAccessibilityLabel: 'Bản đồ',
          tabBarIcon: ({ color, focused }) => (
            <FloatingTabIcon name="mapPin" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="feed"
        options={{
          title: 'Bảng tin',
          tabBarAccessibilityLabel: 'Bảng tin',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconPill, focused && styles.iconPillActive]}>
              <Ionicons
                name={focused ? 'newspaper' : 'newspaper-outline'}
                size={22}
                color={
                  focused
                    ? colors.brand.jadeGreen
                    : typeof color === 'string'
                    ? color
                    : '#3D4842'
                }
              />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: 'Khám phá',
          tabBarAccessibilityLabel: 'Khám phá',
          tabBarIcon: ({ color, focused }) => (
            <FloatingTabIcon name="bookOpen" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Cá nhân',
          tabBarAccessibilityLabel: 'Cá nhân',
          tabBarIcon: ({ color, focused }) => (
            <FloatingTabIcon name="user" focused={focused} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const floatingShadow = Platform.select({
  web: {
    boxShadow: '0 10px 28px rgba(24, 63, 50, 0.14)',
  },
  default: {
    shadowColor: '#183F32',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 10,
  },
});

const styles = StyleSheet.create({
  tabItem: {
    flex: 1,
    height: 66,
    paddingTop: 6,
    paddingBottom: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabIconWrap: {
    width: '100%',
    height: 28,
    marginTop: 0,
    marginBottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10.5,
    lineHeight: 14,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 0,
  },
  iconPill: {
    width: 46,
    height: 28,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: colors.surface.jadeTint,
  },
});
