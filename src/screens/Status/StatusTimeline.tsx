import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

import { Icon } from '@/components/Icon/Icon'
import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'
import { REQUEST_STATUSES, type RequestStatus, type RequestStatusInfo } from '@/interfaces/CareRequest'
import { formatDateTime } from '@/utils/formatDate'

interface StatusTimelineProps {
    info: RequestStatusInfo
}

const reachedAt = (info: RequestStatusInfo, status: RequestStatus) => {
    if (status === 'received') {
        return info.submittedAt
    }
    return [...info.history].reverse().find((change) => change.status === status)?.at
}

export const StatusTimeline: FC<StatusTimelineProps> = ({ info }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const current = REQUEST_STATUSES.indexOf(info.status)

    return (
        <View style={styles.timeline}>
            {REQUEST_STATUSES.map((status, index) => {
                const reached = index <= current
                const isCurrent = index === current
                const isLast = index === REQUEST_STATUSES.length - 1
                const at = reached ? reachedAt(info, status) : undefined
                const fill = reached ? colors.primaryButtonBackgroundColor : 'transparent'
                const line = index < current ? colors.primaryButtonBackgroundColor : `${colors.muted}40`

                return (
                    <Animated.View
                        key={status}
                        entering={FadeInDown.delay(index * 120).duration(250)}
                        style={styles.step}
                        accessible
                        accessibilityLabel={[t(`statuses.${status}`), at ? formatDateTime(at) : null]
                            .filter(Boolean)
                            .join(', ')}
                        accessibilityState={{ selected: isCurrent, disabled: !reached }}
                    >
                        <View style={styles.rail}>
                            <View
                                style={[
                                    styles.dot,
                                    { backgroundColor: fill, borderColor: reached ? fill : colors.muted },
                                ]}
                            >
                                {reached ? <Icon name="check" color={colors.primary} size={14} /> : null}
                            </View>
                            {isLast ? null : <View style={[styles.line, { backgroundColor: line }]} />}
                        </View>

                        <View style={styles.flex}>
                            <Text variant="bodyStrong" tone={reached ? 'default' : 'muted'}>
                                {t(`statuses.${status}`)}
                            </Text>
                            {at ? (
                                <Text variant="caption" tone="muted">
                                    {formatDateTime(at)}
                                </Text>
                            ) : null}
                            {isCurrent ? <Text variant="caption">{t(`status.hints.${status}`)}</Text> : null}
                        </View>
                    </Animated.View>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    timeline: { marginTop: 10 },
    step: { flexDirection: 'row', gap: 12 },
    rail: { alignItems: 'center', width: 24 },
    dot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    line: { width: 2, flex: 1, minHeight: 14, marginVertical: 2 },
    flex: { flex: 1, paddingBottom: 14 },
})