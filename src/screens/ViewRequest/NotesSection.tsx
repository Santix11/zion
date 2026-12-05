import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, TextInput, View } from 'react-native'

import type { NoteKind } from '@/api/staff/requests'
import { Button } from '@/components/Button/Button'
import { Icon } from '@/components/Icon/Icon'
import { MAX_FONT_SCALE, Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useAddNote } from '@/hooks/useStaffRequests'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { StaffNote } from '@/interfaces/CareRequest'
import { fonts } from '@/theme/fonts'
import { formatDateTime } from '@/utils/formatDate'

interface NotesSectionProps {
    requestId: string
    kind: NoteKind
    notes: StaffNote[]
    disabled: boolean
}

export const NotesSection: FC<NotesSectionProps> = ({ requestId, kind, notes, disabled }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const isMember = kind === 'member'
    const { ink } = useTileColors(isMember ? 'sky' : 'butter')
    const [text, setText] = useState('')
    const add = useAddNote(requestId, kind)

    const title = isMember ? t('staff.detail.memberNotes') : t('staff.detail.internalNotes')
    const canAdd = !disabled && text.trim() !== '' && !add.isPending

    const submit = async () => {
        if (!canAdd) {
            return
        }
        try {
            await add.mutateAsync(text)
            setText('')
        } catch {
        }
    }

    return (
        <Tile tint={isMember ? 'sky' : 'butter'} style={[styles.tile, !isMember && { borderColor: ink, ...styles.dashed }]}>
            <View style={styles.heading}>
                <Icon name={isMember ? 'notes' : 'lock'} color={ink} size={18} />
                <Text variant="label" color={ink} accessibilityRole="header">
                    {title}
                </Text>
            </View>

            {notes.length === 0 ? (
                <Text variant="caption" color={ink}>
                    {t('staff.detail.noNotes')}
                </Text>
            ) : (
                notes.map((note) => (
                    <View key={note.id} style={[styles.bubble, { backgroundColor: colors.tile }]}>
                        <Text>{note.body}</Text>
                        <Text variant="caption" tone="muted">
                            {[note.authorName, formatDateTime(note.createdAt)].filter(Boolean).join(' · ')}
                        </Text>
                    </View>
                ))
            )}

            <TextInput
                maxFontSizeMultiplier={MAX_FONT_SCALE}
                value={text}
                onChangeText={setText}
                placeholder={isMember ? t('staff.detail.memberPlaceholder') : t('staff.detail.internalPlaceholder')}
                placeholderTextColor={colors.muted}
                selectionColor={colors.primaryButtonBackgroundColor}
                accessibilityLabel={title}
                accessibilityHint={isMember ? t('staff.detail.memberSendHint') : t('staff.detail.internalSendHint')}
                editable={!disabled}
                multiline
                maxLength={1000}
                style={[styles.input, { backgroundColor: colors.tile, color: colors.text }]}
            />
            {add.isError ? (
                <Text variant="caption" color={colors.urgent} accessibilityLiveRegion="polite">
                    {t('staff.detail.saveError')}
                </Text>
            ) : null}
            {text.trim() ? (
                <Button
                    text={t('staff.detail.addNote')}
                    onPress={submit}
                    disabled={!canAdd}
                    buttonLoader={add.isPending}
                    accessibilityHint={isMember ? t('staff.detail.memberSendHint') : t('staff.detail.internalSendHint')}
                />
            ) : null}
        </Tile>
    )
}

const styles = StyleSheet.create({
    tile: { gap: 10 },
    dashed: { borderWidth: 2, borderStyle: 'dashed' },
    heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    bubble: { borderRadius: 16, padding: 12, gap: 4 },
    input: {
        fontFamily: fonts.body,
        fontSize: 16,
        borderRadius: 14,
        paddingHorizontal: 12,
        paddingVertical: 10,
        minHeight: 48,
        textAlignVertical: 'top',
    },
})
