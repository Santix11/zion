import { isAuthRetryableFetchError } from '@supabase/supabase-js'

import { supabase } from '@/api/supabase'
import { clearStaffProfile, saveStaffProfile, type StaffProfile } from '@/stores/staffProfileStore'

export type SignInErrorReason = 'invalid_credentials' | 'not_staff' | 'network' | 'unknown'

export class SignInError extends Error {
    reason: SignInErrorReason

    constructor(reason: SignInErrorReason) {
        super(reason)
        this.reason = reason
    }
}

export const signInStaff = async (email: string, password: string): Promise<StaffProfile> => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })

    if (error) {
        if (isAuthRetryableFetchError(error)) {
            throw new SignInError('network')
        }
        // One message for a wrong email or a wrong password: no hints about which.
        throw new SignInError(error.status === 400 ? 'invalid_credentials' : 'unknown')
    }

    const { data: row, error: profileError } = await supabase
        .from('staff_profiles')
        .select('user_id, display_name')
        .eq('user_id', data.user.id)
        .maybeSingle()

    if (profileError || !row) {
        await supabase.auth.signOut({ scope: 'local' })
        throw new SignInError(profileError ? 'unknown' : 'not_staff')
    }

    const profile: StaffProfile = { userId: row.user_id, displayName: row.display_name }
    saveStaffProfile(profile)
    return profile
}

export const signOutStaff = async () => {
    clearStaffProfile()
    await supabase.auth.signOut({ scope: 'local' })
}
