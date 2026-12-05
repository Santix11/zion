import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'

import { Icon } from '@/components/Icon/Icon'
import { ScalePressable } from '@/components/ScalePressable/ScalePressable'
import { useThemeMode } from '@/hooks/useThemeMode'

export const SettingsButton = () => {
    const { colors } = useThemeMode().theme
    const { t } = useTranslation()

    return (
        <ScalePressable
            onPress={() => router.push('/Settings')}
            accessibilityLabel={t('common.settings')}
            style={[styles.button, { backgroundColor: colors.tile }]}
        >
            <Icon name="settings" color={colors.text} />
        </ScalePressable>
    )
}

const styles = StyleSheet.create({
    button: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
})