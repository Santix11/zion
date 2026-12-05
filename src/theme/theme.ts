const light = {
    primaryBackgroundColor: '#F1F5F8',
    tile: '#FFFFFF',
    text: '#1D2A31',
    muted: '#52616A',

    primaryButtonBackgroundColor: '#00546E',
    primary: '#FFFFFF',

    sky: '#D6EBF8',
    skyInk: '#0B5C86',
    peach: '#FDE3CD',
    peachInk: '#8F4307',
    butter: '#FAEEC2',
    butterInk: '#6E5300',
    mint: '#D5EEE2',
    mintInk: '#1F6B4A',
    rose: '#F8DCDC',
    roseInk: '#8E0E0E',

    urgent: '#A90707',
    soon: '#9C4A08',
    routine: '#0F6E9E',

    received: '#52616A',
    inReview: '#9C4A08',
    assigned: '#00546E',
    completed: '#2E7D5B',
}

export type ThemeColors = typeof light

const dark: ThemeColors = {
    primaryBackgroundColor: '#0B1217',
    tile: '#152027',
    text: '#EEF2F4',
    muted: '#A1AFB6',

    primaryButtonBackgroundColor: '#127090',
    primary: '#FFFFFF',

    sky: '#123041',
    skyInk: '#8CD0F5',
    peach: '#37241A',
    peachInk: '#F7B37A',
    butter: '#322B14',
    butterInk: '#EBCB66',
    mint: '#122F27',
    mintInk: '#7FD8AE',
    rose: '#3A1A1D',
    roseInk: '#FF9C94',

    urgent: '#FF8A80',
    soon: '#F7A35C',
    routine: '#71C6F0',

    received: '#A1AFB6',
    inReview: '#F7A35C',
    assigned: '#6CCBE6',
    completed: '#6FD3A6',
}

export interface Theme {
    dark: boolean
    colors: ThemeColors
}

export const LightTheme: Theme = { dark: false, colors: light }
export const DarkTheme: Theme = { dark: true, colors: dark }
