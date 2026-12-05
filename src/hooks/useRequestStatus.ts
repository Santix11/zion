import { useQuery } from '@tanstack/react-query'

import { getRequestStatus } from '@/api/careRequests/getRequestStatus'
import { getCachedStatus, saveCachedStatus } from '@/stores/statusCacheStore'

export const REQUEST_STATUS_KEY = 'requestStatus'

export const useRequestStatus = (code: string) =>
    useQuery({
        queryKey: [REQUEST_STATUS_KEY, code],
        queryFn: async () => {
            const info = await getRequestStatus(code)
            if (info) {
                saveCachedStatus(code, info)
            }
            return info
        },
        enabled: code !== '',
        initialData: () => getCachedStatus(code)?.info,
        initialDataUpdatedAt: () => getCachedStatus(code)?.fetchedAt,
    })