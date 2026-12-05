import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { AppState } from 'react-native'

import { getPushPermission, requestPushToken, type PushPermission } from '@/services/pushNotifications'
import { declineUpdates, startUpdates, stopUpdates, usePushSettings } from '@/stores/pushStore'

export const useRequestUpdates = () => {
    const { enabled, declined } = usePushSettings()
    const [permission, setPermission] = useState<PushPermission | null>(null)

    useEffect(() => {
        const check = () => {
            getPushPermission().then(setPermission)
        }
        check()
        const subscription = AppState.addEventListener('change', (state) => {
            if (state === 'active') {
                check()
            }
        })
        return () => subscription.remove()
    }, [])

    const turnOn = useMutation({
        mutationFn: async (codes: string[]) => {
            const token = await requestPushToken()
            setPermission(await getPushPermission())
            if (!token) {
                declineUpdates()
                return false
            }
            await startUpdates(codes, token)
            return true
        },
        networkMode: 'always',
        retry: 0,
    })

    const turnOff = useMutation({
        mutationFn: (codes: string[]) => stopUpdates(codes, { turnOff: true }),
        networkMode: 'always',
        retry: 0,
    })

    return {
        isReady: permission !== null,
        isOn: enabled && permission === 'granted',
        isBlocked: permission === 'blocked',
        isDeclined: declined,
        turnOn,
        turnOff,
    }
}
