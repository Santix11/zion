import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { Text } from '@/components/Text/Text'
import { useThemeMode } from '@/hooks/useThemeMode'

interface StepProgressProps {
    step: 1 | 2 | 3
}

export const StepProgress: FC<StepProgressProps> = ({ step }) => {
    const { colors } = useThemeMode().theme
    const { t } = useTranslation()

    return (
        <View style={styles.row} accessible accessibilityLabel={t('submitRequest.stepOf', { step })}>
            {[1, 2, 3].map((dot) => (
                <View
                    key={dot}
                    style={[
                        styles.dot,
                        dot <= step
                            ? { width: 22, backgroundColor: colors.primaryButtonBackgroundColor }
                            : { backgroundColor: colors.muted, opacity: 0.3 },
                    ]}
                />
            ))}
            <Text variant="label" tone="muted" style={styles.text}>
                {t('submitRequest.stepOf', { step })}
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    text: { marginLeft: 4 },
})