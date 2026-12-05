import { router } from 'expo-router'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, StyleSheet, View } from 'react-native'

import { Icon } from '@/components/Icon/Icon'
import { Text } from '@/components/Text/Text'
import { Tile } from '@/components/Tile/Tile'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { SavedCode } from '@/interfaces/CareRequest'
import { stopUpdates } from '@/stores/pushStore'
import { removeSavedCode } from '@/stores/savedCodesStore'
import { spellOut } from '@/utils/referenceCode'
interface SavedCodesListProps {
    codes: SavedCode[]
}

export const SavedCodesList: FC<SavedCodesListProps> = ({ codes }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme

    if (codes.length === 0) {
        return null
    }

    const confirmRemove = (code: string) => {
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

    return (
        <View style={styles.section}>
            <View style={styles.heading}>
                <Text variant="label" tone="muted">
                    {t('home.saved.title')}
                </Text>
                <View style={styles.encrypted}>
                    <Icon name="lock" color={colors.muted} size={13} />
                    <Text variant="caption" tone="muted">
                        {t('home.saved.encrypted')}
                    </Text>
                </View>
            </View>

            {codes.map(({ code, careType }) => (
                <Tile
                    key={code}
                    onPress={() => router.push({ pathname: '/Status', params: { code } })}
                    accessibilityLabel={`${spellOut(code)}, ${t(`careTypes.${careType}`)}`}
                    accessibilityHint={t('home.saved.openHint')}
                    style={styles.row}
                >
                    <View style={styles.flex}>
                        <Text variant="code" style={styles.code}>
                            {code}
                        </Text>
                        <Text variant="caption" tone="muted">
                            {t(`careTypes.${careType}`)}
                        </Text>
                    </View>
                    <Pressable
                        onPress={() => confirmRemove(code)}
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel={`${t('common.remove')} ${spellOut(code)}`}
                    >
                        <Text variant="label" color={colors.urgent}>
                            {t('common.remove')}
                        </Text>
                    </Pressable>
                </Tile>
            ))}
        </View>
    )
}

const styles = StyleSheet.create({
    section: { gap: 8, marginTop: 4 },
    heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    encrypted: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
    flex: { flex: 1 },
    code: { fontSize: 17, lineHeight: 22 },
})