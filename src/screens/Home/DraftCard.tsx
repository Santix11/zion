import { router, type Href } from 'expo-router'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, StyleSheet, View } from 'react-native'

import { SubmitError } from '@/api/careRequests/submitCareRequest'
import { Button } from '@/components/Button/Button'
import { Pill } from '@/components/Pill/Pill'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useSubmitRequest } from '@/hooks/useSubmitRequest'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { DraftStep, RequestDraft } from '@/interfaces/CareRequest'
import { clearDraft } from '@/stores/draftStore'

const STEP_ROUTES: Record<DraftStep, Href> = {
    type: '/SubmitRequest/Type',
    details: '/SubmitRequest/Details',
    contact: '/SubmitRequest/Contact',
    review: '/SubmitRequest/Review',
}

const STEP_NUMBERS: Record<Exclude<DraftStep, 'review'>, number> = { type: 1, details: 2, contact: 3 }

interface DraftCardProps {
    draft: RequestDraft
}

export const DraftCard: FC<DraftCardProps> = ({ draft }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const { ink } = useTileColors('butter')
    const isOnline = useIsOnline()
    const submit = useSubmitRequest()

    const unconfirmed = draft.sendingStartedAt !== null

    // Render must be pure (React Compiler), so read the clock once when the card appears.
    const [openedAt] = useState(() => Date.now())

    const timeAgo = () => {
        const minutes = Math.max(0, Math.floor((openedAt - draft.updatedAt) / 60_000))
        if (minutes < 1) return t('home.time.justNow')
        if (minutes < 60) return t('home.time.minutes', { n: minutes })
        if (minutes < 60 * 24) return t('home.time.hours', { n: Math.floor(minutes / 60) })
        return t('home.time.days', { n: Math.floor(minutes / (60 * 24)) })
    }

    const careType = draft.careType ? t(`careTypes.${draft.careType}`) : t('home.draft.newRequest')
    const progress =
        draft.step === 'review'
            ? t('home.draft.atReview', { careType })
            : t('home.draft.atStep', { careType, step: STEP_NUMBERS[draft.step] })

    const discard = () => {
        Alert.alert(t('home.draft.discardTitle'), t('home.draft.discardMessage'), [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('home.draft.discard'), style: 'destructive', onPress: clearDraft },
        ])
    }

    const errorReason = submit.error instanceof SubmitError ? submit.error.reason : 'unknown'

    return (
        <Tile tint="butter" style={styles.card}>
            <View style={styles.header}>
                <Text variant="heading" color={ink} style={styles.flex}>
                    {unconfirmed ? t('home.draft.unconfirmedTitle') : t('home.draft.title')}
                </Text>
                {draft.urgency ? (
                    <Pill label={t(`urgencies.${draft.urgency}.label`)} color={colors[draft.urgency]} />
                ) : null}
            </View>

            <Text variant="caption" color={ink}>
                {unconfirmed ? t('home.draft.unconfirmedBody') : `${progress} ${t('home.draft.edited', { when: timeAgo() })}`}
            </Text>

            {submit.isError ? (
                <Text variant="caption" color={colors.urgent} accessibilityLiveRegion="polite">
                    {t(`submitErrors.${errorReason}`)}
                </Text>
            ) : null}

            <View style={styles.buttons}>
                {unconfirmed ? (
                    <Button
                        text={isOnline ? t('home.draft.checkAndSend') : t('review.waiting')}
                        onPress={() => submit.mutate(draft)}
                        buttonLoader={submit.isPending}
                        disabled={!isOnline}
                        buttonStyle={styles.flex}
                    />
                ) : (
                    <Button
                        text={t('home.draft.continue')}
                        onPress={() => router.push(STEP_ROUTES[draft.step])}
                        buttonStyle={styles.flex}
                    />
                )}
                <Button text={t('home.draft.discard')} variant="secondary" onPress={discard} buttonStyle={styles.flex} />
            </View>
        </Tile>
    )
}

const styles = StyleSheet.create({
    card: { gap: 8 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    flex: { flex: 1 },
    buttons: { flexDirection: 'row', gap: 8, marginTop: 6 },
})