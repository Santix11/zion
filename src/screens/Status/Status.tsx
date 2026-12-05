import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, Keyboard, RefreshControl, StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button/Button'
import { Screen } from '@/components/Screen/Screen'
import { StatusPill } from '@/components/StatusPill/StatusPill'
import { Text } from '@/components/Text/Text'
import { TextField } from '@/components/TextField/TextField'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useRequestStatus } from '@/hooks/useRequestStatus'
import { useThemeMode } from '@/hooks/useThemeMode'
import { MemberNotes } from '@/screens/Status/MemberNotes'
import { StatusTimeline } from '@/screens/Status/StatusTimeline'
import { formatDate, formatDateTime } from '@/utils/formatDate'
import { normalizeCode } from '@/utils/referenceCode'

export const Status = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const rose = useTileColors('rose')
    const isOnline = useIsOnline()
    const params = useLocalSearchParams<{ code?: string }>()

    const [input, setInput] = useState(params.code ?? '')
    const [code, setCode] = useState(() => normalizeCode(params.code ?? ''))
    const [pulling, setPulling] = useState(false)
    const { data, error, fetchStatus, dataUpdatedAt, refetch } = useRequestStatus(code)

    const check = () => {
        const next = normalizeCode(input)
        if (!next) {
            return
        }
        Keyboard.dismiss()
        if (next === code) {
            refetch()
        } else {
            setCode(next)
        }
    }

    const refresh = async () => {
        if (!isOnline || !code) {
            return
        }
        setPulling(true)
        await refetch()
        setPulling(false)
    }

    const renderResult = () => {
        if (!code) {
            return null
        }
        if (data) {
            return (
                <>
                    <Tile style={styles.card}>
                        <View style={styles.cardTop}>
                            <Text variant="heading" style={styles.flex}>
                                {t(`careTypes.${data.careType}`)}
                            </Text>
                            <StatusPill status={data.status} />
                        </View>
                        <Text variant="caption" tone="muted">
                            {t('status.dates', {
                                submitted: formatDate(data.submittedAt),
                                updated: formatDateTime(data.updatedAt),
                            })}
                        </Text>
                        <StatusTimeline key={`${data.code}-${data.status}`} info={data} />
                    </Tile>

                    <MemberNotes notes={data.notes} />

                    <Text variant="caption" tone="muted" style={styles.center}>
                        {isOnline
                            ? t('status.lastUpdated', { when: formatDateTime(dataUpdatedAt) })
                            : t('status.offlineResult', { when: formatDateTime(dataUpdatedAt) })}
                    </Text>
                </>
            )
        }
        // Same message for any miss: no hints that help guess codes.
        if (data === null) {
            return (
                <Tile tint="rose">
                    <Text color={rose.ink} accessibilityLiveRegion="polite">
                        {t('status.notFound')}
                    </Text>
                </Tile>
            )
        }
        if (fetchStatus === 'paused') {
            return (
                <Text tone="muted" accessibilityLiveRegion="polite">
                    {t('status.offlineNoResult')}
                </Text>
            )
        }
        if (error) {
            return (
                <Tile tint="rose">
                    <Text color={rose.ink} accessibilityLiveRegion="polite">
                        {t('status.error')}
                    </Text>
                </Tile>
            )
        }
        return <ActivityIndicator color={colors.muted} style={styles.loading} />
    }

    return (
        <Screen
            title={t('status.title')}
            refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.muted} />}
        >
            <TextField
                label={t('status.codeLabel')}
                help={t('status.codeHelp')}
                placeholder="ZC-XXXX-XXXX"
                value={input}
                onChangeText={setInput}
                onSubmitEditing={check}
                returnKeyType="search"
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="off"
                spellCheck={false}
                maxLength={20}
            />
            <Button
                text={t('status.check')}
                onPress={check}
                disabled={!input.trim()}
                buttonLoader={fetchStatus === 'fetching' && !pulling}
            />

            {renderResult()}
        </Screen>
    )
}

const styles = StyleSheet.create({
    card: { gap: 4 },
    cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    flex: { flex: 1 },
    center: { textAlign: 'center' },
    loading: { marginTop: 12 },
})