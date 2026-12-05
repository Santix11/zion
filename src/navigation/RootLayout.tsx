import '@/i18n'
import { QueryClientProvider } from '@tanstack/react-query'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { useFlagSync } from '@/hooks/useFlagSync'
import { useNotificationResponses } from '@/hooks/useNotificationResponses'
import { useScreenOptions } from '@/hooks/useScreenOptions'
import { ThemeProvider, useThemeMode } from '@/hooks/useThemeMode'
import { setUpNotifications } from '@/services/pushNotifications'
import { queryClient } from '@/services/queryClient'
import { fontAssets } from '@/theme/fonts'

SplashScreen.preventAutoHideAsync()
setUpNotifications()

const RootStack = () => {
    const { theme } = useThemeMode()
    const screenOptions = useScreenOptions()
    useNotificationResponses()
    useFlagSync()

    return (
        <>
            <StatusBar style={theme.dark ? 'light' : 'dark'} />
            <Stack screenOptions={screenOptions} />
        </>
    )
}

export const RootLayout = () => {
    const [fontsLoaded, fontError] = useFonts(fontAssets)

    useEffect(() => {
        if (fontsLoaded || fontError) {
            SplashScreen.hideAsync()
        }
    }, [fontsLoaded, fontError])

    if (!fontsLoaded && !fontError) {
        return null
    }

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider>
                    <RootStack />
                </ThemeProvider>
            </QueryClientProvider>
        </GestureHandlerRootView>
    )
}
