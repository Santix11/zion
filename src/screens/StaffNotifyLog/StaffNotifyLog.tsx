import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, RefreshControl } from 'react-native'

import { Screen } from '@/components/Screen/Screen'
import { StaffAccountButton } from '@/components/StaffAccountButton/StaffAccountButton'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useNotificationLog } from '@/hooks/useStaffRequests'
import { useThemeMode } from '@/hooks/useThemeMode'
import { LogEntry } from '@/screens/StaffNotifyLog/LogEntry'

export const StaffNotifyLog = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const rose = useTileColors('rose')
    const isOnline = useIsOnline()

    const [pulling, setPulling] = useState(false)
    const { data: entries, error, refetch } = useNotificationLog()

    useFocusEffect(
        useCallback(() => {
            if (isOnline) {
                refetch()
            }
        }, [isOnline, refetch]),
    )

    const refresh = async () => {
        if (!isOnline) {
            return
        }
        setPulling(true)
        await refetch()
        setPulling(false)
    }

    const renderList = () => {
        if (!entries) {
            return error ? (
                <Tile tint="rose">
                    <Text color={rose.ink}>{t('staff.notifyLog.error')}</Text>
                </Tile>
            ) : (
                <ActivityIndicator color={colors.muted} />
            )
        }
        if (entries.length === 0) {
            return <Text tone="muted">{t('staff.notifyLog.empty')}</Text>
        }
        return entries.map((entry) => <LogEntry key={entry.id} entry={entry} />)
    }

    return (
        <Screen
            showBack={false}
            left={<Text variant="title">{t('staff.notifyLog.title')}</Text>}
            right={<StaffAccountButton />}
            refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.muted} />}
        >
            <Text variant="caption" tone="muted">
                {t('staff.notifyLog.hint')}
            </Text>
            {renderList()}
        </Screen>
    )
}
