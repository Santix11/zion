import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { ChoiceTile } from '@/components/ChoiceTile/ChoiceTile'
import { FormFooter } from '@/components/FormFooter/FormFooter'
import { Screen } from '@/components/Screen/Screen'
import { StepProgress } from '@/components/StepProgress/StepProgress'
import { TextField } from '@/components/TextField/TextField'
import { CONTACT_METHOD_OPTIONS } from '@/constants/careOptions'
import { CONTACT_METHODS, type ContactMethod } from '@/interfaces/CareRequest'
import { updateDraft, useDraft } from '@/stores/draftStore'
import { validateContactDetail } from '@/utils/validation'

const isPhoneMethod = (method: ContactMethod | null) => method === 'phone' || method === 'text'

export const SubmitRequestContact = () => {
    const { t } = useTranslation()
    const draft = useDraft()
    const [touched, setTouched] = useState(false)

    const method = draft?.contactMethod ?? null
    const detail = draft?.contactDetail ?? ''
    const detailError = validateContactDetail(method, detail)
    const detailMethod = method === 'none' ? null : method

    const pickMethod = (next: ContactMethod) => {
        const keepDetail = isPhoneMethod(method) && isPhoneMethod(next)
        updateDraft({ contactMethod: next, contactDetail: keepDetail ? detail : '' })
        setTouched(false)
    }

    const goNext = () => {
        if (detailError) {
            setTouched(true)
            return
        }
        updateDraft({ step: 'review' })
        router.push('/SubmitRequest/Review')
    }

    const goBack = () => router.dismissTo('/SubmitRequest/Details')
    const closeForm = () => router.dismissTo('/')

    return (
        <Screen
            title={t('submitRequest.contact.title')}
            onClose={closeForm}
            onBack={goBack}
            right={<StepProgress step={3} />}
            footer={
                <FormFooter nextLabel={t('submitRequest.contact.next')} onNext={goNext} nextDisabled={!method} onBack={goBack} />
            }
        >
            <View style={styles.grid} accessibilityRole="radiogroup">
                {CONTACT_METHODS.map((contactMethod) => (
                    <ChoiceTile
                        key={contactMethod}
                        label={t(`contactMethods.${contactMethod}.label`)}
                        description={contactMethod === 'none' ? t('contactMethods.none.hint') : undefined}
                        icon={CONTACT_METHOD_OPTIONS[contactMethod].icon}
                        tint={CONTACT_METHOD_OPTIONS[contactMethod].tint}
                        selected={method === contactMethod}
                        onPress={() => pickMethod(contactMethod)}
                        style={styles.gridItem}
                    />
                ))}
            </View>

            {detailMethod ? (
                <TextField
                    key={detailMethod}
                    label={t(`contactMethods.${detailMethod}.fieldLabel`)}
                    help={t('submitRequest.contact.help')}
                    error={touched && detailError ? t(`validation.${detailError}`) : null}
                    value={detail}
                    onChangeText={(text) => updateDraft({ contactDetail: text })}
                    onBlur={() => setTouched(true)}
                    maxLength={detailMethod === 'email' ? 254 : 20}
                    keyboardType={detailMethod === 'email' ? 'email-address' : 'phone-pad'}
                    autoComplete={detailMethod === 'email' ? 'email' : 'tel'}
                    textContentType={detailMethod === 'email' ? 'emailAddress' : 'telephoneNumber'}
                    autoCapitalize="none"
                    autoCorrect={false}
                />
            ) : null}
        </Screen>
    )
}

const styles = StyleSheet.create({
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    gridItem: { flexBasis: '40%', flexGrow: 1 },
})