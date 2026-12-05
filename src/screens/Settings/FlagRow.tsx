import type { FC } from 'react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Switch, View } from 'react-native'

import { setFlag } from '@/api/flags'
import { Text } from '@/components/Text/Text'
import { Tile } from '@/components/Tile/Tile'
import type { FlagKey } from '@/constants/flags'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useThemeMode } from '@/hooks/useThemeMode'
import { saveFlag, useFlag } from '@/stores/flagsStore'

interface FlagRowProps {
    flag: FlagKey
}

export const FlagRow: FC<FlagRowProps> = ({ flag }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const isOnline = useIsOnline()
    const enabled = useFlag(flag)
    const [isSaving, setIsSaving] = useState(false)
    const [failed, setFailed] = useState(false)

    const toggle = async (next: boolean) => {
        setIsSaving(true)
        setFailed(false)
        saveFlag(flag, next)
        try {
            await setFlag(flag, next)
        } catch {
            saveFlag(flag, !next)
            setFailed(true)
        } finally {
            setIsSaving(false)
        }
    }

    const caption = () => {
        if (!isOnline) {
            return t('settings.flags.offline')
        }
        if (failed) {
            return t('settings.flags.saveError')
        }
        return t(`settings.flags.${flag}.hint`)
    }

    return (
        <>
            <Tile style={styles.row}>
                <View style={styles.flex}>
                    <Text variant="bodyStrong">{t(`settings.flags.${flag}.label`)}</Text>
                </View>
                <Switch
                    value={enabled}
                    onValueChange={toggle}
                    disabled={!isOnline || isSaving}
                    trackColor={{ true: colors.primaryButtonBackgroundColor }}
                    accessibilityLabel={t(`settings.flags.${flag}.label`)}
                />
            </Tile>
            <Text variant="caption" tone="muted" accessibilityLiveRegion="polite">
                {caption()}
            </Text>
        </>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
    flex: { flex: 1 },
})
