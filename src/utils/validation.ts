import type { ContactMethod } from '@/interfaces/CareRequest'

// Mirrors the checks in submit_care_request: keep the two in sync.

export type ValidationError =
    | 'descriptionShort'
    | 'descriptionLong'
    | 'nameLong'
    | 'contactRequired'
    | 'phoneInvalid'
    | 'emailInvalid'

export const DESCRIPTION_MIN = 10
export const DESCRIPTION_MAX = 500
export const NAME_MAX = 60

export const validateDescription = (description: string): ValidationError | null => {
    const length = description.trim().length
    if (length < DESCRIPTION_MIN) return 'descriptionShort'
    if (length > DESCRIPTION_MAX) return 'descriptionLong'
    return null
}

export const validateName = (name: string): ValidationError | null =>
    name.trim().length > NAME_MAX ? 'nameLong' : null

export const validateContactDetail = (
    method: ContactMethod | null,
    detail: string,
): ValidationError | null => {
    if (!method || method === 'none') return null

    const value = detail.trim()
    if (!value) return 'contactRequired'

    if (method === 'email') {
        return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value) ? null : 'emailInvalid'
    }

    const digits = value.replace(/\D/g, '')
    return digits.length >= 10 && digits.length <= 15 ? null : 'phoneInvalid'
}