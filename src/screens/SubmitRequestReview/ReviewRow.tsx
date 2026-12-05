import { FC, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, View } from 'react-native'

import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'

interface ReviewRowProps {
    label: string
    children: ReactNode
    onEdit: () => void
    stacked?: boolean
    last?: boolean
}

export const ReviewRow: FC<ReviewRowProps> = ({ label, children, onEdit, stacked = false, last = false }) => {
    const { colors } = useThemeMode().theme
    const { t } = useTranslation()

    const edit = (
        <Pressable
            onPress={onEdit}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={t('review.editField', { field: label })}
        >
            <Text variant="label" tone="accent">
                {t('review.edit')}
            </Text>
        </Pressable>
    )

    return (
        <View
            style={[
                styles.row,
                stacked && styles.stacked,
                !last && { borderBottomWidth: StyleSheet.hairlineWidth * 2, borderBottomColor: `${colors.text}17` },
            ]}
        >
            {stacked ? (
                <>
                    <View style={styles.line}>
                        <Text variant="label" tone="muted">
                            {label}
                        </Text>
                        {edit}
                    </View>
                    {children}
                </>
            ) : (
                <>
                    <Text variant="label" tone="muted">
                        {label}
                    </Text>
                    <View style={styles.value}>
                        {children}
                        {edit}
                    </View>
                </>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        paddingVertical: 12,
    },
    stacked: { flexDirection: 'column', alignItems: 'stretch', gap: 6 },
    line: { flexDirection: 'row', justifyContent: 'space-between' },
    value: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1 },
})