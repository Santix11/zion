import { useEffect } from 'react'
import { AppState } from 'react-native'

import { fetchFlags, type FlagRow } from '@/api/flags'
import { supabase } from '@/api/supabase'
import { saveFlag, saveFlags } from '@/stores/flagsStore'

const loadFlags = () => {
    fetchFlags()
        .then(saveFlags)
        .catch(() => {})
}

export const useFlagSync = () => {
    useEffect(() => {
        // Realtime only sends changes made while connected, so reload on every (re)connect.
        const channel = supabase
            .channel('app_flags')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'app_flags' }, (payload) => {
                const row = payload.new as Partial<FlagRow>
                if (typeof row.key === 'string' && typeof row.enabled === 'boolean') {
                    saveFlag(row.key, row.enabled)
                }
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    loadFlags()
                }
            })

        const appState = AppState.addEventListener('change', (state) => {
            if (state === 'active') {
                loadFlags()
            }
        })

        loadFlags()

        return () => {
            appState.remove()
            supabase.removeChannel(channel)
        }
    }, [])
}
