import { onlineManager, useQueryClient } from '@tanstack/react-query'
import * as Notifications from 'expo-notifications'
import { router } from 'expo-router'
import { useEffect } from 'react'

import { REQUEST_STATUS_KEY } from '@/hooks/useRequestStatus'
import { flushPendingStops } from '@/stores/pushStore'

const codeOf = (notification: Notifications.Notification) => {
    const code = notification.request.content.data?.code
    return typeof code === 'string' ? code : null
}

const openStatus = (response: Notifications.NotificationResponse | null) => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
        return
    }
    const code = codeOf(response.notification)
    if (code) {
        router.push({ pathname: '/Status', params: { code } })
    }
}

export const useNotificationResponses = () => {
    const queryClient = useQueryClient()

    useEffect(() => {
        openStatus(Notifications.getLastNotificationResponse())
        Notifications.clearLastNotificationResponse()

        const tapped = Notifications.addNotificationResponseReceivedListener((response) => {
            openStatus(response)
            Notifications.clearLastNotificationResponse()
        })
        const received = Notifications.addNotificationReceivedListener((notification) => {
            const code = codeOf(notification)
            if (code) {
                queryClient.invalidateQueries({ queryKey: [REQUEST_STATUS_KEY, code] })
            }
        })
        const unsubscribeOnline = onlineManager.subscribe((online) => {
            if (online) {
                flushPendingStops().catch(() => {})
            }
        })
        flushPendingStops().catch(() => {})

        return () => {
            tapped.remove()
            received.remove()
            unsubscribeOnline()
        }
    }, [queryClient])
}
