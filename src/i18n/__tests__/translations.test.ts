import { en } from '@/i18n/en'
import { es } from '@/i18n/es'

type Strings = { [key: string]: string | Strings }

const flatten = (strings: Strings, prefix = ''): [string, string][] =>
    Object.entries(strings).flatMap(([key, value]) =>
        typeof value === 'string' ? [[`${prefix}${key}`, value]] : flatten(value, `${prefix}${key}.`),
    )

const placeholders = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort()

describe('translations', () => {
    const english = new Map(flatten(en))
    const spanish = new Map(flatten(es))

    it('Spanish has exactly the same keys as English', () => {
        expect([...spanish.keys()].sort()).toEqual([...english.keys()].sort())
    })

    it('Spanish keeps every {{placeholder}} from English', () => {
        const mismatched = [...english].filter(
            ([key, text]) => placeholders(text).join() !== placeholders(spanish.get(key) ?? '').join(),
        )
        expect(mismatched).toEqual([])
    })

    it('has no empty strings', () => {
        expect([...english, ...spanish].filter(([, text]) => text.trim() === '')).toEqual([])
    })
})
