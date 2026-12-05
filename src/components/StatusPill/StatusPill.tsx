import { FC } from 'react'
import { useTranslation } from 'react-i18next'

import { Pill } from '@/components/Pill/Pill'
import { STATUS_COLORS } from '@/constants/careOptions'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { RequestStatus } from '@/interfaces/CareRequest'

interface StatusPillProps {
    status: RequestStatus
}

export const StatusPill: FC<StatusPillProps> = ({ status }) => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme

    return <Pill label={t(`statuses.${status}`)} color={colors[STATUS_COLORS[status]]} />
}