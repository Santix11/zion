import { router, useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button/Button'
import { ChipGroup } from '@/components/ChipGroup/ChipGroup'
import { Screen } from '@/components/Screen/Screen'
import { StatusPill } from '@/components/StatusPill/StatusPill'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { UrgencyPill } from '@/components/UrgencyPill/UrgencyPill'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useRequestDetail, useStaffMembers, useUpdateRequest } from '@/hooks/useStaffRequests'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { RequestStatus } from '@/interfaces/CareRequest'
import { NotesSection } from '@/screens/ViewRequest/NotesSection'
import { RequestInfo } from '@/screens/ViewRequest/RequestInfo'
import { formatDateTime } from '@/utils/formatDate'

const ACTIVE_STATUSES: RequestStatus[] = ['received', 'in_review', 'assigned']
const NOBODY = 'nobody'

export const ViewRequest = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const rose = useTileColors('rose')
    const isOnline = useIsOnline()
    const { id } = useLocalSearchParams<{ id: string }>()

    const { data: request, error } = useRequestDetail(id)
    const { data: members = [] } = useStaffMembers()
    const update = useUpdateRequest(id)

    const busy = !isOnline || update.isPending

    const changeStatus = (status: RequestStatus) => {
        if (request && status !== request.status) {
            update.mutate({ status, assignedTo: null })
        }
    }

    const changeAssignee = (value: string) => {
        if (!request) {
            return
        }
        if (value === NOBODY) {
            update.mutate({ assignedTo: null, status: request.status === 'assigned' ? 'in_review' : undefined })
        } else {
            update.mutate({ assignedTo: value, status: request.status === 'assigned' ? undefined : 'assigned' })
        }
    }

    const confirm = (
        title: string,
        message: string,
        action: string,
        changes: { status: RequestStatus; assignedTo?: null },
    ) => {
        Alert.alert(title, message, [
            { text: t('common.cancel'), style: 'cancel' },
            {
                text: action,
                onPress: async () => {
                    try {
                        await update.mutateAsync(changes)
                        router.back()
                    } catch {
                    }
                },
            },
        ])
    }

    if (!request) {
        return (
            <Screen>
                {request === null ? (
                    <Text tone="muted">{t('staff.detail.notFound')}</Text>
                ) : error ? (
                    <Tile tint="rose">
                        <Text color={rose.ink}>{t('staff.list.error')}</Text>
                    </Tile>
                ) : (
                    <ActivityIndicator color={colors.muted} />
                )}
            </Screen>
        )
    }

    const isCompleted = request.status === 'completed'

    const footer = isCompleted ? (
        <Button
            text={isOnline ? t('staff.detail.reopen') : t('staff.detail.waiting')}
            variant="secondary"
            disabled={busy}
            onPress={() =>
                confirm(t('staff.detail.reopenTitle'), t('staff.detail.reopenMessage'), t('staff.detail.reopen'), {
                    status: 'received',
                    assignedTo: null,
                })
            }
        />
    ) : (
        <Button
            text={isOnline ? t('staff.detail.markCompleted') : t('staff.detail.waiting')}
            disabled={busy}
            buttonLoader={update.isPending}
            onPress={() =>
                confirm(
                    t('staff.detail.completeTitle'),
                    t('staff.detail.completeMessage'),
                    t('staff.detail.markCompleted'),
                    { status: 'completed' },
                )
            }
        />
    )

    return (
        <Screen
            right={
                <Text variant="code" style={styles.code} selectable>
                    {request.code}
                </Text>
            }
            footer={footer}
        >
            <View style={styles.pills}>
                <UrgencyPill urgency={request.urgency} />
                <StatusPill status={request.status} />
                <Text variant="caption" tone="muted" style={styles.sent}>
                    {t('staff.detail.sent', { date: formatDateTime(request.createdAt) })}
                </Text>
            </View>

            <RequestInfo request={request} />

            {update.isError ? (
                <Tile tint="rose">
                    <Text color={rose.ink} accessibilityLiveRegion="polite">
                        {t('staff.detail.saveError')}
                    </Text>
                </Tile>
            ) : null}

            {isCompleted ? null : (
                <>
                    <Text variant="label" tone="muted">
                        {t('staff.detail.status')}
                    </Text>
                    <ChipGroup
                        label={t('staff.detail.status')}
                        options={ACTIVE_STATUSES.map((value) => ({
                            value,
                            label: t(`statuses.${value}`),
                            disabled: value === 'assigned',
                        }))}
                        value={request.status}
                        onChange={changeStatus}
                        disabled={busy}
                    />
                    {request.status === 'assigned' ? null : (
                        <Text variant="caption" tone="muted">
                            {t('staff.detail.assignHint')}
                        </Text>
                    )}

                    <Text variant="label" tone="muted">
                        {t('staff.detail.assignedTo')}
                    </Text>
                    <ChipGroup
                        label={t('staff.detail.assignedTo')}
                        options={[
                            { value: NOBODY, label: t('staff.detail.nobody') },
                            ...members.map((member) => ({ value: member.userId, label: member.displayName })),
                        ]}
                        value={request.assignedTo ?? NOBODY}
                        onChange={changeAssignee}
                        disabled={busy}
                    />
                </>
            )}

            <NotesSection requestId={request.id} kind="member" notes={request.memberNotes} disabled={!isOnline} />
            <NotesSection requestId={request.id} kind="internal" notes={request.internalNotes} disabled={!isOnline} />
        </Screen>
    )
}

const styles = StyleSheet.create({
    code: { fontSize: 18, lineHeight: 24 },
    pills: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
    sent: { marginLeft: 'auto' },
})
