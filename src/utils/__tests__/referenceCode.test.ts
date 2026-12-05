import { codeMatches, normalizeCode, spellOut } from '@/utils/referenceCode'

describe('normalizeCode', () => {
    it.each([
        ['ZC-7K4M-Q2X9', 'ZC-7K4M-Q2X9'],
        ['zc-7k4m-q2x9', 'ZC-7K4M-Q2X9'],
        ['zc 7k4m q2x9', 'ZC-7K4M-Q2X9'],
        ['ZC7K4MQ2X9', 'ZC-7K4M-Q2X9'],
        ['  zc.7k4m.q2x9  ', 'ZC-7K4M-Q2X9'],
    ])('formats %p as %p', (input, expected) => {
        expect(normalizeCode(input)).toBe(expected)
    })

    it('leaves codes that are not 10 characters starting with ZC as typed, trimmed and uppercased', () => {
        expect(normalizeCode(' zc-7k4m ')).toBe('ZC-7K4M')
        expect(normalizeCode('AB-7K4M-Q2X9')).toBe('AB-7K4M-Q2X9')
    })
})

describe('codeMatches', () => {
    it('matches partial searches, ignoring case, spaces and dashes', () => {
        expect(codeMatches('ZC-7K4M-Q2X9', '7k4m')).toBe(true)
        expect(codeMatches('ZC-7K4M-Q2X9', 'm q2')).toBe(true)
        expect(codeMatches('ZC-7K4M-Q2X9', '')).toBe(true)
    })

    it('does not match a different code', () => {
        expect(codeMatches('ZC-7K4M-Q2X9', 'ZC-0000')).toBe(false)
    })
})

describe('spellOut', () => {
    it('separates every character so screen readers read the code one by one', () => {
        expect(spellOut('ZC-7K')).toBe('Z C - 7 K')
    })
})
