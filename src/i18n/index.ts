import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import { en } from '@/i18n/en'

export const resources = {
    en: { translation: en },
}

// eslint-disable-next-line import/no-named-as-default-member
i18n.use(initReactI18next).init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    initAsync: false,
    interpolation: {
        escapeValue: false,
    },
})

export default i18n