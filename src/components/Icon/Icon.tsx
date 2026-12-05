import { SymbolView } from 'expo-symbols'
import { FC } from 'react'

const ICONS = {
    back: { ios: 'chevron.left', android: 'arrow_back' },
    forward: { ios: 'chevron.right', android: 'chevron_right' },
    settings: { ios: 'gearshape', android: 'settings' },
    copy: { ios: 'doc.on.doc', android: 'content_copy' },
    share: { ios: 'square.and.arrow.up', android: 'share' },
    check: { ios: 'checkmark', android: 'check' },
    close: { ios: 'xmark', android: 'close' },
    offline: { ios: 'wifi.slash', android: 'wifi_off' },
    hospital: { ios: 'cross.case', android: 'local_hospital' },
    meal: { ios: 'fork.knife', android: 'restaurant' },
    counseling: { ios: 'bubble.left.and.bubble.right', android: 'forum' },
    prayer: { ios: 'heart', android: 'favorite' },
    other: { ios: 'ellipsis', android: 'more_horiz' },
    phone: { ios: 'phone', android: 'call' },
    text: { ios: 'message', android: 'sms' },
    email: { ios: 'envelope', android: 'mail' },
    noContact: { ios: 'nosign', android: 'block' },
    lock: { ios: 'lock', android: 'lock' },
    search: { ios: 'magnifyingglass', android: 'search' },
    arrow: { ios: 'arrow.right', android: 'arrow_forward' },
    notes: { ios: 'bubble.left', android: 'chat_bubble' },
    trash: { ios: 'trash', android: 'delete' },
    inbox: { ios: 'tray.full', android: 'inbox' },
    archive: { ios: 'archivebox', android: 'archive' },
    clear: { ios: 'xmark.circle.fill', android: 'cancel' },
    bell: { ios: 'bell', android: 'notifications' },
} as const

export type IconName = keyof typeof ICONS

interface IconProps {
    name: IconName
    color: string
    size?: number
}

export const Icon: FC<IconProps> = ({ name, color, size = 22 }) => {
    return (
        <SymbolView
            name={ICONS[name]}
            tintColor={color}
            size={size}
            accessible={false}
            importantForAccessibility="no"
        />
    )
}