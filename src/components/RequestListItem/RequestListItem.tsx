import { router } from 'expo-router'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated'

import { Icon } from '@/components/Icon/Icon'
import { ScalePressable } from '@/components/ScalePressable/ScalePressable'
import { StatusPill } from '@/components/StatusPill/StatusPill'
import { Text } from '@/components/Text/Text'
import { UrgencyPill } from '@/components/UrgencyPill/UrgencyPill'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { StaffRequestSummary } from '@/interfaces/CareRequest'
import { fonts } from '@/theme/fonts'
import { formatDate, formatDateTime } from '@/utils/formatDate'

interface RequestListItemProps {
    request: StaffRequestSummary
    archived?: boolean
}

export const RequestListItem: FC<RequestListItemProps> = ({ request, archived = false }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme

    const who = request.name ?? t('staff.list.anonymous')
    const when =
        archived && request.completedAt
            ? t('staff.archive.completed', { date: formatDate(request.completedAt) })
            : formatDateTime(request.createdAt)
    const meta = [who, when, archived ? request.assignedName : null].filter(Boolean).join(' · ')
    const careType = t(`careTypes.${request.careType}`)
    const barColor = archived ? colors.completed : colors[request.urgency]

    const open = () => router.push({ pathname: '/staff/ViewRequest/[id]', params: { id: request.id } })

    return (
        <Animated.View layout={LinearTransition.duration(220)} entering={FadeIn.duration(200)}>
            <ScalePressable
                onPress={open}
                activeScale={0.98}
                accessibilityLabel={[
                    careType,
                    archived ? t('statuses.completed') : t(`urgencies.${request.urgency}.label`),
                    archived ? null : t(`statuses.${request.status}`),
                    meta,
                ]
                    .filter(Boolean)
                    .join(', ')}
                accessibilityHint={t('staff.list.openHint')}
                style={[styles.row, { backgroundColor: colors.tile }]}
            >
                <View style={[styles.bar, { backgroundColor: barColor }]} />
                <View style={styles.body}>
                    <View style={styles.titleRow}>
                        <Text variant="heading" style={styles.flex} numberOfLines={1}>
                            {careType}
                        </Text>
                        <Text variant="caption" tone="muted" style={styles.code}>
                            {request.code}
                        </Text>
                    </View>
                    <Text variant="caption" tone="muted">
                        {meta}
                    </Text>
                    <View style={styles.pills}>
                        {archived ? null : <UrgencyPill urgency={request.urgency} />}
                        <StatusPill status={request.status} />
                    </View>
                </View>
                <Icon name="forward" color={colors.muted} size={18} />
            </ScalePressable>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderRadius: 20,
        paddingVertical: 14,
        paddingLeft: 12,
        paddingRight: 14,
    },
    bar: { width: 5, alignSelf: 'stretch', borderRadius: 3 },
    body: { flex: 1, gap: 4 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    flex: { flex: 1 },
    code: { fontFamily: fonts.code },
    pills: { flexDirection: 'row', gap: 6, marginTop: 4 },
})
