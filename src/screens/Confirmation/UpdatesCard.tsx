import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button/Button'
import { Icon } from '@/components/Icon/Icon'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useRequestUpdates } from '@/hooks/useRequestUpdates'
import { useThemeMode } from '@/hooks/useThemeMode'
import { declineUpdates } from '@/stores/pushStore'

interface UpdatesCardProps {
    code: string
}

export const UpdatesCard: FC<UpdatesCardProps> = ({ code }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const mint = useTileColors('mint')
    const isOnline = useIsOnline()
    const { isReady, isOn, isBlocked, isDeclined, turnOn } = useRequestUpdates()

    if (!isReady) {
        return null
    }

    if (isOn) {
        return (
            <View style={[styles.onRow, { backgroundColor: mint.background }]} accessible>
                <Icon name="bell" color={mint.ink} size={18} />
                <Text variant="bodyStrong" color={mint.ink} style={styles.flex}>
                    {t('updates.on')}
                </Text>
            </View>
        )
    }

    if (isDeclined || isBlocked) {
        return null
    }

    return (
        <Tile style={styles.card}>
            <View style={styles.heading}>
                <Icon name="bell" color={colors.text} size={20} />
                <Text variant="bodyStrong" accessibilityRole="header" style={styles.flex}>
                    {t('updates.cardTitle')}
                </Text>
            </View>
            <Text tone="muted">{t('updates.cardBody')}</Text>
            <Button
                text={t('updates.turnOn')}
                onPress={() => turnOn.mutate([code])}
                buttonLoader={turnOn.isPending}
                disabled={!isOnline}
            />
            <Button text={t('updates.notNow')} variant="secondary" onPress={declineUpdates} />
            {!isOnline || turnOn.isError ? (
                <Text variant="caption" tone="muted" accessibilityLiveRegion="polite">
                    {isOnline ? t('updates.failed') : t('updates.offline')}
                </Text>
            ) : null}
        </Tile>
    )
}

const styles = StyleSheet.create({
    card: { gap: 10, padding: 18 },
    heading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    onRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    flex: { flex: 1 },
})
