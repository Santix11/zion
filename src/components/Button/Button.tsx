import { FC } from 'react'
import { ActivityIndicator, StyleSheet, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'

import { ScalePressable } from '@/components/ScalePressable/ScalePressable'
import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'
import { fonts } from '@/theme/fonts'

export type ButtonVariant = 'primary' | 'secondary'

interface ButtonProps {
    text: string
    onPress: () => void
    variant?: ButtonVariant
    buttonStyle?: StyleProp<ViewStyle>
    textStyle?: StyleProp<TextStyle>
    buttonLoader?: boolean
    disabled?: boolean
    accessibilityHint?: string
}

export const Button: FC<ButtonProps> = ({
    text,
    onPress,
    variant = 'primary',
    buttonStyle,
    textStyle,
    buttonLoader = false,
    disabled = false,
    accessibilityHint,
}) => {
    const { colors } = useThemeMode().theme
    const isPrimary = variant === 'primary'
    const background = isPrimary ? colors.primaryButtonBackgroundColor : colors.tile
    const foreground = isPrimary ? colors.primary : colors.skyInk

    return (
        <ScalePressable
            disabled={disabled || buttonLoader}
            onPress={onPress}
            accessibilityLabel={text}
            accessibilityHint={accessibilityHint}
            style={[styles.button, { backgroundColor: background }, buttonStyle]}
        >
            {buttonLoader ? (
                <ActivityIndicator size="small" color={foreground} />
            ) : (
                <Text variant="bodyStrong" color={foreground} style={[styles.text, textStyle]}>
                    {text}
                </Text>
            )}
        </ScalePressable>
    )
}

const styles = StyleSheet.create({
    button: {
        minHeight: 52,
        borderRadius: 16,
        paddingHorizontal: 18,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        fontFamily: fonts.bodyBold,
        textAlign: 'center',
    },
})