import { Host } from '@expo/ui'
import { FC, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'

import { useThemeMode } from '@/hooks/useThemeMode'

interface PickerHostProps {
    children: ReactNode
}

export const PickerHost: FC<PickerHostProps> = ({ children }) => {
    const { theme } = useThemeMode()

    return (
        <Host
            matchContents={{ vertical: true }}
            colorScheme={theme.dark ? 'dark' : 'light'}
            seedColor={theme.colors.primaryButtonBackgroundColor}
            style={styles.host}
        >
            {children}
        </Host>
    )
}

const styles = StyleSheet.create({
    host: { width: '100%' },
})
