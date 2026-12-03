import {
  Briefcase, Building2, FileText, HandHelping, Home, MapPin, MessageCircle,
  Settings, Shield, ShoppingBag, Siren, Store, Users, Wrench,
} from 'lucide-react'

// Main navigation per role
export const NAV = {
  disabled_user: [
    { to: '/jobs', label: 'الرئيسية', icon: Home },
    { to: '/applications', label: 'طلباتي', icon: FileText },
    { to: '/help', label: 'المساعدة', icon: HandHelping },
    { to: '/directory', label: 'الجمعيات', icon: Building2 },
    { to: '/tools', label: 'الأدوات', icon: Wrench },
    { to: '/places', label: 'الأماكن', icon: MapPin },
    { to: '/communities', label: 'المجتمعات', icon: Users },
    { to: '/shops', label: 'المتاجر', icon: ShoppingBag },
    { to: '/sos', label: 'الطوارئ', icon: Siren },
    { to: '/messages', label: 'الرسائل', icon: MessageCircle },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
  volunteer: [
    { to: '/volunteer', label: 'الرئيسية', icon: Home },
    { to: '/places', label: 'الأماكن', icon: MapPin },
    { to: '/communities', label: 'المجتمعات', icon: Users },
    { to: '/shops', label: 'المتاجر', icon: ShoppingBag },
    { to: '/sos', label: 'الطوارئ', icon: Siren },
    { to: '/messages', label: 'الرسائل', icon: MessageCircle },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
  company: [
    { to: '/company', label: 'الرئيسية', icon: Briefcase },
    { to: '/communities', label: 'المجتمعات', icon: Users },
    { to: '/messages', label: 'الرسائل', icon: MessageCircle },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
  association: [
    { to: '/association', label: 'الرئيسية', icon: Building2 },
    { to: '/communities', label: 'المجتمعات', icon: Users },
    { to: '/messages', label: 'الرسائل', icon: MessageCircle },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
  shop: [
    { to: '/shop', label: 'الرئيسية', icon: Store },
    { to: '/communities', label: 'المجتمعات', icon: Users },
    { to: '/messages', label: 'الرسائل', icon: MessageCircle },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
  admin: [
    { to: '/admin', label: 'الرئيسية', icon: Shield },
    { to: '/places', label: 'الأماكن', icon: MapPin },
    { to: '/communities', label: 'المجتمعات', icon: Users },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
}

// Quick links in the account rail
export const SHORTCUTS = {
  disabled_user: [
    { to: '/applications', label: 'طلبات التوظيف' },
    { to: '/help', label: 'طلبات المساعدة' },
    { to: '/tools', label: 'أدوات التواصل' },
  ],
  volunteer: [
    { to: '/volunteer', label: 'طلبات المساعدة' },
    { to: '/places', label: 'الأماكن المهيأة' },
  ],
  company: [{ to: '/company', label: 'وظائفك والطلبات' }],
  association: [{ to: '/association', label: 'الدليل والاستفسارات' }],
  shop: [{ to: '/shop', label: 'منتجاتك' }],
  admin: [{ to: '/admin', label: 'ما ينتظر قرارك' }],
}
