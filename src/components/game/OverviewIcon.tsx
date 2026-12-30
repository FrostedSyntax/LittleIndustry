import React from 'react';
import { ColorValue, StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

// Vector path from references/overview_icon.svg
const OVERVIEW_ICON_PATH =
  'M31.9,22.45q0,0 0-0.07t0,0.07V13v9.45ZM8.5,40.9q-0.85,0.45-1.67-0.05T6,39.35V11.45Q6,10.8 6.38,10.3T7.35,9.55L17.45,6L30.6,10.6l8.9-3.55q0.85-0.4 1.68,0.08T42,8.6V28q-0.55-1.05-1.3-1.93T39,24.5V10.3L31.9,13v9.45q-0.8,0.1-1.55,0.25T28.9,23.1V13L19.1,9.7v27L8.5,40.9ZM9,37.65l7.1-2.7V9.7L9,12.05v25.6ZM35.9,36.1q1.3-1.3 1.3-3.2t-1.3-3.2t-3.2-1.3t-3.2,1.3t-1.3,3.2t1.3,3.2t3.2,1.3t3.2-1.3Zm-3.2,4.3q-3.1,0-5.3-2.2t-2.2-5.3q0-3.15 2.2-5.32t5.3-2.18q3.15,0 5.32,2.18T40.2,32.9q0,1.15-0.33,2.2t-0.92,1.95L44,42.1L42.1,44l-5.05-5q-0.95,0.7-2.03,1.05T32.7,40.4ZM16.1,9.7V34.95V9.7Z';

interface OverviewIconProps {
  size?: number;
  color?: ColorValue;
  style?: StyleProp<ViewStyle>;
}

export const OverviewIcon: React.FC<OverviewIconProps> = ({
  size = 18,
  color = '#ffffff',
  style,
}) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" style={style}>
    <Path d={OVERVIEW_ICON_PATH} fill={color} />
  </Svg>
);
