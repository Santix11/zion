import { supabase } from '@/api/supabase'

export const registerPush = async (code: string, token: string) => {
    const { error } = await supabase.rpc('register_push', { p_code: code, p_token: token })
    if (error) {
        throw error
    }
}

export const unregisterPush = async (code: string, token: string) => {
    const { error } = await supabase.rpc('unregister_push', { p_code: code, p_token: token })
    if (error) {
        throw error
    }
}
