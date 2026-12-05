import { FC } from 'react'
import { Text as RNText, StyleSheet, type TextProps as RNTextProps } from 'react-native'

import { useThemeMode } from '@/hooks/useThemeMode'
import { fonts } from '@/theme/fonts'

export type TextVariant =
    | 'display'
    | 'title'
    | 'heading'
    | 'body'
    | 'bodyStrong'
    | 'label'
    | 'caption'
    | 'code'

export type TextTone = 'default' | 'muted' | 'accent' | 'onPrimary'

interface TextProps extends RNTextProps {
    variant?: TextVariant
    tone?: TextTone
    color?: string
}

// Text follows the phone's size setting up to 1.5× (1.4× for headings), so two-column layouts still fit.
export const MAX_FONT_SCALE = 1.5
const MAX_HEADING_SCALE = 1.4

const HEADER_VARIANTS: TextVariant[] = ['display', 'title', 'heading']

export const Text: FC<TextProps> = ({
    variant = 'body',
    tone = 'default',
    color,
    style,
    maxFontSizeMultiplier,
    accessibilityRole,
    ...rest
}) => {
    const { theme } = useThemeMode()
    const { colors } = theme

    const toneColors: Record<TextTone, string> = {
        default: colors.text,
        muted: colors.muted,
        accent: colors.skyInk,
        onPrimary: colors.primary,
    }

    const isHeader = HEADER_VARIANTS.includes(variant)

    return (
        <RNText
            {...rest}
            maxFontSizeMultiplier={
                maxFontSizeMultiplier ?? (isHeader || variant === 'code' ? MAX_HEADING_SCALE : MAX_FONT_SCALE)
            }
            accessibilityRole={accessibilityRole ?? (isHeader ? 'header' : undefined)}
            style={[styles[variant], { color: color ?? toneColors[tone] }, style]}
        />
    )
}

const styles = StyleSheet.create({
    display: { fontFamily: fonts.headingBold, fontSize: 34, lineHeight: 40 },
    title: { fontFamily: fonts.headingBold, fontSize: 26, lineHeight: 32 },
    heading: { fontFamily: fonts.headingBold, fontSize: 18, lineHeight: 24 },
    body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
    bodyStrong: { fontFamily: fonts.bodySemiBold, fontSize: 16, lineHeight: 24 },
    label: { fontFamily: fonts.bodySemiBold, fontSize: 14, lineHeight: 20 },
    caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
    code: { fontFamily: fonts.code, fontSize: 22, lineHeight: 28, letterSpacing: 1 },
})