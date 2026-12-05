import { router } from 'expo-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { ChoiceTile } from '@/components/ChoiceTile/ChoiceTile'
import { FormFooter } from '@/components/FormFooter/FormFooter'
import { Screen } from '@/components/Screen/Screen'
import { StepProgress } from '@/components/StepProgress/StepProgress'
import { Text } from '@/components/Text/Text'
import { CARE_TYPE_OPTIONS } from '@/constants/careOptions'
import { CARE_TYPES } from '@/interfaces/CareRequest'
import { UrgencyPicker } from '@/screens/SubmitRequestType/UrgencyPicker'
import { startDraft, updateDraft, useDraft } from '@/stores/draftStore'

export const SubmitRequestType = () => {
    const { t } = useTranslation()
    const draft = useDraft()

    useEffect(() => {
        if (!draft) {
            startDraft()
        }
    }, [draft])

    const canContinue = !!draft?.careType && !!draft?.urgency

    const goNext = () => {
        updateDraft({ step: 'details' })
        router.push('/SubmitRequest/Details')
    }

    const closeForm = () => router.dismissTo('/')

    return (
        <Screen
            title={t('submitRequest.type.title')}
            onClose={closeForm}
            right={<StepProgress step={1} />}
            footer={<FormFooter nextLabel={t('common.next')} onNext={goNext} nextDisabled={!canContinue} />}
        >
            <View style={styles.grid} accessibilityRole="radiogroup">
                {CARE_TYPES.map((careType) => (
                    <ChoiceTile
                        key={careType}
                        label={t(`careTypes.${careType}`)}
                        icon={CARE_TYPE_OPTIONS[careType].icon}
                        tint={CARE_TYPE_OPTIONS[careType].tint}
                        selected={draft?.careType === careType}
                        onPress={() => updateDraft({ careType })}
                        style={styles.gridItem}
                    />
                ))}
            </View>

            <Text variant="heading" style={styles.subheading}>
                {t('submitRequest.type.urgencyTitle')}
            </Text>
            <UrgencyPicker value={draft?.urgency ?? null} onChange={(urgency) => updateDraft({ urgency })} />

            <Text variant="caption" tone="muted">
                {t('submitRequest.type.emergency')}
            </Text>
        </Screen>
    )
}

const styles = StyleSheet.create({
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    gridItem: { flexBasis: '40%', flexGrow: 1 },
    subheading: { marginTop: 8 },
})