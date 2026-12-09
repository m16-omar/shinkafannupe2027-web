import { forwardRef } from 'react'
import { PLACEHOLDER_PHOTO } from '../lib/cardImage'
import { formatIssueDate } from '../lib/date'
import { useQr } from '../lib/useQr'
import type { IdentityStatus, Supporter, SupporterType } from '../services/api'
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
  referralCode?: string
  identity?: IdentityStatus
}

export const TYPE_OPTIONS: { value: SupporterType; label: string; hint: string; badge: string }[] = [
  { value: 'individual', label: 'Individual member', hint: 'I support Shinkafan Nupe 2027', badge: 'Member' },
  { value: 'organization', label: 'Support group', hint: 'Association, union, club or forum', badge: 'Support group' },
  { value: 'mobilizer', label: 'Mobiliser', hint: 'I organise supporters in my area', badge: 'Mobiliser' },
]

export const badgeFor = (type: SupporterType) => TYPE_OPTIONS.find((t) => t.value === type)?.badge ?? 'Member'

/** The page a scanned card opens. */
export const cardUrl = (membershipId: string) => `${SITE.url}/verify/${membershipId}`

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
    referralCode: s.referral_code,
    identity: s.identity?.status,
  }
}

export const CARD_W = 540
export const CARD_H = 340

const NAVY = '#0b2f5a'

/**
 * Fixed 540×340 membership card (credit-card ratio), exported to PNG with html-to-image.
 * Keep it self-contained: same-origin or inline images only, no viewport units.
 */
