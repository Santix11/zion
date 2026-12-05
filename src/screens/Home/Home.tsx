import { Redirect, router } from 'expo-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, StyleSheet, View } from 'react-native'

import { Icon } from '@/components/Icon/Icon'
import { Screen } from '@/components/Screen/Screen'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { DraftCard } from '@/screens/Home/DraftCard'
import { SavedCodesList } from '@/screens/Home/SavedCodesList'
import { SettingsButton } from '@/screens/Home/SettingsButton'
import { removeExpiredDraft, startDraft, useDraft } from '@/stores/draftStore'
import { useSavedCodes } from '@/stores/savedCodesStore'
import { getStaffProfile } from '@/stores/staffProfileStore'

export const Home = () => {
    const { t } = useTranslation()
    const draft = useDraft()
    const savedCodes = useSavedCodes()
    const teal = useTileColors('teal')
    const peach = useTileColors('peach')
    const sky = useTileColors('sky')
    const butter = useTileColors('butter')

    const [openStaffSide] = useState(() => getStaffProfile() !== null)

    useEffect(() => {
        removeExpiredDraft()
    }, [])

    const requestCare = () => {
        const begin = () => {
            startDraft()
            router.push('/SubmitRequest/Type')
        }
        if (!draft) {
            begin()
            return
        }
        Alert.alert(t('home.replaceDraftTitle'), t('home.replaceDraftMessage'), [
            { text: t('common.cancel'), style: 'cancel' },
            { text: t('home.startNew'), style: 'destructive', onPress: begin },
        ])
    }

    const checkRequest = () => router.push('/Status')

    const isReturning = draft !== null || savedCodes.length > 0

    if (openStaffSide) {
        return <Redirect href="/staff/Open" />
    }

    const footer = (
        <Pressable onPress={() => router.push('/staff/SignIn')} accessibilityRole="button" style={styles.staff}>
            <Text variant="label" tone="muted">
                {t('home.staffSignIn')}
            </Text>
        </Pressable>
    )

    return (
        <Screen
            left={<Text variant="heading">{t('home.appName')}</Text>}
            right={<SettingsButton />}
            footer={footer}
        >
            {isReturning ? (
                <>
                    {draft ? <DraftCard key={draft.updatedAt} draft={draft} /> : null}

                    <View style={styles.row}>
                        <Tile
                            tint="teal"
                            onPress={requestCare}
                            accessibilityLabel={t('home.requestCare')}
                            style={[styles.half, styles.compact]}
                        >
                            <View style={[styles.badge, { backgroundColor: `${teal.ink}22` }]}>
                                <Icon name="prayer" color={teal.ink} />
                            </View>
                            <Text variant="heading" color={teal.ink}>
                                {t('home.requestCare')}
                            </Text>
                        </Tile>
                        <Tile
                            tint="peach"
                            onPress={checkRequest}
                            accessibilityLabel={t('home.checkRequest')}
                            style={[styles.half, styles.compact]}
                        >
                            <View style={[styles.badge, { backgroundColor: `${peach.ink}22` }]}>
                                <Icon name="search" color={peach.ink} />
                            </View>
                            <Text variant="heading" color={peach.ink}>
                                {t('home.checkRequest')}
                            </Text>
                        </Tile>
                    </View>

                    <SavedCodesList codes={savedCodes} />
                </>
            ) : (
                <>
                    <Text variant="title">{t('home.hello')}</Text>

                    <Tile
                        tint="teal"
                        onPress={requestCare}
                        accessibilityLabel={t('home.requestCare')}
                        accessibilityHint={t('home.requestCareHint')}
                        style={styles.hero}
                    >
                        <View style={styles.heroTop}>
                            <View style={[styles.badge, styles.badgeLarge, { backgroundColor: `${teal.ink}22` }]}>
                                <Icon name="prayer" color={teal.ink} size={28} />
                            </View>
                            <Icon name="arrow" color={teal.ink} />
                        </View>
                        <View>
                            <Text variant="title" color={teal.ink}>
                                {t('home.requestCare')}
                            </Text>
                            <Text color={teal.ink}>{t('home.requestCareHint')}</Text>
                        </View>
                    </Tile>

                    <View style={styles.row}>
                        <Tile
                            tint="peach"
                            onPress={checkRequest}
                            accessibilityLabel={t('home.checkRequest')}
                            accessibilityHint={t('home.checkRequestHint')}
                            style={[styles.half, styles.medium]}
                        >
                            <View style={[styles.badge, { backgroundColor: `${peach.ink}22` }]}>
                                <Icon name="search" color={peach.ink} />
                            </View>
                            <View>
                                <Text variant="heading" color={peach.ink}>
                                    {t('home.checkRequest')}
                                </Text>
                                <Text variant="caption" color={peach.ink}>
                                    {t('home.checkRequestHint')}
                                </Text>
                            </View>
                        </Tile>
                        <Tile tint="sky" style={[styles.half, styles.medium]}>
                            <View style={[styles.badge, { backgroundColor: `${sky.ink}22` }]}>
                                <Icon name="lock" color={sky.ink} />
                            </View>
                            <View>
                                <Text variant="heading" color={sky.ink}>
                                    {t('home.private')}
                                </Text>
                                <Text variant="caption" color={sky.ink}>
                                    {t('home.privateHint')}
                                </Text>
                            </View>
                        </Tile>
                    </View>

                    <Tile tint="butter" style={styles.note}>
                        <View style={[styles.badge, { backgroundColor: `${butter.ink}22` }]}>
                            <Icon name="prayer" color={butter.ink} />
                        </View>
                        <Text variant="caption" color={butter.ink} style={styles.flex}>
                            {t('home.anonymous')}
                        </Text>
                    </Tile>
                </>
            )}
        </Screen>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', gap: 10 },
    half: { flex: 1, justifyContent: 'space-between' },
    compact: { minHeight: 104 },
    medium: { minHeight: 150 },
    hero: { minHeight: 200, borderRadius: 30, padding: 20, justifyContent: 'space-between' },
    heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    badge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    badgeLarge: { width: 52, height: 52, borderRadius: 16 },
    note: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    flex: { flex: 1 },
    staff: { alignItems: 'center', paddingVertical: 12 },
})