export const CARE_TYPES = [
    'hospital_visit',
    'meal_delivery',
    'counseling_referral',
    'prayer_support',
    'other',
] as const
export type CareType = (typeof CARE_TYPES)[number]

export const URGENCIES = ['urgent', 'soon', 'routine'] as const
export type Urgency = (typeof URGENCIES)[number]

export const CONTACT_METHODS = ['phone', 'text', 'email', 'none'] as const
export type ContactMethod = (typeof CONTACT_METHODS)[number]

export const REQUEST_STATUSES = ['received', 'in_review', 'assigned', 'completed'] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export type DraftStep = 'type' | 'details' | 'contact' | 'review'

export interface RequestDraft {
    submissionId: string
    step: DraftStep
    careType: CareType | null
    urgency: Urgency | null
    name: string
    description: string
    contactMethod: ContactMethod | null
    contactDetail: string
    updatedAt: number
    sendingStartedAt: number | null
}

export interface SavedCode {
    code: string
    careType: CareType
    savedAt: number
}

export interface StaffRequestSummary {
    id: string
    code: string
    careType: CareType
    urgency: Urgency
    status: RequestStatus
    name: string | null
    createdAt: string
    completedAt: string | null
    assignedName: string | null
}

export interface NotificationLogEntry {
    id: number
    code: string
    oldStatus: RequestStatus | null
    newStatus: RequestStatus
    channel: ContactMethod
    message: string
    createdAt: string
    changedByName: string | null
}

export interface StaffNote {
    id: string
    body: string
    createdAt: string
    authorName: string | null
}

export interface StaffRequestDetail extends StaffRequestSummary {
    description: string
    contactMethod: ContactMethod
    contactDetail: string | null
    assignedTo: string | null
    updatedAt: string
    memberNotes: StaffNote[]
    internalNotes: StaffNote[]
}

export interface StaffMember {
    userId: string
    displayName: string
}

export interface RequestStatusInfo {
    code: string
    careType: CareType
    status: RequestStatus
    submittedAt: string
    updatedAt: string
    completedAt: string | null
    history: { status: RequestStatus; at: string }[]
    notes: { body: string; createdAt: string }[]
}