import { Pressable, StyleSheet, View } from 'react-native'

import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'

export interface ChipOption<T extends string> {
    value: T
    label: string
    disabled?: boolean
}

interface ChipGroupProps<T extends string> {
    label: string
    options: ChipOption<T>[]
    value: T | null
    onChange: (value: T) => void
    disabled?: boolean
}

export const ChipGroup = <T extends string>({ label, options, value, onChange, disabled = false }: ChipGroupProps<T>) => {
    const { colors } = useThemeMode().theme

    return (
        <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
            {options.map((option) => {
                const selected = option.value === value
                const optionDisabled = disabled || !!option.disabled

                return (
                    <Pressable
                        key={option.value}
                        onPress={() => onChange(option.value)}
                        disabled={optionDisabled}
                        hitSlop={4} // 36pt chip + 4pt each side = the 44pt minimum touch target
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected, disabled: optionDisabled }}
                        style={[
                            styles.chip,
                            { backgroundColor: selected ? colors.primaryButtonBackgroundColor : colors.tile },
                            optionDisabled && !selected && styles.disabled,
                        ]}
                    >
                        <Text variant="label" color={selected ? colors.primary : colors.text}>
                            {option.label}
                        </Text>
                    </Pressable>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { borderRadius: 999, paddingHorizontal: 14, minHeight: 36, justifyContent: 'center' },
    disabled: { opacity: 0.5 },
})
