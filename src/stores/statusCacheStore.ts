import type { RequestStatusInfo } from '@/interfaces/CareRequest'
import { secureStorage } from '@/services/storage'

const STATUS_CACHE_KEY = 'request.statusCache'

export interface CachedStatus {
    info: RequestStatusInfo
    fetchedAt: number
}

type StatusCache = Record<string, CachedStatus>

const readCache = (): StatusCache => {
    const json = secureStorage.getString(STATUS_CACHE_KEY)
    return json ? (JSON.parse(json) as StatusCache) : {}
}

const writeCache = (cache: StatusCache) => {
    secureStorage.set(STATUS_CACHE_KEY, JSON.stringify(cache))
}

export const getCachedStatus = (code: string): CachedStatus | undefined => readCache()[code]

export const saveCachedStatus = (code: string, info: RequestStatusInfo) => {
    writeCache({ ...readCache(), [code]: { info, fetchedAt: Date.now() } })
}

export const removeCachedStatus = (code: string) => {
    const cache = readCache()
    delete cache[code]
    writeCache(cache)
}

export const clearStatusCache = () => {
    secureStorage.remove(STATUS_CACHE_KEY)
}