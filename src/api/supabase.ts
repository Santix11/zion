import { createClient } from '@supabase/supabase-js'
import { AppState, Platform } from 'react-native'

import { supabaseAuthStorage } from '@/services/storage'

// Publishable key only: RLS protects the data. Never put the service_role key here.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error(
        'Missing Supabase settings. Copy .env.example to .env.local, fill in both values, then restart Expo.',
    )
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
    auth: {
        storage: supabaseAuthStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
})

if (Platform.OS !== 'web') {
    AppState.addEventListener('change', (state) => {
        if (state === 'active') {
            supabase.auth.startAutoRefresh()
        } else {
            supabase.auth.stopAutoRefresh()
        }
    })
}