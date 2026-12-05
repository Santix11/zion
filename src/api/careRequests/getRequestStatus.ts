import { supabase } from '@/api/supabase'
import type { CareType, RequestStatus, RequestStatusInfo } from '@/interfaces/CareRequest'

interface StatusResponse {
    reference_code: string
    care_type: CareType
    status: RequestStatus
    submitted_at: string
    updated_at: string
    completed_at: string | null
    history: { status: RequestStatus; at: string }[]
    notes: { body: string; created_at: string }[]
}

export const getRequestStatus = async (code: string): Promise<RequestStatusInfo | null> => {
    const { data, error } = await supabase.rpc('get_request_status', { p_code: code })

    if (error) {
        throw error
    }
    if (!data) {
        return null
    }

    const response = data as StatusResponse
    return {
        code: response.reference_code,
        careType: response.care_type,
        status: response.status,
        submittedAt: response.submitted_at,
        updatedAt: response.updated_at,
        completedAt: response.completed_at,
        history: response.history,
        notes: response.notes.map((note) => ({ body: note.body, createdAt: note.created_at })),
    }
}