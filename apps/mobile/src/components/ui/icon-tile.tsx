import { StyleSheet, View, type ColorValue } from 'react-native';

import { Radius } from '@/constants/theme';

import { Icon, type IconName } from './icon';

type Props = { icon: IconName; color: ColorValue; background: ColorValue };

/** 30×30 rounded square with an icon: the leading element of a list row, as in iOS Settings. */
export function IconTile({ icon, color, background }: Props) {
  return (
    <View style={[styles.tile, { backgroundColor: background }]}>
      <Icon name={icon} size={17} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { width: 30, height: 30, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
});
