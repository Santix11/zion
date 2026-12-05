import { useMMKVObject } from 'react-native-mmkv'

import type { FlagRow } from '@/api/flags'
import type { FlagKey } from '@/constants/flags'
import { secureStorage } from '@/services/storage'

const FLAGS_KEY = 'flags'

type FlagValues = Record<string, boolean>

const readFlags = (): FlagValues => {
    const json = secureStorage.getString(FLAGS_KEY)
    return json ? (JSON.parse(json) as FlagValues) : {}
}

export const saveFlags = (rows: FlagRow[]) => {
    secureStorage.set(
        FLAGS_KEY,
        JSON.stringify(Object.fromEntries(rows.map(({ key, enabled }) => [key, enabled]))),
    )
}

export const saveFlag = (key: string, enabled: boolean) => {
    secureStorage.set(FLAGS_KEY, JSON.stringify({ ...readFlags(), [key]: enabled }))
}

export const useFlag = (key: FlagKey): boolean => {
    const [flags] = useMMKVObject<FlagValues>(FLAGS_KEY, secureStorage)
    return flags?.[key] ?? false
}
