import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { SOFT_SHADOW } from './HeritageDecorations';
import { FilterChip } from './Inputs';

export interface FilterOption {
  key: string;
  label: string;
}

export interface SecondaryFilterGroup {
  title: string;
  options: FilterOption[];
  selectedKey: string;
  onSelect: (key: string) => void;
}

interface HybridFilterBarProps {
  options: FilterOption[];
  selectedKey: string;
  onSelect: (key: string) => void;
  dropdownTitle?: string;
  secondaryFilter?: SecondaryFilterGroup;
  tertiaryFilter?: SecondaryFilterGroup;
  getTertiaryFilter?: (draftPrimaryKey: string) => SecondaryFilterGroup | undefined;
  onResetAll?: () => void;
  style?: ViewStyle;
}

/**
 * Option 5 (Hybrid): Nút Dropdown bộ lọc cố định bên trái + thanh chip trượt ngang
 * hỗ trợ vuốt tay trên Mobile và kéo chuột / lăn chuột ngang trên Web.
 */
export function HybridFilterBar({
  options,
  selectedKey,
  onSelect,
  dropdownTitle = 'Bộ lọc',
  secondaryFilter,
  tertiaryFilter,
  getTertiaryFilter,
  onResetAll,
  style,
}: HybridFilterBarProps) {
  const [open, setOpen] = useState(false);
  const [anchorTop, setAnchorTop] = useState(140);
  const [isDragging, setIsDragging] = useState(false);
  const [draftPrimary, setDraftPrimary] = useState(selectedKey);
  const [draftSecondary, setDraftSecondary] = useState(
    secondaryFilter?.selectedKey ?? ''
  );
  const [draftTertiary, setDraftTertiary] = useState(
    tertiaryFilter?.selectedKey ?? ''
  );
  const barRef = useRef<React.ComponentRef<typeof View>>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const draggedRef = useRef(false);

  const activeTertiary = getTertiaryFilter
    ? getTertiaryFilter(draftPrimary)
    : tertiaryFilter;

  const handleToggleOpen = () => {
    if (open) {
      setOpen(false);
      return;
    }
    setDraftPrimary(selectedKey);
    setDraftSecondary(secondaryFilter?.selectedKey ?? '');
    const initialTertiary = getTertiaryFilter
      ? getTertiaryFilter(selectedKey)
      : tertiaryFilter;
    setDraftTertiary(initialTertiary?.selectedKey ?? '');
    const node = barRef.current as unknown as {
      measureInWindow?: (
        cb: (x: number, y: number, w: number, h: number) => void
      ) => void;
    } | null;
    if (node?.measureInWindow) {
      node.measureInWindow((_x, y, _w, h) => {
        if (typeof y === 'number' && typeof h === 'number' && y > 0) {
          setAnchorTop(y + h + 8);
        }
        setOpen(true);
      });
    } else {
      setOpen(true);
    }
  };

  const hasActiveFilter =
    selectedKey !== options[0]?.key ||
    (secondaryFilter
      ? secondaryFilter.selectedKey !== secondaryFilter.options[0]?.key
      : false) ||
    (tertiaryFilter
      ? tertiaryFilter.selectedKey !== tertiaryFilter.options[0]?.key
      : false);

  const activeCount =
    (selectedKey !== options[0]?.key ? 1 : 0) +
    (secondaryFilter &&
    secondaryFilter.selectedKey !== secondaryFilter.options[0]?.key
      ? 1
      : 0) +
    (tertiaryFilter &&
    tertiaryFilter.selectedKey !== tertiaryFilter.options[0]?.key
      ? 1
      : 0);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const scrollNode = scrollRef.current as unknown as {
      getScrollableNode?: () => HTMLElement | null;
    } | null;
    const el = scrollNode?.getScrollableNode?.() ?? (scrollRef.current as unknown as HTMLElement | null);
    if (!el || typeof el.addEventListener !== 'function') return;

    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;

    const handleMouseDown = (e: MouseEvent) => {
      isDown = true;
      draggedRef.current = false;
      startX = e.pageX;
      startScrollLeft = el.scrollLeft;
      setIsDragging(true);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 5) {
        draggedRef.current = true;
      }
      el.scrollLeft = startScrollLeft - dx;
    };

    const handleMouseUp = () => {
      if (!isDown) return;
      isDown = false;
      setIsDragging(false);
      setTimeout(() => {
        draggedRef.current = false;
      }, 60);
    };

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && el.scrollWidth > el.clientWidth) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    el.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      el.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      el.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const handleChipPress = (key: string) => {
    if (draggedRef.current) return;
    onSelect(key);
  };

  return (
    <View ref={barRef} style={[styles.container, style]}>
      <View style={styles.barRow}>
        {/* Nút Dropdown cố định bên trái */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Mở ${dropdownTitle}`}
          onPress={handleToggleOpen}
          style={[
            styles.dropdownTrigger,
            SOFT_SHADOW,
            (open || hasActiveFilter) && styles.dropdownTriggerActive,
          ]}
        >
          <Ionicons
            name="options-outline"
            size={16}
            color={
              open || hasActiveFilter
                ? colors.surface.white
                : colors.brand.deepGreen
            }
          />
          <Text
            style={[
              styles.dropdownTriggerText,
              (open || hasActiveFilter) && styles.dropdownTriggerTextActive,
            ]}
          >
            Lọc{activeCount > 0 ? ` (${activeCount})` : ''}
          </Text>
          <Ionicons
            name={open ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={
              open || hasActiveFilter
                ? colors.surface.white
                : colors.brand.deepGreen
            }
          />
        </Pressable>

        {/* Thanh trượt ngang chứa các chip phổ biến */}
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[
            styles.scrollStrip,
            Platform.OS === 'web'
              ? ({
                  cursor: isDragging ? 'grabbing' : 'grab',
                  userSelect: 'none',
                } as unknown as ViewStyle)
              : undefined,
          ]}
          contentContainerStyle={styles.scrollContent}
        >
          {options.map((opt) => (
            <FilterChip
              key={opt.key}
              label={opt.label}
              active={selectedKey === opt.key}
              onPress={() => handleChipPress(opt.key)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Modal nổi phía trên nội dung, không đẩy layout xuống */}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setOpen(false)}
        >
          <View
            style={[
              styles.modalAnchorWrap,
              {
                paddingTop: anchorTop,
                maxWidth: Platform.OS === 'web' ? 410 : undefined,
              },
            ]}
          >
            <Pressable
              onPress={(e) => e.stopPropagation()}
              style={[styles.dropdownMenu, SOFT_SHADOW]}
            >
              <View style={styles.dropdownHeader}>
                <Text style={styles.dropdownSectionTitle}>{dropdownTitle}</Text>
                <Pressable
                  onPress={() => setOpen(false)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Đóng bộ lọc"
                >
                  <Ionicons
                    name="close"
                    size={18}
                    color={colors.text.secondary}
                  />
                </Pressable>
              </View>

              <View style={styles.dropdownOptionsWrap}>
                {options.map((opt) => {
                  const active = draftPrimary === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => {
                        setDraftPrimary(opt.key);
                        if (getTertiaryFilter) {
                          const nextT = getTertiaryFilter(opt.key);
                          setDraftTertiary(nextT?.options[0]?.key ?? '');
                        }
                      }}
                      style={[
                        styles.dropdownChip,
                        active && styles.dropdownChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dropdownChipText,
                          active && styles.dropdownChipTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {secondaryFilter && (
                <>
                  <View style={styles.divider} />
                  <Text style={styles.dropdownSectionTitle}>
                    {secondaryFilter.title}
                  </Text>
                  <View style={styles.dropdownOptionsWrap}>
                    {secondaryFilter.options.map((opt) => {
                      const active = draftSecondary === opt.key;
                      return (
                        <Pressable
                          key={opt.key}
                          onPress={() => setDraftSecondary(opt.key)}
                          style={[
                            styles.dropdownChip,
                            active && styles.dropdownChipActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.dropdownChipText,
                              active && styles.dropdownChipTextActive,
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}

              {activeTertiary && activeTertiary.options.length > 1 && (
                <>
                  <View style={styles.divider} />
                  <Text style={styles.dropdownSectionTitle}>
                    {activeTertiary.title}
                  </Text>
                  <View style={styles.dropdownOptionsWrap}>
                    {activeTertiary.options.map((opt) => {
                      const active = draftTertiary === opt.key;
                      return (
                        <Pressable
                          key={opt.key}
                          onPress={() => setDraftTertiary(opt.key)}
                          style={[
                            styles.dropdownChip,
                            active && styles.dropdownChipActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.dropdownChipText,
                              active && styles.dropdownChipTextActive,
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}

              <View style={styles.divider} />
              <View style={styles.modalFooter}>
                <Pressable
                  onPress={() => {
                    if (options[0]) setDraftPrimary(options[0].key);
                    if (secondaryFilter?.options[0]) {
                      setDraftSecondary(secondaryFilter.options[0].key);
                    }
                    if (activeTertiary?.options[0]) {
                      setDraftTertiary(activeTertiary.options[0].key);
                    }
                    if (onResetAll) {
                      onResetAll();
                    } else {
                      if (options[0]) onSelect(options[0].key);
                      if (secondaryFilter?.options[0]) {
                        secondaryFilter.onSelect(secondaryFilter.options[0].key);
                      }
                      if (activeTertiary?.options[0]) {
                        activeTertiary.onSelect(activeTertiary.options[0].key);
                      }
                    }
                    setOpen(false);
                  }}
                  style={styles.resetBtn}
                >
                  <Text style={styles.resetBtnText}>Đặt lại</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    onSelect(draftPrimary);
                    if (secondaryFilter) {
                      secondaryFilter.onSelect(draftSecondary);
                    }
                    if (activeTertiary) {
                      activeTertiary.onSelect(draftTertiary);
                    } else if (tertiaryFilter) {
                      tertiaryFilter.onSelect(
                        tertiaryFilter.options[0]?.key ?? 'ALL'
                      );
                    }
                    setOpen(false);
                  }}
                  style={styles.applyBtn}
                >
                  <Text style={styles.applyBtnText}>Áp dụng lọc</Text>
                </Pressable>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 30,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    flexShrink: 0,
  },
  dropdownTriggerActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  dropdownTriggerText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  dropdownTriggerTextActive: {
    color: colors.surface.white,
  },
  scrollStrip: {
    flex: 1,
    minWidth: 0,
  },
  scrollContent: {
    gap: 8,
    paddingVertical: 2,
    paddingRight: 8,
    alignItems: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.18)',
  },
  modalAnchorWrap: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 16,
  },
  dropdownMenu: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    padding: 14,
    gap: 10,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dropdownSectionTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  resetText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  dropdownOptionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dropdownChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  dropdownChipActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  dropdownChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  dropdownChipTextActive: {
    color: colors.surface.white,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.subtle,
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  resetBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.cream,
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  applyBtn: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
  },
  applyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.surface.white,
  },
});
