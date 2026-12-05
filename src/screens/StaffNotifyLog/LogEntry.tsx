import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { Text } from '@/components/Text/Text'
import { Tile } from '@/components/Tile/Tile'
import type { NotificationLogEntry } from '@/interfaces/CareRequest'
import { formatDateTime } from '@/utils/formatDate'
import { spellOut } from '@/utils/referenceCode'

interface LogEntryProps {
    entry: NotificationLogEntry
}

export const LogEntry: FC<LogEntryProps> = ({ entry }) => {
    const { t } = useTranslation()

    const newStatus = t(`statuses.${entry.newStatus}`)
    const change = entry.oldStatus
        ? t('staff.notifyLog.change', { from: t(`statuses.${entry.oldStatus}`), to: newStatus })
        : newStatus
    const by = entry.changedByName
        ? t('staff.notifyLog.by', { name: entry.changedByName })
        : t('staff.notifyLog.outsideApp')
    const details = [change, by, t(`contactMethods.${entry.channel}.label`)].join(' · ')
    const time = formatDateTime(entry.createdAt)

    return (
        <Tile style={styles.tile}>
            <View
                style={styles.entry}
                accessible
                accessibilityLabel={`${spellOut(entry.code)}, ${time}. ${details}. ${entry.message}`}
            >
                <View style={styles.top}>
                    <Text variant="code" style={styles.code}>
                        {entry.code}
                    </Text>
                    <Text variant="caption" tone="muted">
                        {time}
                    </Text>
                </View>
                <Text variant="caption" tone="muted">
                    {details}
                </Text>
                <Text>{entry.message}</Text>
            </View>
        </Tile>
    )
}

const styles = StyleSheet.create({
    tile: { paddingVertical: 14 },
    entry: { gap: 6 },
    top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
    code: { fontSize: 16, lineHeight: 22 },
})
