import { supabase } from '@/api/supabase'

export interface FlagRow {
    key: string
    enabled: boolean
}

export const fetchFlags = async (): Promise<FlagRow[]> => {
    const { data, error } = await supabase.from('app_flags').select('key, enabled')
    if (error) {
        throw error
    }
    return data
}

export const setFlag = async (key: string, enabled: boolean) => {
    const { data, error } = await supabase.from('app_flags').update({ enabled }).eq('key', key).select('key')
    if (error) {
        throw error
    }
    if (data.length === 0) {
        throw new Error('flag_not_updated')
    }
}
