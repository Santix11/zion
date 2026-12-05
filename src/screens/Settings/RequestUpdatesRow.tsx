import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Switch } from 'react-native'

import { Icon } from '@/components/Icon/Icon'
import { Text } from '@/components/Text/Text'
import { Tile } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useRequestUpdates } from '@/hooks/useRequestUpdates'
import { useThemeMode } from '@/hooks/useThemeMode'
import { openNotificationSettings } from '@/services/pushNotifications'
import { useSavedCodes } from '@/stores/savedCodesStore'

export const RequestUpdatesRow = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const isOnline = useIsOnline()
    const savedCodes = useSavedCodes()
    const { isReady, isOn, isBlocked, turnOn, turnOff } = useRequestUpdates()

    const codes = savedCodes.map(({ code }) => code)
    const value = turnOn.isPending || (isOn && !turnOff.isPending)

    const toggle = (next: boolean) => {
        if (next) {
            turnOn.mutate(codes)
        } else {
            turnOff.mutate(codes)
        }
    }

    const caption = () => {
        if (isBlocked) {
            return t('updates.blocked')
        }
        if (!isOnline && !isOn) {
            return t('updates.offline')
        }
        if (turnOn.isError) {
            return t('updates.failed')
        }
        return t('settings.requestUpdatesHint')
    }

    return (
        <>
            <Tile style={styles.row}>
                <Icon name="bell" color={colors.text} size={20} />
                <Text variant="bodyStrong" style={styles.flex}>
                    {t('settings.requestUpdates')}
                </Text>
                <Switch
                    value={value}
                    onValueChange={toggle}
                    disabled={!isReady || isBlocked || turnOn.isPending || turnOff.isPending || (!isOnline && !isOn)}
                    trackColor={{ true: colors.primaryButtonBackgroundColor }}
                    accessibilityLabel={t('settings.requestUpdates')}
                />
            </Tile>
            <Text variant="caption" tone="muted" accessibilityLiveRegion="polite">
                {caption()}
            </Text>
            {isBlocked ? (
                <Pressable onPress={openNotificationSettings} hitSlop={10} accessibilityRole="button">
                    <Text variant="label" tone="accent">
                        {t('updates.openSettings')}
                    </Text>
                </Pressable>
            ) : null}
        </>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
    flex: { flex: 1 },
})
