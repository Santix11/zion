import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

import { supabase } from '@/api/supabase'
import { clearStaffProfile, useStaffProfile } from '@/stores/staffProfileStore'

export const useStaffSession = () => {
    const profile = useStaffProfile()
    const [session, setSession] = useState<Session | null | undefined>(undefined)

    useEffect(() => {
        const { data } = supabase.auth.onAuthStateChange((_event, next) => {
            setSession(next)
            if (!next) {
                clearStaffProfile()
            }
        })
        return () => data.subscription.unsubscribe()
    }, [])

    return {
        isLoading: session === undefined,
        isStaff: !!session && !!profile && profile.userId === session.user.id,
    }
}
