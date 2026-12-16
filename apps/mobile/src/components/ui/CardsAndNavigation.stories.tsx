import React, { useState } from 'react';
import { Text, View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react';
import { VILLAGES_MOCK } from '@apex/shared';
import { ApexHeader } from './ApexHeader';
import { ApexBrandHeader } from './ApexLogo';
import { CraftCategorySvg } from './CraftCategorySvg';
import { CraftProcessStepper } from './CraftProcessStepper';
import { CraftVillageCard } from './CraftVillageCard';
import { HeritageTimeline } from './HeritageTimeline';
import { HexagonFrame } from './HexagonFrame';
import { QuizOptionCard } from './QuizOptionCard';
import { SearchBar } from './SearchBar';
import { VillageListItem } from './VillageListItem';

const sampleVillage = VILLAGES_MOCK[0];

const meta: Meta = {
  title: 'Core UI/Cards, Navigation & Heritage',
  decorators: [
    (Story) => (
      <View style={{ padding: 16, maxWidth: 400, gap: 14 }}>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj;

function HeaderAndSearchPreview() {
  const [q, setQ] = useState('');
  return (
    <View style={{ gap: 12 }}>
      <ApexBrandHeader />
      <ApexHeader title="Làng nghề Bát Tràng" onBack={() => {}} />
      <SearchBar value={q} onChangeText={setQ} />
    </View>
  );
}

function VillageCardsPreview() {
  const [saved, setSaved] = useState(false);
  return (
    <View style={{ gap: 12 }}>
      <VillageListItem
        title={sampleVillage.name}
        subtitle={`${sampleVillage.district} — ${sampleVillage.province}`}
        imageUrl={sampleVillage.hero_image}
        onPress={() => {}}
      />
      <View style={{ width: 200 }}>
        <CraftVillageCard
          village={sampleVillage}
          isSaved={saved}
          onToggleSave={() => setSaved((prev) => !prev)}
          onPress={() => {}}
        />
      </View>
    </View>
  );
}

export const HeaderAndSearch: Story = {
  render: () => <HeaderAndSearchPreview />,
};

export const VillageCards: Story = {
  render: () => <VillageCardsPreview />,
};

export const QuizAndTimeline: Story = {
  render: () => (
    <View style={{ gap: 12 }}>
      <QuizOptionCard letter="A" label="Đất sét trắng" state="idle" onPress={() => {}} />
      <QuizOptionCard letter="B" label="Đất cao lanh & men tro" state="correct" onPress={() => {}} />
      <QuizOptionCard letter="C" label="Đá vôi nghiền" state="wrong" onPress={() => {}} />
      <HeritageTimeline milestones={sampleVillage.history_timeline.slice(0, 2)} />
      <CraftProcessStepper steps={sampleVillage.craft_steps.slice(0, 3)} />
    </View>
  ),
};

export const HeritageIconsAndBadges: Story = {
  render: () => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
      <CraftCategorySvg category="Gốm" />
      <CraftCategorySvg category="Mộc" />
      <CraftCategorySvg category="Dệt" />
      <CraftCategorySvg category="Tranh" />
      <HexagonFrame unlocked>
        <Text style={{ fontWeight: '700', color: '#183F32' }}>🏆</Text>
      </HexagonFrame>
      <HexagonFrame unlocked={false}>
        <Text style={{ fontWeight: '700', color: '#5C6660' }}>🔒</Text>
      </HexagonFrame>
    </View>
  ),
};
