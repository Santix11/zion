import * as Clipboard from 'expo-clipboard'
import { router, useLocalSearchParams } from 'expo-router'
import { FC, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native'

import { Button } from '@/components/Button/Button'
import { Icon, type IconName } from '@/components/Icon/Icon'
import { Screen } from '@/components/Screen/Screen'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors, type TileTint } from '@/components/Tile/Tile'
import { UpdatesCard } from '@/screens/Confirmation/UpdatesCard'
import { stopUpdates } from '@/stores/pushStore'
import { removeSavedCode, useSavedCodes } from '@/stores/savedCodesStore'
import { spellOut } from '@/utils/referenceCode'

interface ActionTileProps {
    tint: TileTint
    icon: IconName
    label: string
    onPress: () => void
}

const ActionTile: FC<ActionTileProps> = ({ tint, icon, label, onPress }) => {
    const { ink } = useTileColors(tint)

    return (
        <Tile tint={tint} onPress={onPress} accessibilityLabel={label} style={styles.action}>
            <Icon name={icon} color={ink} />
            <Text variant="label" color={ink}>
                {label}
            </Text>
        </Tile>
    )
}

export const Confirmation = () => {
    const { t } = useTranslation()
    const { code = '' } = useLocalSearchParams<{ code: string }>()
    const savedCodes = useSavedCodes()
    const success = useTileColors('mint')
    const sky = useTileColors('sky')
    const [copied, setCopied] = useState(false)

    const isSaved = savedCodes.some((saved) => saved.code === code)

    useEffect(() => {
        if (!copied) {
            return
        }
        const timer = setTimeout(() => setCopied(false), 2000)
        return () => clearTimeout(timer)
    }, [copied])

    const copy = async () => {
        await Clipboard.setStringAsync(code)
        setCopied(true)
    }

    const share = () => {
        Share.share({ message: t('confirmation.shareMessage', { code }) })
    }

    const confirmRemove = () => {
        Alert.alert(t('home.saved.removeTitle'), t('home.saved.removeMessage'), [
            { text: t('common.cancel'), style: 'cancel' },
            {
                text: t('common.remove'),
                style: 'destructive',
                onPress: () => {
                    removeSavedCode(code)
                    stopUpdates([code])
                },
            },
        ])
    }

    const done = () => router.dismissTo('/')

    return (
        <Screen showBack={false} footer={<Button text={t('confirmation.done')} onPress={done} />}>
            <View style={styles.hero}>
                <View style={[styles.check, { backgroundColor: success.background }]}>
                    <Icon name="check" color={success.ink} size={34} />
                </View>
                <Text variant="display" style={styles.center}>
                    {t('confirmation.title')}
                </Text>
                <Text tone="muted" style={styles.center}>
                    {t('confirmation.thanks')}
                </Text>
            </View>

            <Tile tint="sky" style={styles.codeTile}>
                <Text variant="label" color={sky.ink}>
                    {t('confirmation.codeLabel')}
                </Text>
                <Text
                    variant="code"
                    color={sky.ink}
                    style={styles.code}
                    selectable
                    accessibilityLabel={spellOut(code)}
                >
                    {code}
                </Text>
                <Text variant="caption" color={sky.ink}>
                    {t('confirmation.keep')}
                </Text>
            </Tile>

            <View style={styles.actions}>
                <ActionTile
                    tint="peach"
                    icon={copied ? 'check' : 'copy'}
                    label={copied ? t('confirmation.copied') : t('confirmation.copy')}
                    onPress={copy}
                />
                <ActionTile tint="butter" icon="share" label={t('confirmation.share')} onPress={share} />
            </View>

            {isSaved ? <UpdatesCard code={code} /> : null}

            {isSaved ? (
                <View style={[styles.savedRow, { backgroundColor: success.background }]}>
                    <Icon name="lock" color={success.ink} size={18} />
                    <Text variant="bodyStrong" color={success.ink} style={styles.flex}>
                        {t('confirmation.saved')}
                    </Text>
                    <Pressable onPress={confirmRemove} hitSlop={10} accessibilityRole="button">
                        <Text variant="label" tone="accent">
                            {t('common.remove')}
                        </Text>
                    </Pressable>
                </View>
            ) : (
                <Text variant="caption" tone="muted" accessibilityLiveRegion="polite">
                    {t('confirmation.removed')}
                </Text>
            )}
        </Screen>
    )
}

const styles = StyleSheet.create({
    hero: { alignItems: 'center', gap: 8, paddingVertical: 12 },
    check: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
    center: { textAlign: 'center' },
    codeTile: { gap: 6, padding: 20, borderRadius: 30 },
    code: { fontSize: 28, lineHeight: 36, letterSpacing: 1.5 },
    actions: { flexDirection: 'row', gap: 10 },
    action: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 80, gap: 6 },
    savedRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    flex: { flex: 1 },
})