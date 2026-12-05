import { supabase } from '@/api/supabase'
import type { ContactMethod, NotificationLogEntry, RequestStatus } from '@/interfaces/CareRequest'

const LOG_LIMIT = 50

interface LogRow {
    id: number
    reference_code: string
    old_status: RequestStatus | null
    new_status: RequestStatus
    channel: ContactMethod
    message: string
    created_at: string
    changer: { display_name: string } | null
}

export const fetchNotificationLog = async (): Promise<NotificationLogEntry[]> => {
    const { data, error } = await supabase
        .from('notification_log')
        .select(
            'id, reference_code, old_status, new_status, channel, message, created_at, changer:staff_profiles(display_name)',
        )
        .order('created_at', { ascending: false })
        .limit(LOG_LIMIT)

    if (error) {
        throw error
    }
    return (data as unknown as LogRow[]).map((row) => ({
        id: row.id,
        code: row.reference_code,
        oldStatus: row.old_status,
        newStatus: row.new_status,
        channel: row.channel,
        message: row.message,
        createdAt: row.created_at,
        changedByName: row.changer?.display_name ?? null,
    }))
}
