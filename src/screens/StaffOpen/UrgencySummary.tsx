import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { ScalePressable } from '@/components/ScalePressable/ScalePressable'
import { Text } from '@/components/Text/Text'
import { useTileColors, type TileTint } from '@/components/Tile/Tile'
import { URGENCIES, type StaffRequestSummary, type Urgency } from '@/interfaces/CareRequest'

const TINTS: Record<Urgency, TileTint> = { urgent: 'rose', soon: 'peach', routine: 'sky' }

interface UrgencyTileProps {
    urgency: Urgency
    count: number
    selected: boolean
    onPress: () => void
}

const UrgencyTile: FC<UrgencyTileProps> = ({ urgency, count, selected, onPress }) => {
    const { t } = useTranslation()
    const { background, ink } = useTileColors(selected ? 'teal' : TINTS[urgency])
    const label = t(`urgencies.${urgency}.label`)

    return (
        <ScalePressable
            onPress={onPress}
            activeScale={0.97}
            accessibilityLabel={t('staff.open.urgencyCount', { urgency: label, n: count })}
            accessibilityHint={t('staff.open.filterHint')}
            accessibilityState={{ selected }}
            style={[styles.tile, urgency === 'urgent' && styles.wide, { backgroundColor: background }]}
        >
            <Text variant="display" color={ink}>
                {count}
            </Text>
            <Text variant="label" color={ink} numberOfLines={1} adjustsFontSizeToFit>
                {label}
            </Text>
        </ScalePressable>
    )
}

interface UrgencySummaryProps {
    requests: StaffRequestSummary[]
    filter: Urgency | null
    onFilter: (urgency: Urgency | null) => void
}

export const UrgencySummary: FC<UrgencySummaryProps> = ({ requests, filter, onFilter }) => (
    <View style={styles.row}>
        {URGENCIES.map((urgency) => (
            <UrgencyTile
                key={urgency}
                urgency={urgency}
                count={requests.filter((request) => request.urgency === urgency).length}
                selected={filter === urgency}
                onPress={() => onFilter(filter === urgency ? null : urgency)}
            />
        ))}
    </View>
)

const styles = StyleSheet.create({
    row: { flexDirection: 'row', gap: 8 },
    tile: { flex: 1, borderRadius: 20, padding: 14, minHeight: 92, justifyContent: 'space-between' },
    wide: { flex: 1.25 },
})
