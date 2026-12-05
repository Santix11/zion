import { useMMKVObject } from 'react-native-mmkv'

import { secureStorage } from '@/services/storage'

const STAFF_PROFILE_KEY = 'staff.profile'

export interface StaffProfile {
    userId: string
    displayName: string
}

export const saveStaffProfile = (profile: StaffProfile) => {
    secureStorage.set(STAFF_PROFILE_KEY, JSON.stringify(profile))
}

export const clearStaffProfile = () => {
    secureStorage.remove(STAFF_PROFILE_KEY)
}

export const getStaffProfile = (): StaffProfile | null => {
    const json = secureStorage.getString(STAFF_PROFILE_KEY)
    return json ? (JSON.parse(json) as StaffProfile) : null
}

export const useStaffProfile = (): StaffProfile | null => {
    const [profile] = useMMKVObject<StaffProfile>(STAFF_PROFILE_KEY, secureStorage)
    return profile ?? null
}
