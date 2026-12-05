import { Stack } from 'expo-router'
import { View } from 'react-native'

import { useScreenOptions } from '@/hooks/useScreenOptions'
import { useStaffSession } from '@/hooks/useStaffSession'
import { useThemeMode } from '@/hooks/useThemeMode'

// This only hides screens. The real protection is RLS (is_staff()) on every staff query.
export const StaffLayout = () => {
    const screenOptions = useScreenOptions()
    const { theme } = useThemeMode()
    const { isLoading, isStaff } = useStaffSession()

    if (isLoading) {
        return <View style={{ flex: 1, backgroundColor: theme.colors.primaryBackgroundColor }} />
    }

    return (
        <Stack screenOptions={screenOptions}>
            <Stack.Protected guard={isStaff}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="ViewRequest/[id]/index" />
            </Stack.Protected>
            <Stack.Protected guard={!isStaff}>
                <Stack.Screen name="SignIn/index" />
            </Stack.Protected>
        </Stack>
    )
}
