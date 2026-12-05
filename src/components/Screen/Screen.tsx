import { router, useFocusEffect, useNavigation } from 'expo-router'
import { FC, useCallback, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { BackHandler, KeyboardAvoidingView, ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Icon } from '@/components/Icon/Icon'
import { OfflineBanner } from '@/components/OfflineBanner/OfflineBanner'
import { ScalePressable } from '@/components/ScalePressable/ScalePressable'
import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'

interface ScreenProps {
    children: ReactNode
    title?: string
    showBack?: boolean
    left?: ReactNode
    onBack?: () => void
    onClose?: () => void
    right?: ReactNode
    footer?: ReactNode
    refreshControl?: ScrollViewProps['refreshControl']
}

export const Screen: FC<ScreenProps> = ({ children, title, showBack = true, left, onBack, onClose, right, footer, refreshControl }) => {
    const { colors } = useThemeMode().theme
    const { t } = useTranslation()
    const navigation = useNavigation()
    const goBack =
        onBack ?? (() => (navigation.canGoBack() ? router.back() : router.dismissTo('/')))

    const topLeft = onClose ? (
        <ScalePressable
            onPress={onClose}
            accessibilityLabel={t('common.saveAndClose')}
            style={[styles.iconButton, { backgroundColor: colors.tile }]}
        >
            <Icon name="close" color={colors.text} />
        </ScalePressable>
    ) : showBack || onBack ? (
        <ScalePressable
            onPress={goBack}
            accessibilityLabel={t('common.back')}
            style={[styles.iconButton, { backgroundColor: colors.tile }]}
        >
            <Icon name="back" color={colors.text} />
        </ScalePressable>
    ) : (
        <View style={styles.iconButton} />
    )

    useFocusEffect(
        useCallback(() => {
            if (!onBack) {
                return
            }
            const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
                onBack()
                return true
            })
            return () => subscription.remove()
        }, [onBack]),
    )

    return (
        <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
            <KeyboardAvoidingView style={styles.flex} behavior="padding">
                <View style={styles.topBar}>
                    <View style={styles.left}>{left ?? topLeft}</View>
                    {right}
                </View>
                <OfflineBanner />
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" refreshControl={refreshControl}>
                    {title ? <Text variant="title">{title}</Text> : null}
                    {children}
                </ScrollView>

                {footer ? <View style={styles.footer}>{footer}</View> : null}
            </KeyboardAvoidingView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    left: { flex: 1, flexShrink: 1, alignItems: 'flex-start', marginRight: 12 },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingTop: 4,
        minHeight: 52,
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        paddingHorizontal: 18,
        paddingTop: 8,
        paddingBottom: 24,
        gap: 12,
    },
    footer: {
        paddingHorizontal: 18,
        paddingTop: 8,
        paddingBottom: 8,
    },
})