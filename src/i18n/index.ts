import { getLocales } from 'expo-localization'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { readLanguagePreference, type AppLanguage, type LanguagePreference } from '@/stores/languageStore'

export const resources = {
    en: { translation: en },
    es: { translation: es },
}

export const resolveLanguage = (preference: LanguagePreference): AppLanguage => {
    if (preference !== 'system') {
        return preference
    }
    return getLocales()[0]?.languageCode === 'es' ? 'es' : 'en'
}

// eslint-disable-next-line import/no-named-as-default-member
i18n.use(initReactI18next).init({
    resources,
    lng: resolveLanguage(readLanguagePreference()),
    fallbackLng: 'en',
    initAsync: false,
    interpolation: {
        escapeValue: false,
    },
})

export default i18n
