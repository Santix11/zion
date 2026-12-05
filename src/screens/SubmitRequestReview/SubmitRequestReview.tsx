import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { SubmitError } from '@/api/careRequests/submitCareRequest'
import { Button } from '@/components/Button/Button'
import { Icon } from '@/components/Icon/Icon'
import { Pill } from '@/components/Pill/Pill'
import { Screen } from '@/components/Screen/Screen'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useSubmitRequest } from '@/hooks/useSubmitRequest'
import { useThemeMode } from '@/hooks/useThemeMode'
import { ReviewRow } from '@/screens/SubmitRequestReview/ReviewRow'
import { useDraft } from '@/stores/draftStore'

export const SubmitRequestReview = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const draft = useDraft()
    const isOnline = useIsOnline()
    const submit = useSubmitRequest()
    const privacy = useTileColors('sky')
    const offline = useTileColors('peach')
    const failed = useTileColors('rose')

    if (!draft) {
        return null
    }

    const { careType, urgency, contactMethod } = draft

    const contactText =
        contactMethod === 'none' || !contactMethod
            ? t('contactMethods.none.label')
            : `${t(`contactMethods.${contactMethod}.label`)}, ${draft.contactDetail.trim()}`

    const errorReason = submit.error instanceof SubmitError ? submit.error.reason : 'unknown'

    const editType = () => router.dismissTo('/SubmitRequest/Type')
    const editDetails = () => router.dismissTo('/SubmitRequest/Details')
    const editContact = () => router.dismissTo('/SubmitRequest/Contact')
    const closeForm = () => router.dismissTo('/')

    const footer = isOnline ? (
        <Button
            text={t('review.send')}
            onPress={() => submit.mutate(draft)}
            buttonLoader={submit.isPending}
        />
    ) : (
        <Button text={t('review.waiting')} onPress={() => { }} disabled />
    )

    return (
        <Screen title={t('review.title')} onClose={closeForm} onBack={editContact} footer={footer}>
            {!isOnline ? (
                <View style={[styles.notice, { backgroundColor: offline.background }]}>
                    <Icon name="offline" color={offline.ink} />
                    <Text color={offline.ink} style={styles.flex}>
                        {t('review.offline')}
                    </Text>
                </View>
            ) : null}

            {submit.isError ? (
                <View
                    style={[styles.notice, { backgroundColor: failed.background }]}
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite"
                >
                    <Icon name="close" color={failed.ink} />
                    <Text color={failed.ink} style={styles.flex}>
                        {t(`submitErrors.${errorReason}`)}
                    </Text>
                </View>
            ) : null}

            <Tile style={styles.summary}>
                <ReviewRow label={t('review.careType')} onEdit={editType}>
                    <Text variant="bodyStrong">{careType ? t(`careTypes.${careType}`) : ''}</Text>
                </ReviewRow>
                <ReviewRow label={t('review.urgency')} onEdit={editType}>
                    {urgency ? <Pill label={t(`urgencies.${urgency}.label`)} color={colors[urgency]} /> : null}
                </ReviewRow>
                <ReviewRow label={t('review.name')} onEdit={editDetails}>
                    <Text variant="bodyStrong">{draft.name.trim() || t('review.anonymous')}</Text>
                </ReviewRow>
                <ReviewRow label={t('review.details')} onEdit={editDetails} stacked>
                    <Text>{draft.description.trim()}</Text>
                </ReviewRow>
                <ReviewRow label={t('review.contact')} onEdit={editContact} last>
                    <Text variant="bodyStrong" style={styles.contact}>
                        {contactText}
                    </Text>
                </ReviewRow>
            </Tile>

            {isOnline ? (
                <View style={[styles.notice, { backgroundColor: privacy.background }]}>
                    <Icon name="lock" color={privacy.ink} size={18} />
                    <Text variant="caption" color={privacy.ink} style={styles.flex}>
                        {t('review.privacy')}
                    </Text>
                </View>
            ) : (
                <Text variant="caption" tone="muted">
                    {t('review.offlineHint')}
                </Text>
            )}
        </Screen>
    )
}

const styles = StyleSheet.create({
    summary: { paddingVertical: 4, gap: 0 },
    notice: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    flex: { flex: 1 },
    contact: { flexShrink: 1, textAlign: 'right' },
})