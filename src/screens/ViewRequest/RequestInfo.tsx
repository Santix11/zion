import { FC, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking, Pressable, StyleSheet, View } from 'react-native'

import { Text } from '@/components/Text/Text'
import { Tile } from '@/components/Tile/Tile'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { StaffRequestDetail } from '@/interfaces/CareRequest'

interface RowProps {
    label: string
    children: ReactNode
    last?: boolean
}

const Row: FC<RowProps> = ({ label, children, last = false }) => {
    const { colors } = useThemeMode().theme

    return (
        <View style={[styles.row, !last && { borderBottomColor: `${colors.muted}30`, borderBottomWidth: StyleSheet.hairlineWidth }]}>
            <Text variant="caption" tone="muted">
                {label}
            </Text>
            {children}
        </View>
    )
}

const contactUrl = (request: StaffRequestDetail) => {
    if (!request.contactDetail) {
        return null
    }
    const digits = request.contactDetail.replace(/[^0-9+]/g, '')
    switch (request.contactMethod) {
        case 'phone':
            return `tel:${digits}`
        case 'text':
            return `sms:${digits}`
        case 'email':
            return `mailto:${request.contactDetail}`
        default:
            return null
    }
}

interface RequestInfoProps {
    request: StaffRequestDetail
}

export const RequestInfo: FC<RequestInfoProps> = ({ request }) => {
    const { t } = useTranslation()
    const url = contactUrl(request)
    const method = t(`contactMethods.${request.contactMethod}.label`)

    return (
        <Tile style={styles.tile}>
            <Row label={t('staff.detail.type')}>
                <Text variant="bodyStrong">{t(`careTypes.${request.careType}`)}</Text>
            </Row>
            <Row label={t('staff.detail.from')}>
                <Text variant="bodyStrong">{request.name ?? t('staff.list.anonymous')}</Text>
            </Row>
            <Row label={t('staff.detail.contact')}>
                {url ? (
                    <Pressable
                        onPress={() => Linking.openURL(url)}
                        accessibilityRole="link"
                        accessibilityHint={t('staff.detail.contactHint')}
                    >
                        <Text variant="bodyStrong" tone="accent">
                            {`${method}, ${request.contactDetail}`}
                        </Text>
                    </Pressable>
                ) : (
                    <Text variant="bodyStrong">{method}</Text>
                )}
            </Row>
            <Row label={t('staff.detail.details')} last>
                <Text selectable>{request.description}</Text>
            </Row>
        </Tile>
    )
}

const styles = StyleSheet.create({
    tile: { paddingVertical: 4, gap: 0 },
    row: { paddingVertical: 10, gap: 2 },
})
