import Constants from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { AndroidImportance } from 'expo-notifications'
import { Linking, Platform } from 'react-native'

import i18n from '@/i18n'

export const UPDATES_CHANNEL_ID = 'status-updates'

export type PushPermission = 'granted' | 'undetermined' | 'blocked'

export const setUpNotifications = () => {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    })
}

const toPermission = ({ granted, canAskAgain }: Notifications.NotificationPermissionsStatus): PushPermission => {
    if (granted) {
        return 'granted'
    }
    return canAskAgain ? 'undetermined' : 'blocked'
}

export const getPushPermission = async () => toPermission(await Notifications.getPermissionsAsync())

export const requestPushToken = async (): Promise<string | null> => {
    // Android 13+ only shows the permission prompt once a channel exists.
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(UPDATES_CHANNEL_ID, {
            name: i18n.t('updates.channelName'),
            importance: AndroidImportance.HIGH,
        })
    }

    const permission = toPermission(await Notifications.requestPermissionsAsync())
    if (permission !== 'granted') {
        return null
    }

    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId })
    return data
}

export const openNotificationSettings = () => Linking.openSettings()
