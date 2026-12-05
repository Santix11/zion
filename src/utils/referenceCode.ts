export const normalizeCode = (input: string) => {
    const characters = input.toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (characters.length === 10 && characters.startsWith('ZC')) {
        return `ZC-${characters.slice(2, 6)}-${characters.slice(6)}`
    }
    return input.trim().toUpperCase()
}

export const codeMatches = (code: string, query: string) => {
    const compact = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, '')
    return compact(code).includes(compact(query))
}

export const spellOut = (code: string) => code.split('').join(' ')