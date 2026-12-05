import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, useWindowDimensions, View } from 'react-native'

import { ScalePressable } from '@/components/ScalePressable/ScalePressable'
import { Text } from '@/components/Text/Text'
import { useTileColors, type TileTint } from '@/components/Tile/Tile'
import { URGENCY_OPTIONS } from '@/constants/careOptions'
import type { Urgency } from '@/interfaces/CareRequest'

interface UrgencyPickerProps {
    value: Urgency | null
    onChange: (urgency: Urgency) => void
}

interface UrgencyOptionProps {
    urgency: Urgency
    tint: TileTint
    selected: boolean
    stacked: boolean
    onPress: () => void
}

const UrgencyOption: FC<UrgencyOptionProps> = ({ urgency, tint, selected, stacked, onPress }) => {
    const { t } = useTranslation()
    const { background, ink } = useTileColors(tint)
    const label = t(`urgencies.${urgency}.label`)
    const hint = t(`urgencies.${urgency}.hint`)

    return (
        <ScalePressable
            onPress={onPress}
            activeScale={0.97}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${label}, ${hint}`}
            style={[
                styles.option,
                stacked && styles.optionStacked,
                { backgroundColor: background, borderColor: selected ? ink : 'transparent' },
            ]}
        >
            <Text variant="bodyStrong" color={ink}>
                {label}
            </Text>
            <Text variant="caption" color={ink}>
                {hint}
            </Text>
        </ScalePressable>
    )
}

export const UrgencyPicker: FC<UrgencyPickerProps> = ({ value, onChange }) => {
    // Above ~1.3× text size, three tiles across cut off "Routine".
    const stacked = useWindowDimensions().fontScale > 1.3

    return (
        <View style={[styles.row, stacked && styles.column]} accessibilityRole="radiogroup">
            {URGENCY_OPTIONS.map(({ value: urgency, tint }) => (
                <UrgencyOption
                    key={urgency}
                    urgency={urgency}
                    tint={tint}
                    selected={value === urgency}
                    stacked={stacked}
                    onPress={() => onChange(urgency)}
                />
            ))}
        </View>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', gap: 8 },
    column: { flexDirection: 'column' },
    option: {
        flex: 1,
        minHeight: 68,
        borderRadius: 18,
        borderWidth: 2,
        padding: 12,
        justifyContent: 'space-between',
    },
    optionStacked: { flex: 0, minHeight: 0 },
})