import { FC } from 'react'
import { useTranslation } from 'react-i18next'

import { Pill } from '@/components/Pill/Pill'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { Urgency } from '@/interfaces/CareRequest'

interface UrgencyPillProps {
    urgency: Urgency
}

export const UrgencyPill: FC<UrgencyPillProps> = ({ urgency }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme

    return <Pill label={t(`urgencies.${urgency}.label`)} color={colors[urgency]} />
}
