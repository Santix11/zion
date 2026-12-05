import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Alert, StyleSheet } from 'react-native'

import { signOutStaff } from '@/api/staff/auth'
import { ScalePressable } from '@/components/ScalePressable/ScalePressable'
import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'
import { useStaffProfile } from '@/stores/staffProfileStore'

export const StaffAccountButton = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const queryClient = useQueryClient()
    const profile = useStaffProfile()
    const name = profile?.displayName ?? ''

    // No navigation here: StaffLayout's guard swaps to Sign in, and navigating at the same time broke that redirect.
    const signOut = async () => {
        await signOutStaff()
        queryClient.removeQueries({ queryKey: ['staff'] })
    }

    const confirmSignOut = () => {
        Alert.alert(t('staff.account.signOutTitle'), t('staff.account.signOutMessage', { name }), [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('staff.account.signOut'), style: 'destructive', onPress: signOut },
        ])
    }

    return (
        <ScalePressable
            onPress={confirmSignOut}
            accessibilityLabel={t('staff.account.label', { name })}
            style={[styles.button, { backgroundColor: colors.tile }]}
        >
            <Text variant="label" color={colors.skyInk}>
                {t('staff.account.signOut')}
            </Text>
        </ScalePressable>
    )
}

const styles = StyleSheet.create({
    button: {
        minHeight: 44,
        paddingHorizontal: 14,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
})
