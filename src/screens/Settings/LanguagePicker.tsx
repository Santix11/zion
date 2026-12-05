import { Picker, Row, Spacer } from '@expo/ui'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'

import { Tile } from '@/components/Tile/Tile'
import i18n, { resolveLanguage } from '@/i18n'
import { PickerHost } from '@/screens/Settings/PickerHost'
import { saveLanguagePreference, useLanguagePreference, type LanguagePreference } from '@/stores/languageStore'

export const LanguagePicker = () => {
    const { t } = useTranslation()
    const preference = useLanguagePreference()

    const choose = (next: LanguagePreference) => {
        saveLanguagePreference(next)
        i18n.changeLanguage(resolveLanguage(next))
    }

    return (
        <Tile style={styles.tile}>
            <PickerHost>
                <Row alignment="center">
                    <Picker
                        selectedValue={preference}
                        onValueChange={choose}
                        accessibilityLabel={t('settings.language')}
                    >
                        <Picker.Item label={t('settings.languageSystem')} value="system" />
                        <Picker.Item label="English" value="en" />
                        <Picker.Item label="Español" value="es" />
                    </Picker>
                    <Spacer flexible />
                </Row>
            </PickerHost>
        </Tile>
    )
}

const styles = StyleSheet.create({
    tile: { paddingVertical: 10 },
})
