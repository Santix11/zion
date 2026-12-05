import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { FormFooter } from '@/components/FormFooter/FormFooter'
import { Icon } from '@/components/Icon/Icon'
import { Screen } from '@/components/Screen/Screen'
import { StepProgress } from '@/components/StepProgress/StepProgress'
import { Text } from '@/components/Text/Text'
import { TextField } from '@/components/TextField/TextField'
import { useTileColors } from '@/components/Tile/Tile'
import { updateDraft, useDraft } from '@/stores/draftStore'
import { DESCRIPTION_MAX, NAME_MAX, validateDescription, validateName } from '@/utils/validation'

export const SubmitRequestDetails = () => {
    const { t } = useTranslation()
    const draft = useDraft()
    const privacy = useTileColors('sky')

    const [touched, setTouched] = useState({ name: false, description: false })

    const name = draft?.name ?? ''
    const description = draft?.description ?? ''
    const nameError = validateName(name)
    const descriptionError = validateDescription(description)

    const goNext = () => {
        if (nameError || descriptionError) {
            setTouched({ name: true, description: true })
            return
        }
        updateDraft({ step: 'contact' })
        router.push('/SubmitRequest/Contact')
    }

    const goBack = () => router.dismissTo('/SubmitRequest/Type')
    const closeForm = () => router.dismissTo('/')

    return (
        <Screen
            title={t('submitRequest.details.title')}
            onClose={closeForm}
            onBack={goBack}
            right={<StepProgress step={2} />}
            footer={<FormFooter nextLabel={t('common.next')} onNext={goNext} onBack={goBack} />}
        >
            <TextField
                label={t('submitRequest.details.nameLabel')}
                optionalText={t('submitRequest.details.optional')}
                placeholder={t('submitRequest.details.namePlaceholder')}
                help={t('submitRequest.details.nameHelp')}
                error={touched.name && nameError ? t(`validation.${nameError}`) : null}
                value={name}
                onChangeText={(text) => updateDraft({ name: text })}
                onBlur={() => setTouched((current) => ({ ...current, name: true }))}
                maxLength={NAME_MAX}
                autoComplete="given-name"
                textContentType="givenName"
                returnKeyType="next"
                autoCorrect={false}
            />

            <TextField
                label={t('submitRequest.details.descriptionLabel')}
                help={t('submitRequest.details.descriptionHelp')}
                error={touched.description && descriptionError ? t(`validation.${descriptionError}`) : null}
                value={description}
                onChangeText={(text) => updateDraft({ description: text })}
                onBlur={() => setTouched((current) => ({ ...current, description: true }))}
                maxLength={DESCRIPTION_MAX}
                showCount
                multiline
            />

            <View style={[styles.note, { backgroundColor: privacy.background }]}>
                <Icon name="lock" color={privacy.ink} size={18} />
                <Text variant="caption" color={privacy.ink} style={styles.noteText}>
                    {t('submitRequest.details.privacy')}
                </Text>
            </View>
        </Screen>
    )
}

const styles = StyleSheet.create({
    note: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    noteText: { flex: 1 },
})