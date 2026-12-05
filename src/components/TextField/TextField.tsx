import { FC, useState } from 'react'
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native'

import { MAX_FONT_SCALE, Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'
import { fonts } from '@/theme/fonts'

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
    label: string
    optionalText?: string
    help?: string
    error?: string | null
    showCount?: boolean
}

export const TextField: FC<TextFieldProps> = ({
    label,
    optionalText,
    help,
    error,
    showCount = false,
    value = '',
    onChangeText,
    maxLength,
    multiline,
    ...inputProps
}) => {
    const { colors } = useThemeMode().theme

    // Local state: waiting for the saved draft to come back made the input flicker.
    const [text, setText] = useState(value)
    const handleChangeText = (next: string) => {
        setText(next)
        onChangeText?.(next)
    }

    const nearLimit = !!maxLength && text.length >= maxLength - 50

    return (
        <View style={styles.field}>
            <Text variant="label">
                {label}
                {optionalText ? <Text variant="label" tone="muted">{` ${optionalText}`}</Text> : null}
            </Text>

            <TextInput
                maxFontSizeMultiplier={MAX_FONT_SCALE}
                {...inputProps}
                value={text}
                onChangeText={handleChangeText}
                maxLength={maxLength}
                multiline={multiline}
                accessibilityLabel={label}
                accessibilityHint={error ?? help}
                placeholderTextColor={colors.muted}
                selectionColor={colors.primaryButtonBackgroundColor}
                style={[
                    styles.input,
                    multiline && styles.multiline,
                    {
                        backgroundColor: colors.tile,
                        color: colors.text,
                        borderColor: error ? colors.urgent : 'transparent',
                    },
                ]}
            />

            <View style={styles.below}>
                {error ? (
                    <Text variant="caption" color={colors.urgent} style={styles.flex} accessibilityLiveRegion="polite">
                        {error}
                    </Text>
                ) : (
                    <Text variant="caption" tone="muted" style={styles.flex}>
                        {help}
                    </Text>
                )}
                {showCount && maxLength ? (
                    <Text
                        variant="caption"
                        tone="muted"
                        accessibilityLiveRegion={nearLimit ? 'polite' : 'none'}
                    >
                        {`${text.length} / ${maxLength}`}
                    </Text>
                ) : null}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    field: { gap: 6 },
    input: {
        fontFamily: fonts.body,
        fontSize: 16,
        borderRadius: 16,
        borderWidth: 2,
        paddingHorizontal: 14,
        paddingVertical: 12,
        minHeight: 52,
    },
    multiline: {
        minHeight: 140,
        textAlignVertical: 'top', // Android starts multiline text in the middle otherwise
    },
    below: { flexDirection: 'row', gap: 12 },
    flex: { flex: 1 },
})