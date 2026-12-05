import { useSegments } from 'expo-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'

import { Icon } from '@/components/Icon/Icon'
import { Text } from '@/components/Text/Text'
import { useTileColors } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'

const BACK_ONLINE_MS = 3000

export const OfflineBanner = () => {
    const isOnline = useIsOnline()
    const offline = useTileColors('butter')
    const online = useTileColors('mint')
    const { t } = useTranslation()
    const isStaffSide = useSegments()[0] === 'staff'

    const [lastOnline, setLastOnline] = useState(isOnline)
    const [showBackOnline, setShowBackOnline] = useState(false)
    if (isOnline !== lastOnline) {
        setLastOnline(isOnline)
        setShowBackOnline(isOnline)
    }

    useEffect(() => {
        if (!showBackOnline) {
            return
        }
        const timer = setTimeout(() => setShowBackOnline(false), BACK_ONLINE_MS)
        return () => clearTimeout(timer)
    }, [showBackOnline])

    if (isOnline && !showBackOnline) {
        return null
    }

    const { background, ink } = isOnline ? online : offline

    return (
        <Animated.View
            key={isOnline ? 'online' : 'offline'}
            entering={FadeIn}
            exiting={FadeOut}
            style={[styles.banner, { backgroundColor: background }]}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
        >
            <Icon name={isOnline ? 'check' : 'offline'} color={ink} size={18} />
            <Text variant="label" color={ink} style={styles.text}>
                {isOnline ? t('offline.backOnline') : isStaffSide ? t('offline.staffBanner') : t('offline.banner')}
            </Text>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginHorizontal: 18,
        marginBottom: 4,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 16,
    },
    text: { flex: 1 },
})
