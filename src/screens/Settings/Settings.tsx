import { useQueryClient } from '@tanstack/react-query'
import Constants from 'expo-constants'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { AccessibilityInfo, Alert, Pressable, StyleSheet, View } from 'react-native'

import { Icon } from '@/components/Icon/Icon'
import { Screen } from '@/components/Screen/Screen'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { FLAGS } from '@/constants/flags'
import { REQUEST_STATUS_KEY } from '@/hooks/useRequestStatus'
import { useStaffSession } from '@/hooks/useStaffSession'
import { useThemeMode } from '@/hooks/useThemeMode'
import { AppearancePicker } from '@/screens/Settings/AppearancePicker'
import { FlagRow } from '@/screens/Settings/FlagRow'
import { LanguagePicker } from '@/screens/Settings/LanguagePicker'
import { RequestUpdatesRow } from '@/screens/Settings/RequestUpdatesRow'
import { clearDraft, useDraft } from '@/stores/draftStore'
import { stopUpdates } from '@/stores/pushStore'
import { clearSavedCodes, useSavedCodes } from '@/stores/savedCodesStore'
import { clearStatusCache } from '@/stores/statusCacheStore'

export const Settings = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const queryClient = useQueryClient()
    const savedCodes = useSavedCodes()
    const draft = useDraft()
    const { isStaff } = useStaffSession()
    const sky = useTileColors('sky')
    const peach = useTileColors('peach')
    const mint = useTileColors('mint')
    const rose = useTileColors('rose')

    const draftCount = draft ? 1 : 0

    const clearAll = () => {
        stopUpdates(
            savedCodes.map(({ code }) => code),
            { turnOff: true },
        )
        clearSavedCodes()
        clearDraft()
        clearStatusCache()
        queryClient.removeQueries({ queryKey: [REQUEST_STATUS_KEY] })
        AccessibilityInfo.announceForAccessibility(t('settings.cleared'))
    }

    const confirmClearAll = () => {
        Alert.alert(t('settings.clearTitle'), t('settings.clearMessage'), [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('settings.clearConfirm'), style: 'destructive', onPress: clearAll },
        ])
    }

    return (
        <Screen title={t('settings.title')}>
            <Text variant="label" tone="muted" accessibilityRole="header">
                {t('settings.appearance')}
            </Text>
            <AppearancePicker />

            <Text variant="label" tone="muted" accessibilityRole="header" style={styles.section}>
                {t('settings.language')}
            </Text>
            <LanguagePicker />

            {isStaff ? null : (
                <>
                    <Text variant="label" tone="muted" accessibilityRole="header" style={styles.section}>
                        {t('settings.notifications')}
                    </Text>
                    <RequestUpdatesRow />
                </>
            )}

            {isStaff ? (
                <>
                    <Text variant="label" tone="muted" accessibilityRole="header" style={styles.section}>
                        {t('settings.careTeam')}
                    </Text>
                    <FlagRow flag={FLAGS.homeScriptureCarousel} />
                </>
            ) : null}

            {isStaff ? null : (
                <>
                    <Text variant="label" tone="muted" accessibilityRole="header" style={styles.section}>
                        {t('settings.privacy')}
                    </Text>
                    <View style={styles.row}>
                        <View
                            style={[styles.stat, { backgroundColor: sky.background }]}
                            accessible
                            accessibilityLabel={t('settings.savedCodesCount', { n: savedCodes.length })}
                        >
                            <Text variant="display" color={sky.ink}>
                                {savedCodes.length}
                            </Text>
                            <Text variant="caption" color={sky.ink}>
                                {t('settings.savedCodes')}
                            </Text>
                        </View>
                        <View
                            style={[styles.stat, { backgroundColor: peach.background }]}
                            accessible
                            accessibilityLabel={t('settings.unsentDraftCount', { n: draftCount })}
                        >
                            <Text variant="display" color={peach.ink}>
                                {draftCount}
                            </Text>
                            <Text variant="caption" color={peach.ink}>
                                {t('settings.unsentDraft')}
                            </Text>
                        </View>
                        <View
                            style={[styles.stat, styles.encrypted, { backgroundColor: mint.background }]}
                            accessible
                            accessibilityLabel={t('settings.encryptedLabel')}
                        >
                            <Icon name="lock" color={mint.ink} size={30} />
                            <Text variant="caption" color={mint.ink} numberOfLines={1} adjustsFontSizeToFit>
                                {t('settings.encrypted')}
                            </Text>
                        </View>
                    </View>
                    <Text variant="caption" tone="muted">
                        {t('settings.draftExpiry')}
                    </Text>

                    <Tile tint="rose" onPress={confirmClearAll} accessibilityLabel={t('settings.clearAll')} style={styles.clear}>
                        <Icon name="trash" color={rose.ink} size={20} />
                        <Text variant="bodyStrong" color={rose.ink}>
                            {t('settings.clearAll')}
                        </Text>
                    </Tile>
                    <Text variant="caption" tone="muted">
                        {t('settings.clearHint')}
                    </Text>
                </>
            )}

            <Tile style={styles.list}>
                {isStaff ? null : (
                    <>
                        <Pressable
                            onPress={() => router.push('/staff/SignIn')}
                            accessibilityRole="button"
                            style={styles.listRow}
                        >
                            <Text variant="bodyStrong" style={styles.flex}>
                                {t('settings.staffSignIn')}
                            </Text>
                            <Icon name="forward" color={colors.muted} size={18} />
                        </Pressable>
                        <View style={[styles.divider, { backgroundColor: `${colors.muted}30` }]} />
                    </>
                )}
                <View style={styles.listRow} accessible>
                    <Text variant="bodyStrong" style={styles.flex}>
                        {t('settings.version')}
                    </Text>
                    <Text tone="muted">{Constants.expoConfig?.version ?? '1.0.0'}</Text>
                </View>
            </Tile>
        </Screen>
    )
}

const styles = StyleSheet.create({
    section: { marginTop: 8 },
    row: { flexDirection: 'row', gap: 8 },
    stat: { flex: 1, borderRadius: 20, padding: 12, gap: 2, minHeight: 96, justifyContent: 'space-between' },
    encrypted: { alignItems: 'flex-start' },
    clear: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 },
    list: { paddingVertical: 4, gap: 0 },
    listRow: { flexDirection: 'row', alignItems: 'center', minHeight: 52 },
    divider: { height: StyleSheet.hairlineWidth },
    flex: { flex: 1 },
})