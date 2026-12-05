import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, RefreshControl, StyleSheet, View } from 'react-native'

import type { OpenSort } from '@/api/staff/requests'
import { ChipGroup } from '@/components/ChipGroup/ChipGroup'
import { RequestListItem } from '@/components/RequestListItem/RequestListItem'
import { Screen } from '@/components/Screen/Screen'
import { SearchField } from '@/components/SearchField/SearchField'
import { StaffAccountButton } from '@/components/StaffAccountButton/StaffAccountButton'
import { Text } from '@/components/Text/Text'
import { Tile, useTileColors } from '@/components/Tile/Tile'
import { useIsOnline } from '@/hooks/useIsOnline'
import { useOpenRequests } from '@/hooks/useStaffRequests'
import { useThemeMode } from '@/hooks/useThemeMode'
import type { Urgency } from '@/interfaces/CareRequest'
import { SettingsButton } from '@/screens/Home/SettingsButton'
import { UrgencySummary } from '@/screens/StaffOpen/UrgencySummary'
import { codeMatches } from '@/utils/referenceCode'

const SORTS: OpenSort[] = ['urgency', 'newest', 'oldest']

export const StaffOpen = () => {
    const { t } = useTranslation()
    const { colors } = useThemeMode().theme
    const rose = useTileColors('rose')
    const isOnline = useIsOnline()

    const [sort, setSort] = useState<OpenSort>('urgency')
    const [search, setSearch] = useState('')
    const [urgencyFilter, setUrgencyFilter] = useState<Urgency | null>(null)
    const [pulling, setPulling] = useState(false)
    const { data: requests, error, refetch } = useOpenRequests(sort)

    const refresh = async () => {
        if (!isOnline) {
            return
        }
        setPulling(true)
        await refetch()
        setPulling(false)
    }

    const visible = (requests ?? []).filter(
        (request) =>
            (!urgencyFilter || request.urgency === urgencyFilter) && (!search || codeMatches(request.code, search)),
    )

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
            return <Text tone="muted">{t('staff.open.empty')}</Text>
        }
        if (visible.length === 0) {
            return <Text tone="muted">{t('staff.list.noMatches')}</Text>
        }
        return visible.map((request) => <RequestListItem key={request.id} request={request} />)
    }

    return (
        <Screen
            showBack={false}
            left={<Text variant="title">{t('staff.open.title')}</Text>}
            right={
                <View style={styles.actions}>
                    <SettingsButton />
                    <StaffAccountButton />
                </View>
            }
            refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.muted} />}
        >
            <SearchField value={search} onChangeText={setSearch} placeholder={t('staff.open.search')} />
            {requests ? (
                <UrgencySummary requests={requests} filter={urgencyFilter} onFilter={setUrgencyFilter} />
            ) : null}
            <ChipGroup
                label={t('staff.open.sortLabel')}
                options={SORTS.map((value) => ({ value, label: t(`staff.open.sort.${value}`) }))}
                value={sort}
                onChange={setSort}
            />
            {renderList()}
        </Screen>
    )
}

const styles = StyleSheet.create({
    actions: { flexDirection: 'row', gap: 8 },
})
