import { FC, type ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

import { ScalePressable } from '@/components/ScalePressable/ScalePressable'
import { useThemeMode } from '@/hooks/useThemeMode'

export type TileTint = 'plain' | 'sky' | 'peach' | 'butter' | 'mint' | 'rose' | 'teal'

export const useTileColors = (tint: TileTint) => {
    const { colors } = useThemeMode().theme

    const map: Record<TileTint, { background: string; ink: string }> = {
        plain: { background: colors.tile, ink: colors.text },
        sky: { background: colors.sky, ink: colors.skyInk },
        peach: { background: colors.peach, ink: colors.peachInk },
        butter: { background: colors.butter, ink: colors.butterInk },
        mint: { background: colors.mint, ink: colors.mintInk },
        rose: { background: colors.rose, ink: colors.roseInk },
        teal: { background: colors.primaryButtonBackgroundColor, ink: colors.primary },
    }

    return map[tint]
}

interface TileProps {
    children: ReactNode
    tint?: TileTint
    onPress?: () => void
    accessibilityLabel?: string
    accessibilityHint?: string
    style?: StyleProp<ViewStyle>
}

export const Tile: FC<TileProps> = ({
    children,
    tint = 'plain',
    onPress,
    accessibilityLabel,
    accessibilityHint,
    style,
}) => {
    const { background } = useTileColors(tint)
    const tileStyle = [styles.tile, { backgroundColor: background }, style]

    if (onPress) {
        return (
            <ScalePressable
                onPress={onPress}
                activeScale={0.97}
                accessibilityLabel={accessibilityLabel}
                accessibilityHint={accessibilityHint}
                style={tileStyle}
            >
                {children}
            </ScalePressable>
        )
    }

    return <View style={tileStyle}>{children}</View>
}

const styles = StyleSheet.create({
    tile: {
        borderRadius: 24,
        padding: 18,
        gap: 6,
    },
})