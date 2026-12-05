import { supabase } from '@/api/supabase'
import type {
    CareType,
    ContactMethod,
    RequestStatus,
    StaffMember,
    StaffNote,
    StaffRequestDetail,
    StaffRequestSummary,
    Urgency,
} from '@/interfaces/CareRequest'

export type OpenSort = 'urgency' | 'newest' | 'oldest'

const SUMMARY_COLUMNS =
    'id, reference_code, care_type, urgency, status, name, created_at, completed_at, assigned:staff_profiles(display_name)'

interface SummaryRow {
    id: string
    reference_code: string
    care_type: CareType
    urgency: Urgency
    status: RequestStatus
    name: string | null
    created_at: string
    completed_at: string | null
    assigned: { display_name: string } | null
}

const toSummary = (row: SummaryRow): StaffRequestSummary => ({
    id: row.id,
    code: row.reference_code,
    careType: row.care_type,
    urgency: row.urgency,
    status: row.status,
    name: row.name,
    createdAt: row.created_at,
    completedAt: row.completed_at,
    assignedName: row.assigned?.display_name ?? null,
})

export const fetchOpenRequests = async (sort: OpenSort): Promise<StaffRequestSummary[]> => {
    let query = supabase.from('care_requests').select(SUMMARY_COLUMNS).neq('status', 'completed')

    query =
        sort === 'urgency'
            ? query.order('urgency').order('created_at')
            : query.order('created_at', { ascending: sort === 'oldest' })

    const { data, error } = await query
    if (error) {
        throw error
    }
    return (data as unknown as SummaryRow[]).map(toSummary)
}

export const fetchArchivedRequests = async (): Promise<StaffRequestSummary[]> => {
    const { data, error } = await supabase
        .from('care_requests')
        .select(SUMMARY_COLUMNS)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false })

    if (error) {
        throw error
    }
    return (data as unknown as SummaryRow[]).map(toSummary)
}

const DETAIL_COLUMNS = `${SUMMARY_COLUMNS}, description, contact_method, contact_detail, assigned_to, updated_at,
    member_notes(id, body, created_at, author:staff_profiles(display_name)),
    internal_notes(id, body, created_at, author:staff_profiles(display_name))`

interface NoteRow {
    id: string
    body: string
    created_at: string
    author: { display_name: string } | null
}

interface DetailRow extends SummaryRow {
    description: string
    contact_method: ContactMethod
    contact_detail: string | null
    assigned_to: string | null
    updated_at: string
    member_notes: NoteRow[]
    internal_notes: NoteRow[]
}

const toNotes = (rows: NoteRow[]): StaffNote[] =>
    rows
        .map((row) => ({
            id: row.id,
            body: row.body,
            createdAt: row.created_at,
            authorName: row.author?.display_name ?? null,
        }))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

export const fetchRequestDetail = async (id: string): Promise<StaffRequestDetail | null> => {
    const { data, error } = await supabase.from('care_requests').select(DETAIL_COLUMNS).eq('id', id).maybeSingle()

    if (error) {
        throw error
    }
    if (!data) {
        return null
    }

    const row = data as unknown as DetailRow
    return {
        ...toSummary(row),
        description: row.description,
        contactMethod: row.contact_method,
        contactDetail: row.contact_detail,
        assignedTo: row.assigned_to,
        updatedAt: row.updated_at,
        memberNotes: toNotes(row.member_notes),
        internalNotes: toNotes(row.internal_notes),
    }
}

export const fetchStaffMembers = async (): Promise<StaffMember[]> => {
    const { data, error } = await supabase.from('staff_profiles').select('user_id, display_name').order('display_name')

    if (error) {
        throw error
    }
    return data.map((row) => ({ userId: row.user_id, displayName: row.display_name }))
}

export interface RequestChanges {
    status?: RequestStatus
    assignedTo?: string | null
}

export const updateRequest = async (id: string, changes: RequestChanges) => {
    const update: { status?: RequestStatus; assigned_to?: string | null } = {}
    if (changes.status !== undefined) {
        update.status = changes.status
    }
    if (changes.assignedTo !== undefined) {
        update.assigned_to = changes.assignedTo
    }

    const { error } = await supabase.from('care_requests').update(update).eq('id', id)
    if (error) {
        throw error
    }

    if (changes.status) {
        const { data: log } = await supabase
            .from('notification_log')
            .select('reference_code, channel, message')
            .eq('request_id', id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle()
        if (log) {
            console.log(`[notification stub] ${log.reference_code} via ${log.channel}: ${log.message}`)
        }
    }
}

export type NoteKind = 'member' | 'internal'

// Two tables on purpose: get_request_status only ever reads member_notes.
export const addNote = async (requestId: string, kind: NoteKind, body: string) => {
    const table = kind === 'member' ? 'member_notes' : 'internal_notes'
    const { error } = await supabase.from(table).insert({ request_id: requestId, body: body.trim() })

    if (error) {
        throw error
    }
}
