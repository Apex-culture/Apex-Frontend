import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@apex/shared';

/**
 * Icon danh mục nghề thủ công (Gốm, Mộc, Dệt, Tranh) mảnh, mềm mại đúng bộ UI Kit
 */
export function CraftCategorySvg({
  category,
  color = colors.brand.jadeGreen,
}: {
  category: 'Gốm' | 'Mộc' | 'Dệt' | 'Tranh';
  color?: string;
}) {
  if (category === 'Gốm') {
    return (
      <Svg width={26} height={26} viewBox="0 0 32 32" fill="none">
        <Path
          d="M11 6H21L19.5 10.5C23 12.5 24.5 16 23.5 20.5C22.5 24 20 26 16 26C12 26 9.5 24 8.5 20.5C7.5 16 9 12.5 12.5 10.5L11 6Z"
          stroke={color}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <Path
          d="M10 17.5C13 19.5 19 19.5 22 17.5"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </Svg>
    );
  }
  if (category === 'Mộc') {
    return (
      <Svg width={26} height={26} viewBox="0 0 32 32" fill="none">
        <Path
          d="M8 24L22 10M18 7L25 14L22 17L15 10L18 7Z"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M9 10L23 24M7 12L11 8"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </Svg>
    );
  }
  if (category === 'Dệt') {
    return (
      <Svg width={26} height={26} viewBox="0 0 32 32" fill="none">
        <Path
          d="M7 8H25V24H7V8Z"
          stroke={color}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <Path
          d="M12 8V24M16 8V24M20 8V24M7 14H25M7 19H25"
          stroke={color}
          strokeWidth="1.4"
        />
      </Svg>
    );
  }
  return (
    <Svg width={26} height={26} viewBox="0 0 32 32" fill="none">
      <Path
        d="M9 6H23V26H9V6Z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Path
        d="M6 6H26M6 26H26"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        d="M12 20L15.5 15L18.5 18.5L21 15.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
