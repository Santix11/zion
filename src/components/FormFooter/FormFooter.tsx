import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button/Button'
import { Icon } from '@/components/Icon/Icon'
import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'

interface FormFooterProps {
    nextLabel: string
    onNext: () => void
    nextDisabled?: boolean
    onBack?: () => void
}

export const FormFooter: FC<FormFooterProps> = ({ nextLabel, onNext, nextDisabled = false, onBack }) => {
    const { colors } = useThemeMode().theme
    const { t } = useTranslation()

    return (
        <View style={styles.footer}>
            <View style={styles.buttons}>
                {onBack ? (
                    <Button
                        text={t('common.back')}
                        variant="secondary"
                        onPress={onBack}
                        buttonStyle={styles.flex}
                    />
                ) : null}
                <Button text={nextLabel} onPress={onNext} disabled={nextDisabled} buttonStyle={styles.flex} />
            </View>
            <View style={styles.saved}>
                <Icon name="check" color={colors.muted} size={14} />
                <Text variant="caption" tone="muted">
                    {t('submitRequest.saved')}
                </Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    footer: { gap: 10 },
    buttons: { flexDirection: 'row', gap: 8 },
    flex: { flex: 1 },
    saved: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
})