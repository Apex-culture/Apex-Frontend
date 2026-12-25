import React from 'react';
import { Platform, StyleSheet, View, type ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { colors, radii } from '@apex/shared';
import { ApexIcon, type ApexIconName } from '@/components/ui/ApexIcon';
import { SOFT_SHADOW } from '@/components/ui/HeritageDecorations';
import { useResponsive } from '@/components/ui/useResponsive';
import { useAppTheme } from '@/theme/useAppTheme';

function TabIconPill({
  name,
  focused,
  color,
}: {
  name: ApexIconName;
  focused: boolean;
  color: ColorValue;
}) {
  const iconColor =
    typeof color === 'string'
      ? color
      : focused
      ? colors.brand.jadeGreen
      : colors.text.secondary;
  return (
    <View style={[styles.iconPill, focused && styles.iconPillActive]}>
      <ApexIcon
        name={name}
        size={20}
        variant={focused ? 'filled' : 'outline'}
        color={iconColor}
      />
    </View>
  );
}

export default function TabsLayout() {
  const { maxContentWidth } = useResponsive();
  const theme = useAppTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          height: 68,
          paddingBottom: 8,
          paddingTop: 6,
          ...SOFT_SHADOW,
          ...(Platform.OS === 'web'
            ? {
                maxWidth: maxContentWidth,
                width: '100%',
                alignSelf: 'center',
              }
            : {}),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Trang chủ',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill name="home" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Bản đồ',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill name="mapPin" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: 'Khám phá',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill name="bookOpen" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Cá nhân',
          tabBarIcon: ({ color, focused }) => (
            <TabIconPill name="user" focused={focused} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: colors.surface.jadeTint,
  },
});
