import { useMMKVObject } from 'react-native-mmkv'

import { registerPush, unregisterPush } from '@/api/careRequests/pushUpdates'
import { secureStorage } from '@/services/storage'

const PUSH_KEY = 'push.updates'

interface PushSettings {
    enabled: boolean
    token: string | null
    pendingStops: string[]
    declined: boolean
}

const DEFAULT_SETTINGS: PushSettings = { enabled: false, token: null, pendingStops: [], declined: false }

const readPushSettings = (): PushSettings => {
    const json = secureStorage.getString(PUSH_KEY)
    return json ? { ...DEFAULT_SETTINGS, ...(JSON.parse(json) as Partial<PushSettings>) } : DEFAULT_SETTINGS
}

const writePushSettings = (changes: Partial<PushSettings>) => {
    secureStorage.set(PUSH_KEY, JSON.stringify({ ...readPushSettings(), ...changes }))
}

export const usePushSettings = (): PushSettings => {
    const [settings] = useMMKVObject<PushSettings>(PUSH_KEY, secureStorage)
    return { ...DEFAULT_SETTINGS, ...settings }
}

export const startUpdates = async (codes: string[], token: string) => {
    await Promise.all(codes.map((code) => registerPush(code, token)))
    const { pendingStops } = readPushSettings()
    writePushSettings({ enabled: true, declined: false, token, pendingStops: pendingStops.filter((code) => !codes.includes(code)) })
}

export const declineUpdates = () => {
    writePushSettings({ declined: true })
}

export const startUpdatesForNewCode = (code: string) => {
    const { enabled, token } = readPushSettings()
    if (enabled && token) {
        registerPush(code, token).catch(() => {})
    }
}

export const flushPendingStops = async () => {
    const { token, pendingStops } = readPushSettings()
    if (!token || pendingStops.length === 0) {
        return
    }
    const results = await Promise.allSettled(pendingStops.map((code) => unregisterPush(code, token)))
    const stopped = pendingStops.filter((_, i) => results[i].status === 'fulfilled')
    writePushSettings({ pendingStops: readPushSettings().pendingStops.filter((code) => !stopped.includes(code)) })
}

// Queued first, so a code removed while offline still stops getting updates later.
export const stopUpdates = (codes: string[], { turnOff = false } = {}) => {
    const { token, pendingStops } = readPushSettings()
    writePushSettings({
        ...(turnOff ? { enabled: false, declined: true } : {}),
        pendingStops: token ? [...new Set([...pendingStops, ...codes])] : pendingStops,
    })
    return flushPendingStops()
}
