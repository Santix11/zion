import { Host } from '@expo/ui/jetpack-compose'
import { FC, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'

import { useThemeMode } from '@/hooks/useThemeMode'

interface PickerHostProps {
    children: ReactNode
}

const opaque = (hex: string): `#${string}` => `#${hex.replace('#', '')}FF`

export const PickerHost: FC<PickerHostProps> = ({ children }) => {
    const { theme } = useThemeMode()
    const { colors } = theme

    return (
        <Host
            matchContents={{ vertical: true }}
            colorScheme={theme.dark ? 'dark' : 'light'}
            seedColor={colors.primaryButtonBackgroundColor}
            colorOverrides={{
                surfaceContainerHighest: opaque(colors.tile),
                surfaceContainer: opaque(colors.tile),
                secondaryContainer: opaque(colors.sky),
                onSecondaryContainer: opaque(colors.skyInk),
                onSurface: opaque(colors.text),
            }}
            style={styles.host}
        >
            {children}
        </Host>
    )
}

const styles = StyleSheet.create({
    host: { width: '100%' },
})
