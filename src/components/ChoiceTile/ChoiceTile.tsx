import { FC } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

import { Icon, type IconName } from '@/components/Icon/Icon'
import { ScalePressable } from '@/components/ScalePressable/ScalePressable'
import { Text } from '@/components/Text/Text'
import { useTileColors, type TileTint } from '@/components/Tile/Tile'

interface ChoiceTileProps {
    label: string
    description?: string
    icon: IconName
    tint: TileTint
    selected: boolean
    onPress: () => void
    style?: StyleProp<ViewStyle>
}

export const ChoiceTile: FC<ChoiceTileProps> = ({
    label,
    description,
    icon,
    tint,
    selected,
    onPress,
    style,
}) => {
    const { background, ink } = useTileColors(selected ? 'teal' : tint)

    return (
        <ScalePressable
            onPress={onPress}
            activeScale={0.97}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={description ? `${label}, ${description}` : label}
            style={[styles.tile, { backgroundColor: background }, style]}
        >
            <View style={[styles.badge, { backgroundColor: `${ink}22` }]}>
                <Icon name={icon} color={ink} />
            </View>
            <View>
                <Text variant="heading" color={ink} style={styles.label}>
                    {label}
                </Text>
                {description ? (
                    <Text variant="caption" color={ink}>
                        {description}
                    </Text>
                ) : null}
            </View>
        </ScalePressable>
    )
}

const styles = StyleSheet.create({
    tile: {
        borderRadius: 22,
        padding: 14,
        minHeight: 104,
        gap: 10,
        justifyContent: 'space-between',
    },
    badge: {
        width: 40,
        height: 40,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: { fontSize: 16, lineHeight: 20 },
})