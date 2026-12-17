import React from 'react';
import { View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';
import { GoldPillButton, PrimaryButton, SecondaryButton } from './Buttons';

const meta: Meta<typeof PrimaryButton> = {
  title: 'Core UI/Buttons',
  component: PrimaryButton,
  decorators: [
    (Story) => (
      <View style={{ padding: 16, maxWidth: 360, gap: 12 }}>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PrimaryButton>;

export const Primary: Story = {
  args: {
    label: 'Khám phá ngay',
    iconRight: 'arrow-forward',
    onPress: () => {},
  },
};

export const PrimaryDisabled: Story = {
  args: {
    label: 'Đang xử lý...',
    disabled: true,
    onPress: () => {},
  },
};

export const GoldPill: Story = {
  render: () => (
    <GoldPillButton
      label="Khám phá ngay"
      iconRight="arrow-forward"
      onPress={() => {}}
    />
  ),
};

export const Secondary: Story = {
  render: () => (
    <SecondaryButton label="Để sau, tiếp tục xem" onPress={() => {}} />
  ),
};
