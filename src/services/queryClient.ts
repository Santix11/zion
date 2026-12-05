import NetInfo from '@react-native-community/netinfo'
import { QueryClient, focusManager, onlineManager } from '@tanstack/react-query'
import { AppState, Platform, type AppStateStatus } from 'react-native'

onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
        setOnline(!!state.isConnected)
    }),
)

const onAppStateChange = (status: AppStateStatus) => {
    if (Platform.OS !== 'web') {
        focusManager.setFocused(status === 'active')
    }
    if (status === 'active') {
        NetInfo.refresh()
    }
}
AppState.addEventListener('change', onAppStateChange)

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            staleTime: 30_000,
        },
        mutations: {
            // Never queue writes while offline: sending is always the member's choice.
            networkMode: 'always',
            retry: 0,
        },
    },
})