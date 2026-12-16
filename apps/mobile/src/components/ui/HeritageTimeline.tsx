import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, type HistoricalMilestone } from '@apex/shared';

export function HeritageTimeline({
  milestones,
}: {
  milestones: HistoricalMilestone[];
}) {
  return (
    <View style={styles.timelineWrap}>
      {milestones.map((item, idx) => {
        const isLast = idx === milestones.length - 1;
        return (
          <View key={item.id} style={styles.timelineRow}>
            <View style={styles.timelineRail}>
              <View
                style={[
                  styles.timelineDot,
                  isLast && { backgroundColor: colors.brand.gold },
                ]}
              />
              {!isLast && <View style={styles.timelineLine} />}
            </View>
            <View style={styles.timelineContent}>
              <Text style={styles.timelineEra}>
                {item.era}: <Text style={styles.timelineTitle}>{item.title}</Text>
              </Text>
              <Text style={styles.timelineDesc}>{item.description}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  timelineWrap: {
    gap: 10,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineRail: {
    width: 14,
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    marginTop: 4,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border.subtle,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 10,
  },
  timelineEra: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  timelineTitle: {
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  timelineDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text.secondary,
    marginTop: 3,
  },
});
