import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { Icon } from '@/components/Icon/Icon'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { RequestStatusInfo } from '@/interfaces/CareRequest'
import { formatDateTime } from '@/utils/formatDate'

interface MemberNotesProps {
    notes: RequestStatusInfo['notes']
}

export const MemberNotes: FC<MemberNotesProps> = ({ notes }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const sky = useTileColors('sky')

    if (notes.length === 0) {
        return null
    }

    return (
        <Tile tint="sky" style={styles.tile}>
            <View style={styles.heading}>
                <Icon name="notes" color={sky.ink} size={18} />
                <Text variant="label" color={sky.ink} accessibilityRole="header">
                    {t('status.notesTitle')}
                </Text>
            </View>

            {notes.map((note) => (
                <View key={note.createdAt} style={[styles.bubble, { backgroundColor: colors.tile }]}>
                    <Text>{note.body}</Text>
                    <Text variant="caption" tone="muted">
                        {formatDateTime(note.createdAt)}
                    </Text>
                </View>
            ))}
        </Tile>
    )
}

const styles = StyleSheet.create({
    tile: { gap: 10 },
    heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    bubble: { borderRadius: 16, padding: 12, gap: 4 },
})