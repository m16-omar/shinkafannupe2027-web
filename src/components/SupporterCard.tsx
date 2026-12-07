import { forwardRef } from 'react'
import { PLACEHOLDER_PHOTO } from '../lib/cardImage'
import { formatIssueDate } from '../lib/date'
import type { Supporter, SupporterType } from '../services/api'
import { SITE } from '../config'

export interface CardData {
  membershipId: string
  fullName: string
  lga: string
  zone?: string
  ward?: string
  pollingUnit?: string
  /** Organisation cards: the person who registered the group */
  contactName?: string
  position?: string
  photoUrl?: string | null
  issueDate?: string
  badge?: string
}

export const TYPE_OPTIONS: { value: SupporterType; label: string; hint: string; badge: string }[] = [
  { value: 'individual', label: 'Individual', hint: 'I support Shinkafan Nupe 2027', badge: 'Verified supporter' },
  { value: 'organization', label: 'Support group', hint: 'Association, union, club or forum', badge: 'Support group' },
  { value: 'mobilizer', label: 'Mobiliser', hint: 'I organise supporters in my area', badge: 'Mobiliser' },
]

export const badgeFor = (type: SupporterType) => TYPE_OPTIONS.find((t) => t.value === type)?.badge ?? 'Verified supporter'

export function cardDataFrom(s: Supporter, photoUrl?: string | null): CardData {
  const isGroup = s.supporter_type === 'organization' && s.organization_name
  return {
    membershipId: s.membership_id,
    fullName: isGroup ? s.organization_name : s.full_name,
    contactName: isGroup ? s.full_name : undefined,
    lga: s.lga,
    zone: s.zone_name,
    ward: s.ward,
    pollingUnit: s.polling_unit,
    position: s.position || 'Member',
    photoUrl,
    issueDate: formatIssueDate(s.created_at),
    badge: badgeFor(s.supporter_type),
  }
}

export const CARD_W = 540
export const CARD_H = 340

/**
 * Fixed 540×340 card (credit-card ratio), exported to PNG with html-to-image.
 * Keep it self-contained: same-origin images only, no viewport units.
 */
export const SupporterCard = forwardRef<HTMLDivElement, { data: CardData }>(({ data }, ref) => {
  const issue = data.issueDate || formatIssueDate()
  return (
    <div
      ref={ref}
      className="relative flex shrink-0 flex-col overflow-hidden rounded-[22px] font-sans text-ink select-none"
      style={{
        width: CARD_W,
        height: CARD_H,
        background: 'radial-gradient(120% 90% at 100% 0%, #dcebfb 0%, #f4f8fd 45%, #ffffff 100%)',
        boxShadow: 'inset 0 0 0 1px rgba(11,47,90,0.12)',
      }}
    >
      {/* Watermark logo */}
      <img src="/assets/adp-logo.png" alt="" className="pointer-events-none absolute -right-10 -bottom-12 h-[230px] w-[230px] opacity-[0.05]" />

      {/* Header */}
      <div className="relative flex items-center justify-between px-5 py-3 text-white" style={{ background: 'linear-gradient(100deg, #072240 0%, #0b2f5a 55%, #1a78d6 100%)' }}>
        <div className="flex items-center gap-2.5">
          <img src="/assets/adp-logo.png" alt="" className="h-10 w-10 rounded-full bg-white p-[2px]" />
          <div className="leading-none">
            <div className="font-display text-[19px] font-bold tracking-[-0.02em]">Shinkafan Nupe 2027</div>
            <div className="mt-1 text-[8.5px] font-bold tracking-[0.2em] text-white/70 uppercase">Niger State · Governorship · ADP</div>
          </div>
        </div>
        <div className="text-right leading-tight">
          <div className="text-[8.5px] font-bold tracking-[0.22em] text-white/70 uppercase">Official</div>
          <div className="font-display text-[15px] font-bold">Supporter Card</div>
        </div>
      </div>
      <div className="flex h-[4px]">
        <span className="flex-1 bg-red" />
        <span className="flex-1 bg-white" />
        <span className="flex-1 bg-blue" />
      </div>

      {/* Body */}
      <div className="relative flex min-h-0 flex-1 gap-4 px-5 pt-4 pb-3">
        <div className="flex w-[118px] shrink-0 flex-col items-center">
          <div className="h-[140px] w-[114px] overflow-hidden rounded-[14px] bg-sky" style={{ boxShadow: '0 0 0 3px #fff, 0 0 0 4.5px #1a78d6' }}>
            <img src={data.photoUrl || PLACEHOLDER_PHOTO} alt="" className="h-full w-full object-cover object-top" />
          </div>
          <div className="mt-2.5 rounded-full bg-red px-2.5 py-[3px] text-center text-[8px] font-extrabold tracking-[0.16em] text-white uppercase">
            {data.badge || 'Verified supporter'}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="text-[8px] font-bold tracking-[0.2em] text-muted uppercase">Name</div>
          <div className={`font-display leading-[1.02] font-bold tracking-[-0.02em] text-navy ${nameSize(data.fullName)}`}>
            {data.fullName || 'Your Name Here'}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
            <Field label="LGA" value={data.lga || '—'} strong />
            <Field label="Zone" value={data.zone || 'Niger State'} />
            <Field label="Ward" value={data.ward || '—'} />
            {data.contactName ? <Field label="Contact person" value={data.contactName} /> : <Field label="Position" value={data.position || 'Member'} />}
          </div>

          <div className="mt-auto flex items-end justify-between gap-2">
            <div>
              <div className="text-[8px] font-bold tracking-[0.2em] text-muted uppercase">Membership No.</div>
              <div className="mt-1 inline-block rounded-md bg-navy px-2 py-[3px] font-mono text-[13px] font-bold tracking-[0.1em] text-white">
                {data.membershipId || 'SN27-NG-000000'}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[8px] font-bold tracking-[0.2em] text-muted uppercase">Issued</div>
              <div className="text-[11px] font-bold whitespace-nowrap text-navy">{issue}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer strip */}
      <div className="flex items-center justify-between bg-navy px-5 py-[7px] text-white">
        <span className="text-[10.5px] font-semibold italic">{SITE.slogan}</span>
        <span className="text-[9px] font-bold tracking-[0.06em]">{SITE.domain}</span>
      </div>
    </div>
  )
})
SupporterCard.displayName = 'SupporterCard'

function nameSize(name: string) {
  if (name.length <= 18) return 'text-[26px]'
  if (name.length <= 26) return 'text-[21px]'
  return 'text-[17px]'
}

function Field({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-[8px] font-bold tracking-[0.2em] text-muted uppercase">{label}</div>
      <div className={`truncate text-[12px] leading-tight ${strong ? 'font-extrabold text-blue-dark uppercase' : 'font-semibold text-ink'}`}>{value}</div>
    </div>
  )
}
