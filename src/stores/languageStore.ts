import { useMMKVString } from 'react-native-mmkv'

import { secureStorage } from '@/services/storage'

const LANGUAGE_KEY = 'languagePreference'

export const APP_LANGUAGES = ['en', 'es'] as const
export type AppLanguage = (typeof APP_LANGUAGES)[number]
export type LanguagePreference = AppLanguage | 'system'

const isPreference = (value: string | undefined): value is LanguagePreference =>
    value === 'system' || APP_LANGUAGES.includes(value as AppLanguage)

export const readLanguagePreference = (): LanguagePreference => {
    const value = secureStorage.getString(LANGUAGE_KEY)
    return isPreference(value) ? value : 'system'
}

export const saveLanguagePreference = (preference: LanguagePreference) => {
    secureStorage.set(LANGUAGE_KEY, preference)
}

export const useLanguagePreference = (): LanguagePreference => {
    const [value] = useMMKVString(LANGUAGE_KEY, secureStorage)
    return isPreference(value) ? value : 'system'
}
