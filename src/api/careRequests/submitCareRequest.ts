import { supabase } from '@/api/supabase'
import type { RequestDraft } from '@/interfaces/CareRequest'

export type SubmitErrorReason =
    | 'invalid_description'
    | 'invalid_name'
    | 'contact_detail_required'
    | 'invalid_email'
    | 'invalid_phone'
    | 'incomplete'
    | 'network'
    | 'unknown'

const SERVER_REASONS: SubmitErrorReason[] = [
    'invalid_description',
    'invalid_name',
    'contact_detail_required',
    'invalid_email',
    'invalid_phone',
]

export class SubmitError extends Error {
    reason: SubmitErrorReason

    constructor(reason: SubmitErrorReason) {
        super(reason)
        this.reason = reason
    }
}

export const submitCareRequest = async (draft: RequestDraft): Promise<string> => {
    if (!draft.careType || !draft.urgency || !draft.contactMethod) {
        throw new SubmitError('incomplete')
    }

    const { data, error } = await supabase.rpc('submit_care_request', {
        p_submission_id: draft.submissionId,
        p_care_type: draft.careType,
        p_urgency: draft.urgency,
        p_description: draft.description,
        p_contact_method: draft.contactMethod,
        p_contact_detail: draft.contactMethod === 'none' ? null : draft.contactDetail,
        p_name: draft.name.trim() || null,
    })

    if (error) {
        if (!error.code) {
            throw new SubmitError('network')
        }
        const reason = SERVER_REASONS.find((known) => error.message.includes(known))
        throw new SubmitError(reason ?? 'unknown')
    }

    if (typeof data !== 'string') {
        throw new SubmitError('unknown')
    }

    return data
}