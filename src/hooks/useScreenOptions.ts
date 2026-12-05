import { useThemeMode } from '@/hooks/useThemeMode'

export const useScreenOptions = () => {
    const { theme } = useThemeMode()

    return {
        headerShown: false,
        gestureEnabled: false,
        contentStyle: { backgroundColor: theme.colors.primaryBackgroundColor },
    }
}