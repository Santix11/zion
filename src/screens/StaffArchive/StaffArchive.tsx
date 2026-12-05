import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, RefreshControl } from 'react-native'

import { RequestListItem } from '@/components/RequestListItem/RequestListItem'
import { Screen } from '@/components/Screen/Screen'
import { SearchField } from '@/components/SearchField/SearchField'
import { StaffAccountButton } from '@/components/StaffAccountButton/StaffAccountButton'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useArchivedRequests } from '@/hooks/useStaffRequests'
import { useThemeMode } from '@/hooks/useThemeMode'
import { codeMatches } from '@/utils/referenceCode'

export const StaffArchive = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const rose = useTileColors('rose')
    const isOnline = useIsOnline()

    const [search, setSearch] = useState('')
    const [pulling, setPulling] = useState(false)
    const { data: requests, error, refetch } = useArchivedRequests()

    const refresh = async () => {
        if (!isOnline) {
            return
        }
        setPulling(true)
        await refetch()
        setPulling(false)
    }

    const visible = (requests ?? []).filter((request) => !search || codeMatches(request.code, search))

    const renderList = () => {
        if (!requests) {
            return error ? (
                <Tile tint="rose">
                    <Text color={rose.ink}>{t('staff.list.error')}</Text>
                </Tile>
            ) : (
                <ActivityIndicator color={colors.muted} />
            )
        }
        if (requests.length === 0) {
            return <Text tone="muted">{t('staff.archive.empty')}</Text>
        }
        if (visible.length === 0) {
            return <Text tone="muted">{t('staff.list.noMatches')}</Text>
        }
        return visible.map((request) => <RequestListItem key={request.id} request={request} archived />)
    }

    return (
        <Screen
            showBack={false}
            left={<Text variant="title">{t('staff.archive.title')}</Text>}
            right={<StaffAccountButton />}
            refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.muted} />}
        >
            <SearchField value={search} onChangeText={setSearch} placeholder={t('staff.archive.search')} />
            <Text variant="caption" tone="muted">
                {t('staff.archive.hint')}
            </Text>
            {renderList()}
        </Screen>
    )
}
