import { useMMKVObject } from 'react-native-mmkv'

import type { CareType, SavedCode } from '@/interfaces/CareRequest'
import { secureStorage } from '@/services/storage'
import { removeCachedStatus } from '@/stores/statusCacheStore'

const SAVED_CODES_KEY = 'request.savedCodes'

const readSavedCodes = (): SavedCode[] => {
    const json = secureStorage.getString(SAVED_CODES_KEY)
    return json ? (JSON.parse(json) as SavedCode[]) : []
}

const writeSavedCodes = (codes: SavedCode[]) => {
    secureStorage.set(SAVED_CODES_KEY, JSON.stringify(codes))
}

export const addSavedCode = (code: string, careType: CareType) => {
    const others = readSavedCodes().filter((saved) => saved.code !== code)
    writeSavedCodes([{ code, careType, savedAt: Date.now() }, ...others])
}

export const removeSavedCode = (code: string) => {
    writeSavedCodes(readSavedCodes().filter((saved) => saved.code !== code))
    removeCachedStatus(code)
}

export const clearSavedCodes = () => {
    secureStorage.remove(SAVED_CODES_KEY)
}

export const useSavedCodes = (): SavedCode[] => {
    const [codes] = useMMKVObject<SavedCode[]>(SAVED_CODES_KEY, secureStorage)
    return codes ?? []
}