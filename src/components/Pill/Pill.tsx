import { FC } from 'react'
import { StyleSheet, View } from 'react-native'

import { Text } from '@/components/Text/Text'

interface PillProps {
    label: string
    color: string
}

export const Pill: FC<PillProps> = ({ label, color }) => {
    return (
        <View style={[styles.pill, { backgroundColor: `${color}24` }]}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text variant="label" color={color} style={styles.text}>
                {label}
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 5,
        borderRadius: 999,
        paddingHorizontal: 9,
        paddingVertical: 3,
    },
    dot: { width: 7, height: 7, borderRadius: 4 },
    text: { fontSize: 12, lineHeight: 16 },
})