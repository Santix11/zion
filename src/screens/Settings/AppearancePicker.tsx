import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, View } from 'react-native'

import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'
import { ColorScheme } from '@/interfaces/ColorScheme'

const OPTIONS = [ColorScheme.System, ColorScheme.Light, ColorScheme.Dark]

export const AppearancePicker = () => {
    const { t } = useTranslation()
    const { theme, themePreference, triggerFade } = useThemeMode()
    const { colors } = theme

    return (
        <View
            style={[styles.track, { backgroundColor: colors.tile }]}
            accessibilityRole="radiogroup"
            accessibilityLabel={t('settings.appearance')}
        >
            {OPTIONS.map((option) => {
                const selected = option === themePreference

                return (
                    <Pressable
                        key={option}
                        onPress={() => triggerFade(option)}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected }}
                        style={[
                            styles.option,
                            selected && { backgroundColor: colors.primaryButtonBackgroundColor },
                        ]}
                    >
                        <Text variant="label" color={selected ? colors.primary : colors.text}>
                            {t(`settings.themes.${option}`)}
                        </Text>
                    </Pressable>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    track: { flexDirection: 'row', borderRadius: 16, padding: 4, gap: 4 },
    option: {
        flex: 1,
        minHeight: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
    },
})