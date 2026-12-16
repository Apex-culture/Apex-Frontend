import React, { useState } from 'react';
import { Text, View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';
import { FilterChip } from './FilterChip';
import { GoldTagBadge } from './GoldTagBadge';
import { HeritagePillBadge } from './HeritagePillBadge';
import { HeritageProgressBar } from './HeritageProgressBar';
import { LocationChip } from './LocationChip';
import { NotificationBellButton } from './NotificationBellButton';
import { ProgressBar } from './ProgressBar';
import { StateContainer } from './StateContainer';

const meta: Meta = {
  title: 'Core UI/Badges, Chips & States',
  decorators: [
    (Story) => (
      <View style={{ padding: 16, maxWidth: 380, gap: 12 }}>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj;

function BadgesAndChipsPreview() {
  const [active, setActive] = useState<'all' | 'ceramic'>('all');
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <FilterChip
          label="Tất cả"
          active={active === 'all'}
          onPress={() => setActive('all')}
        />
        <FilterChip
          label="Gốm sứ"
          active={active === 'ceramic'}
          onPress={() => setActive('ceramic')}
        />
      </View>
      <GoldTagBadge label="Nghệ nhân ưu tú" />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <HeritagePillBadge label="Nghề truyền thống" variant="gold" />
        <HeritagePillBadge label="Di sản" variant="jade" />
        <HeritagePillBadge label="Thủ công" variant="terracotta" />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <LocationChip label="Gia Lâm, Hà Nội" onPress={() => {}} />
        <NotificationBellButton count={3} onPress={() => {}} />
      </View>
    </View>
  );
}

export const BadgesAndChips: Story = {
  render: () => <BadgesAndChipsPreview />,
};

export const ProgressIndicators: Story = {
  render: () => (
    <View style={{ gap: 12 }}>
      <ProgressBar percent={65} label="65%" />
      <HeritageProgressBar progress={70} label="Tiến độ" />
    </View>
  ),
};

export const States: Story = {
  render: () => (
    <View style={{ gap: 12 }}>
      <StateContainer uiState="loading" onRetry={() => {}}>
        <Text>Loaded</Text>
      </StateContainer>
      <StateContainer uiState="empty" onRetry={() => {}}>
        <Text>Loaded</Text>
      </StateContainer>
      <StateContainer uiState="error" onRetry={() => {}}>
        <Text>Loaded</Text>
      </StateContainer>
    </View>
  ),
};