export const SupporterCard = forwardRef<HTMLDivElement, { data: CardData }>(({ data }, ref) => {
  const issue = data.issueDate || formatIssueDate()
  const qr = useQr(data.membershipId ? cardUrl(data.membershipId) : '', NAVY)
  const verified = data.identity === 'verified'

  return (
    <div
      ref={ref}
      className="relative flex shrink-0 overflow-hidden rounded-[20px] bg-white font-sans text-ink select-none"
      style={{ width: CARD_W, height: CARD_H, boxShadow: 'inset 0 0 0 1px rgba(11,47,90,0.14)' }}
    >
      {/* Left rail: logo, photo, status */}
      <div
        className="relative flex w-[164px] shrink-0 flex-col items-center px-4 pt-4 pb-3 text-white"
        style={{ background: 'linear-gradient(170deg, #0f3d73 0%, #0b2f5a 48%, #072240 100%)' }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{ backgroundImage: 'repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 11px)' }}
        />
        <div className="relative flex items-center gap-2 self-stretch">
          <img src="/assets/adp-logo.png" alt="" className="h-9 w-9 rounded-full bg-white p-[2px]" />
          <div className="leading-[1.05]">
            <div className="font-display text-[13px] font-bold tracking-[-0.01em]">Shinkafan</div>
            <div className="font-display text-[13px] font-bold tracking-[-0.01em]">Nupe 2027</div>
          </div>
        </div>
        <div className="relative mt-3.5 h-[146px] w-[118px] overflow-hidden rounded-[12px] bg-sky" style={{ boxShadow: '0 0 0 3px #fff' }}>
          <img src={data.photoUrl || PLACEHOLDER_PHOTO} alt="" className="h-full w-full object-cover object-top" />
        </div>
        <div className="relative mt-auto w-full">
          {verified ? (
            <div className="flex items-center justify-center gap-1 rounded-full bg-[#12a150] px-2 py-[4px] text-[8.5px] font-extrabold tracking-[0.1em] uppercase">
              <svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true"><path d="M20 6 9 17l-5-5" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Identity verified
            </div>
          ) : (
            <div className="rounded-full bg-white/12 px-2 py-[4px] text-center text-[8.5px] font-extrabold tracking-[0.14em] uppercase ring-1 ring-white/25">
              {data.badge || 'Member'}
            </div>
          )}
        </div>
      </div>

      {/* Main panel */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        <img src="/assets/adp-logo.png" alt="" className="pointer-events-none absolute right-[86px] bottom-[34px] h-[150px] w-[150px] opacity-[0.04]" />
        <div className="flex h-[5px]">
          <span className="flex-1 bg-red" />
          <span className="flex-1 bg-sky-2" />
          <span className="flex-1 bg-blue" />
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col px-5 pt-3 pb-2.5">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[8.5px] font-extrabold tracking-[0.22em] text-red uppercase">Niger State · Governorship · ADP</div>
              <div className="font-display text-[17px] leading-tight font-bold text-navy">Membership Card</div>
            </div>
            <div className="text-right leading-tight">
              <div className="text-[7.5px] font-bold tracking-[0.2em] text-muted uppercase">Issued</div>
              <div className="text-[10.5px] font-bold whitespace-nowrap text-navy">{issue}</div>
            </div>
          </div>

          <div className={`font-display mt-2.5 leading-[1.02] font-bold tracking-[-0.02em] text-ink ${nameSize(data.fullName)}`}>
            {data.fullName || 'Your Name Here'}
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5">
            <Field label="LGA" value={data.lga || '—'} strong />
            <Field label="Ward" value={data.ward || '—'} />
            <Field label="Polling unit" value={data.pollingUnit || '—'} />
            {data.contactName ? <Field label="Contact person" value={data.contactName} /> : <Field label="Position" value={data.position || 'Member'} />}
          </div>

          <div className="mt-auto flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[7.5px] font-bold tracking-[0.2em] text-muted uppercase">Membership No.</div>
              <div className="mt-0.5 font-mono text-[14px] font-bold tracking-[0.08em] text-navy">{data.membershipId || 'SN27-NG-000000'}</div>
              <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md border border-dashed border-blue/50 bg-sky px-1.5 py-[2px]">
                <span className="text-[7.5px] font-bold tracking-[0.18em] text-blue-dark uppercase">Referral code</span>
                <span className="font-mono text-[12px] font-bold tracking-[0.12em] text-navy">{data.referralCode || '——————'}</span>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-center">
              <div className="grid h-[76px] w-[76px] place-items-center rounded-[8px] bg-white p-[5px]" style={{ boxShadow: '0 0 0 1px rgba(11,47,90,0.18)' }}>
                {qr ? <img src={qr} alt="" className="h-full w-full" /> : <QrPlaceholder />}
              </div>
              <div className="mt-1 text-[7px] font-bold tracking-[0.16em] text-muted uppercase">Scan to verify</div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between bg-navy px-5 py-[6px] text-white">
          <span className="truncate text-[10px] font-semibold italic">{SITE.slogan}</span>
          <span className="shrink-0 text-[9px] font-bold tracking-[0.06em]">{SITE.domain}</span>
        </div>
      </div>
    </div>
  )
})
SupporterCard.displayName = 'SupporterCard'

function nameSize(name: string) {
  if (name.length <= 18) return 'text-[25px]'
  if (name.length <= 26) return 'text-[20px]'
  return 'text-[16.5px]'
}

function Field({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="text-[7.5px] font-bold tracking-[0.2em] text-muted uppercase">{label}</div>
      <div className={`truncate text-[11.5px] leading-tight ${strong ? 'font-extrabold text-blue-dark uppercase' : 'font-semibold text-ink'}`}>{value}</div>
    </div>
  )
}

function QrPlaceholder() {
  return (
    <svg viewBox="0 0 10 10" className="h-full w-full text-line" aria-hidden="true">
      {[0, 6].flatMap((x) => [0, 6].map((y) => (x === 6 && y === 6 ? null : <rect key={`${x}${y}`} x={x} y={y} width="4" height="4" fill="none" stroke="currentColor" strokeWidth="0.8" />)))}
      <rect x="6.5" y="6.5" width="1.5" height="1.5" fill="currentColor" />
      <rect x="8.5" y="8.5" width="1.5" height="1.5" fill="currentColor" />
    </svg>
  )
}
