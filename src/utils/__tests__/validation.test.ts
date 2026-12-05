import { validateContactDetail, validateDescription, validateName } from '@/utils/validation'

describe('validateDescription (same 10 to 500 characters as submit_care_request)', () => {
    it('needs at least 10 characters, not counting surrounding spaces', () => {
        expect(validateDescription('a'.repeat(9))).toBe('descriptionShort')
        expect(validateDescription(`   ${'a'.repeat(9)}   `)).toBe('descriptionShort')
        expect(validateDescription('a'.repeat(10))).toBeNull()
    })

    it('allows up to 500 characters', () => {
        expect(validateDescription('a'.repeat(500))).toBeNull()
        expect(validateDescription('a'.repeat(501))).toBe('descriptionLong')
    })
})

describe('validateName', () => {
    it('allows an empty name, since names are optional', () => {
        expect(validateName('')).toBeNull()
    })

    it('allows up to 60 characters, like the server', () => {
        expect(validateName('a'.repeat(60))).toBeNull()
        expect(validateName('a'.repeat(61))).toBe('nameLong')
    })
})

describe('validateContactDetail', () => {
    it('needs nothing when no method is chosen or the member picks No contact', () => {
        expect(validateContactDetail(null, '')).toBeNull()
        expect(validateContactDetail('none', '')).toBeNull()
    })

    it('requires a detail for phone, text and email', () => {
        expect(validateContactDetail('phone', '   ')).toBe('contactRequired')
        expect(validateContactDetail('text', '')).toBe('contactRequired')
        expect(validateContactDetail('email', '')).toBe('contactRequired')
    })

    it.each(['(555) 123-4567', '+1 555 123 4567', '555.123.4567', '+44 20 7946 0958'])(
        'accepts the phone number %p',
        (phone) => {
            expect(validateContactDetail('phone', phone)).toBeNull()
        },
    )

    it.each(['555-1234', '1234567890123456'])('rejects the phone number %p', (phone) => {
        expect(validateContactDetail('text', phone)).toBe('phoneInvalid')
    })

    it.each(['ana@example.org', ' ana.lopez@mail.co '])('accepts the email %p', (email) => {
        expect(validateContactDetail('email', email)).toBeNull()
    })

    it.each(['ana', 'ana@example', 'ana @example.org', '@example.org'])('rejects the email %p', (email) => {
        expect(validateContactDetail('email', email)).toBe('emailInvalid')
    })
})
