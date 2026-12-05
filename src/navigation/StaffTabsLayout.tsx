import { Tabs } from 'expo-router/js-tabs'
import { useTranslation } from 'react-i18next'

import { Icon } from '@/components/Icon/Icon'
import { useThemeMode } from '@/hooks/useThemeMode'
import { fonts } from '@/theme/fonts'

export const StaffTabsLayout = () => {
    const { t } = useTranslation()
    const { theme } = useThemeMode()
    const { colors } = theme

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                sceneStyle: { backgroundColor: colors.primaryBackgroundColor },
                tabBarStyle: {
                    backgroundColor: colors.tile,
                    borderTopWidth: 0,
                    paddingTop: 6,
                },
                tabBarActiveTintColor: colors.primaryButtonBackgroundColor,
                tabBarInactiveTintColor: colors.muted,
                tabBarAllowFontScaling: false,
                tabBarLabelStyle: { fontFamily: fonts.bodySemiBold, fontSize: 12 },
            }}
        >
            <Tabs.Screen
                name="Open/index"
                options={{
                    title: t('staff.tabs.open'),
                    tabBarIcon: ({ color }) => <Icon name="inbox" color={color as string} size={24} />,
                }}
            />
            <Tabs.Screen
                name="Archive/index"
                options={{
                    title: t('staff.tabs.archive'),
                    tabBarIcon: ({ color }) => <Icon name="archive" color={color as string} size={24} />,
                }}
            />
            <Tabs.Screen
                name="NotifyLog/index"
                options={{
                    title: t('staff.tabs.notifyLog'),
                    tabBarIcon: ({ color }) => <Icon name="bell" color={color as string} size={24} />,
                }}
            />
        </Tabs>
    )
}
