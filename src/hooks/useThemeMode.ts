import React, {
    createContext,
    useCallback,
    useContext,
    useMemo,
    type ReactNode,
} from 'react'
import {
    useColorScheme,
    type StatusBarStyle,
} from 'react-native'
import { useMMKVString } from 'react-native-mmkv'
import {
    makeMutable,
    useAnimatedStyle
} from 'react-native-reanimated'

import { ColorScheme } from '@/interfaces/ColorScheme'
import {
    DarkTheme,
    LightTheme,
    type Theme,
} from '@/theme/theme'

const THEME_PREFERENCE_KEY = 'themePreference'
const fadeOpacity = makeMutable(1)

interface ThemeContextValue {
    theme: Theme
    statusBarBackgroundColor: string
    themePreference: ColorScheme
    statusBarStyle: StatusBarStyle
    setThemePreference: (value: ColorScheme) => void
    triggerFade: (nextValue: ColorScheme) => void
}

interface ThemeProviderProps {
    children: ReactNode
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export const ThemeProvider = ({
    children,
}: ThemeProviderProps) => {
    const [preference, setPreference] = useMMKVString(THEME_PREFERENCE_KEY)
    const systemScheme = useColorScheme()
    const activePreference = (preference as ColorScheme) ?? ColorScheme.System
    const resolvedScheme =
        activePreference === ColorScheme.System ? systemScheme : activePreference
    const isLight = resolvedScheme === 'light'
    const theme = isLight ? LightTheme : DarkTheme
    const statusBarStyle: StatusBarStyle = isLight
        ? 'dark-content'
        : 'light-content'

    const setThemePreference = useCallback((value: ColorScheme) => {
        setPreference(value)
    }, [setPreference])

    const triggerFade = useCallback((nextValue: ColorScheme) => {
        setThemePreference(nextValue)
    }, [setThemePreference])

    const value = useMemo<ThemeContextValue>(() => ({
        theme,
        statusBarBackgroundColor: theme.colors.primaryBackgroundColor,
        themePreference: activePreference,
        statusBarStyle,
        setThemePreference,
        triggerFade,
    }), [
        activePreference,
        setThemePreference,
        statusBarStyle,
        theme,
        triggerFade,
    ])

    return React.createElement(
        ThemeContext.Provider,
        { value },
        children,
    )
}

export const useThemeMode = () => {
    const context = useContext(ThemeContext)

    if (!context) {
        throw new Error(
            'useThemeMode must be used inside ThemeProvider',
        )
    }

    return context
}

export const useThemeFadeStyle = () => {
    return useAnimatedStyle(() => ({
        opacity: fadeOpacity.value,
    }))
}
