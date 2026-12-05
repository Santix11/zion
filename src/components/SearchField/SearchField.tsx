import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'

import { Icon } from '@/components/Icon/Icon'
import { MAX_FONT_SCALE } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'
import { fonts } from '@/theme/fonts'

interface SearchFieldProps {
    value: string
    onChangeText: (text: string) => void
    placeholder: string
}

export const SearchField: FC<SearchFieldProps> = ({ value, onChangeText, placeholder }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme

    return (
        <View style={[styles.box, { backgroundColor: colors.tile }]}>
            <Icon name="search" color={colors.muted} size={18} />
            <TextInput
                maxFontSizeMultiplier={MAX_FONT_SCALE}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={colors.muted}
                selectionColor={colors.primaryButtonBackgroundColor}
                accessibilityLabel={placeholder}
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="off"
                spellCheck={false}
                returnKeyType="search"
                style={[styles.input, { color: colors.text }]}
            />
            {value ? (
                <Pressable
                    onPress={() => onChangeText('')}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={t('staff.list.clearSearch')}
                >
                    <Icon name="clear" color={colors.muted} size={18} />
                </Pressable>
            ) : null}
        </View>
    )
}

const styles = StyleSheet.create({
    box: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderRadius: 16,
        paddingHorizontal: 14,
        minHeight: 48,
    },
    input: { flex: 1, fontFamily: fonts.body, fontSize: 16, paddingVertical: 10 },
})
