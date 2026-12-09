import type { AgendaPillar, AttendanceResponse, Endorsement, GalleryItem, NewsItem, TourStop } from '../data/content'

const DEFAULT_API_URL = import.meta.env.PROD ? 'https://api.shinkafannupe2027.ng/api' : 'http://localhost:8000/api'

export const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, '')
/** Server root, for media URLs the API returns as relative paths. */
const API_ORIGIN = API_BASE.replace(/\/api$/, '')

/** Error from the API, with per-field messages when the server rejected a form. */
export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string>

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function flattenErrors(errors: unknown): Record<string, string> {
  const out: Record<string, string> = {}
  if (errors && typeof errors === 'object') {
    for (const [field, value] of Object.entries(errors as Record<string, unknown>)) {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        // nested errors, e.g. {answers: {business: 'Required'}} → 'answers.business'
        for (const [k, v] of Object.entries(flattenErrors(value))) out[`${field}.${k}`] = v
        continue
      }
      const first = Array.isArray(value) ? value[0] : value
      if (first) out[field] = String(first)
    }
  }
  return out
}

export function mediaUrl(path: string | null | undefined) {
  if (!path) return ''
  return /^(https?:|data:|blob:)/.test(path) ? path : `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`
}

// ─── Auth tokens ─────────────────────────────────────────────────────────

const TOKEN_KEY = 'sn.auth'
export const AUTH_EVENT = 'sn-auth'

export interface Tokens {
  access: string
  refresh: string
}

export function getTokens(): Tokens | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY)
    return raw ? (JSON.parse(raw) as Tokens) : null
  } catch {
    return null
  }
}

export function setTokens(tokens: Tokens | null) {
  try {
    if (tokens) localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens))
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage unavailable (private mode) — the session ends on reload */
  }
  window.dispatchEvent(new Event(AUTH_EVENT))
}

let refreshing: Promise<boolean> | null = null

async function refreshAccess(): Promise<boolean> {
  const tokens = getTokens()
  if (!tokens?.refresh) return false
  refreshing ??= fetch(`${API_BASE}/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ refresh: tokens.refresh }),
  })
    .then(async (res) => {
      if (!res.ok) return false
      const body = await res.json()
      setTokens({ access: body.access, refresh: body.refresh ?? tokens.refresh })
      return true
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

async function rawFetch(path: string, init: RequestInit | undefined, auth: boolean): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json', ...(init?.headers as Record<string, string>) }
  const tokens = auth ? getTokens() : null
  if (tokens) headers.Authorization = `Bearer ${tokens.access}`
  try {
    return await fetch(`${API_BASE}${path}`, { ...init, headers })
  } catch {
    throw new ApiError('We could not reach the campaign server. Check your connection and try again.', 0)
  }
}

/** Fetch with the signed-in supporter's token, refreshing it once if it has expired. */
async function authedFetch(path: string, init?: RequestInit): Promise<Response> {
  let res = await rawFetch(path, init, true)
  if (res.status === 401 && (await refreshAccess())) res = await rawFetch(path, init, true)
  if (res.status === 401) setTokens(null)
  return res
}

async function request<T>(path: string, init?: RequestInit & { auth?: boolean }): Promise<T> {
  const res = init?.auth ? await authedFetch(path, init) : await rawFetch(path, init, false)
  if (res.status === 204) return undefined as T
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    const message =
      (body && typeof body.message === 'string' && body.message) ||
      (res.status === 429 ? 'Too many attempts. Please wait a little and try again.' : 'Something went wrong. Please try again.')
    throw new ApiError(message, res.status, flattenErrors(body?.errors))
  }
  return body as T
}

const jsonPost = (body: unknown, auth = false) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
  auth,
})

function formData(payload: Record<string, unknown>) {
  const fd = new FormData()
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null || value === '') continue
    fd.append(key, value instanceof Blob ? value : String(value))
  }
  return fd
}

// ─── Supporters ──────────────────────────────────────────────────────────

export type SupporterType = 'individual' | 'organization' | 'mobilizer'

export interface RegisterPayload {
  supporter_type: SupporterType
  organization_name?: string
  group_size?: string
  full_name: string
  phone: string
  email?: string
  gender: string
  lga: string
  ward?: string
  polling_unit?: string
  password: string
  photo?: File | Blob | null
  referral_code?: string
}

export type IdentityStatus = 'none' | 'pending' | 'verified' | 'rejected'

export interface IdentitySummary {
  status: IdentityStatus
  label: string
  nin_masked: string
  note: string
  submitted_at: string | null
  reviewed_at: string | null
}

export type InterventionStatus = 'submitted' | 'review' | 'approved' | 'delivered' | 'rejected'

export interface InterventionApplication {
  id: number
  intervention: number
  intervention_name: string
  answers: Record<string, string>
  status: InterventionStatus
  status_label: string
  staff_note: string
  created_at: string
  updated_at: string
}

export interface Supporter {
  membership_id: string
  supporter_type: SupporterType
  supporter_type_label: string
  organization_name: string
  group_size: number | null
  full_name: string
  phone: string
  email: string | null
  gender: string
  lga: string
  senatorial_district: string
  senatorial_district_label: string
  zone_name: string
  ward: string
  polling_unit: string
  position: string
  has_photo: boolean
  is_verified: boolean
  created_at: string
  referral_code: string
  referred_by_name: string
  identity: IdentitySummary
  referrals: { total: number; verified: number; required: number; unlocked: boolean }
  intervention: InterventionApplication | null
}

export async function registerSupporter(payload: RegisterPayload): Promise<Supporter> {
  const body = await request<{ data: Supporter; tokens: Tokens }>('/supporters/register/', {
    method: 'POST',
    body: formData({ ...payload }),
  })
  setTokens(body.tokens)
  return body.data
}

export async function login(phone: string, password: string) {
  const tokens = await request<Tokens>('/auth/token/', jsonPost({ username: phone, password }))
  setTokens(tokens)
}

export function logout() {
  const tokens = getTokens()
  setTokens(null)
  if (tokens?.refresh) {
    // End the session on the server too; the user is signed out locally either way.
    fetch(`${API_BASE}/auth/logout/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: tokens.refresh }),
      keepalive: true,
    }).catch(() => undefined)
  }
}

export const fetchMe = () => request<Supporter>('/supporters/me/', { auth: true })

export function updateMe(changes: { email?: string; ward?: string; polling_unit?: string; photo?: Blob }) {
  return request<Supporter>('/supporters/me/', { method: 'PATCH', body: formData(changes), auth: true })
}

/** The supporter's card photo as a data: URL (drawn onto the card, so it must be inline). */
export async function fetchMyPhoto(): Promise<string | null> {
  const res = await authedFetch('/supporters/me/photo/')
  if (res.status === 404) return null
  if (!res.ok) throw new ApiError('Your photo could not be loaded. Please try again.', res.status)
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new ApiError('Your photo could not be loaded. Please try again.', 0))
    reader.readAsDataURL(blob)
  })
}

export async function changePassword(current_password: string, new_password: string) {
  const body = await request<{ tokens: Tokens }>('/supporters/me/password/', jsonPost({ current_password, new_password }, true))
  setTokens(body.tokens)
}

export interface SupporterUpload {
  id: number
  image: string
  caption: string
  status: 'pending' | 'approved' | 'rejected'
  status_label: string
  published_to_gallery: boolean
  created_at: string
}

export const fetchMyUploads = () => request<SupporterUpload[]>('/supporters/me/uploads/', { auth: true })

export function uploadPicture(image: Blob, caption: string) {
  return request<SupporterUpload>('/supporters/me/uploads/', { method: 'POST', body: formData({ image, caption }), auth: true })
}

export const deleteUpload = (id: number) => request<void>(`/supporters/me/uploads/${id}/`, { method: 'DELETE', auth: true })

export interface PublicCard {
  membership_id: string
  full_name: string
  position: string
  lga: string
  senatorial_district_label: string
  identity_status: IdentityStatus
  identity_label: string
  identity_verified: boolean
  photo_url: string | null
  intervention: { name: string; status: InterventionStatus; status_label: string; updated_at: string } | null
  created_at: string
}

export interface VerifyResult {
  verified: boolean
  data: PublicCard
}

export function submitIdentity(nin: string, id_document: Blob) {
  return request<{ data: IdentitySummary; message: string }>('/supporters/me/identity/', {
    method: 'POST', body: formData({ nin, id_document: new File([id_document], 'id-card.jpg', { type: 'image/jpeg' }) }), auth: true,
  })
}

export interface Referral {
  full_name: string
  lga: string
  identity_status: IdentityStatus
  identity_label: string
  verified: boolean
  created_at: string
}

export const fetchMyReferrals = async () => (await request<{ data: Referral[] }>('/supporters/me/referrals/', { auth: true })).data

export interface InterventionField {
  key: string
  label: string
  type: 'text' | 'textarea' | 'number' | 'select' | 'phone' | 'date'
  required?: boolean
  options?: string[]
}

export interface InterventionType {
  id: number
  name: string
  summary: string
  icon: string
  fields: InterventionField[]
}

export const fetchInterventions = async () => (await request<{ data: InterventionType[] }>('/supporters/interventions/', { auth: true })).data

export async function applyForIntervention(intervention: number, answers: Record<string, string>) {
  return (await request<{ data: InterventionApplication }>('/supporters/me/intervention/', jsonPost({ intervention, answers }, true))).data
}

export const verifyCard = (id: string) => request<VerifyResult>(`/supporters/verify/${encodeURIComponent(id.trim())}/`)

export interface SupporterStats {
  total_registered: number
  by_lga: { lga: string; count: number }[]
  by_senatorial_district: { senatorial_district: string; label: string; count: number }[]
}

export const fetchStats = () => request<SupporterStats>('/supporters/stats/')

// ─── Campaign content ────────────────────────────────────────────────────

interface ApiNews {
  id: number
  title: string
  slug: string
  category: string
  excerpt: string
  content?: string
  featured_image: string | null
  author: string
  is_featured: boolean
  published_at: string
  read_time_minutes: number
}

const toNews = (n: ApiNews): NewsItem => ({
  id: n.id,
  title: n.title,
  slug: n.slug,
  category: n.category,
  excerpt: n.excerpt,
  content: n.content ?? '',
  date: n.published_at,
  author: n.author,
  image: mediaUrl(n.featured_image),
  readTime: `${n.read_time_minutes} min read`,
  isFeatured: n.is_featured,
})

export const fetchNews = async () => (await request<ApiNews[]>('/campaign/news/')).map(toNews)
export const fetchArticle = async (slug: string) => toNews(await request<ApiNews>(`/campaign/news/${encodeURIComponent(slug)}/`))

interface ApiTour {
  id: number
  title: string
  zone_label: string
  lga: string
  venue: string
  event_date: string
  event_time: string
  status: string
  description: string
  expected_attendees: string
  my_response: AttendanceResponse | null
}

export async function fetchTour(): Promise<TourStop[]> {
  const rows = await request<ApiTour[]>('/campaign/tour/', { auth: Boolean(getTokens()) })
  return rows.map((t) => ({
    id: t.id, title: t.title, zone: t.zone_label, lga: t.lga, venue: t.venue, date: t.event_date, time: t.event_time,
    status: t.status, description: t.description, audience: t.expected_attendees, myResponse: t.my_response,
  }))
}

export function respondToStop(id: number, response: AttendanceResponse) {
  return request<{ response: AttendanceResponse; message: string }>(`/campaign/tour/${id}/attendance/`, jsonPost({ response }, true))
}

interface ApiPillar {
  order: number
  title: string
  slug: string
  icon: string
  summary: string
  full_content: string
  key_targets: string[]
}

export async function fetchAgenda(): Promise<AgendaPillar[]> {
  const rows = await request<ApiPillar[]>('/campaign/agenda/')
  return rows.map((p) => ({ order: p.order, title: p.title, slug: p.slug, icon: p.icon, summary: p.summary, fullContent: p.full_content, keyTargets: p.key_targets }))
}

interface ApiGallery {
  id: number
  title: string
  category: string
  lga: string
  image: string
  caption: string
  event_date: string
  is_highlight: boolean
}

export async function fetchGallery(): Promise<GalleryItem[]> {
  const rows = await request<ApiGallery[]>('/campaign/gallery/')
  return rows.map((g) => ({ id: g.id, title: g.title, category: g.category, lga: g.lga, image: mediaUrl(g.image), caption: g.caption, date: g.event_date, isHighlight: g.is_highlight }))
}

interface ApiEndorsement {
  id: number
  name: string
  title_or_role: string
  organization: string
  quote: string
  photo: string | null
}

export async function fetchEndorsements(): Promise<Endorsement[]> {
  const rows = await request<ApiEndorsement[]>('/campaign/endorsements/')
  return rows.map((e) => ({ id: e.id, name: e.name, role: e.title_or_role, organization: e.organization, quote: e.quote, photo: mediaUrl(e.photo) }))
}

// ─── Public forms ────────────────────────────────────────────────────────

type FormResult = { message: string }

export const sendVolunteer = (body: { full_name: string; phone: string; email?: string; lga: string; ward?: string; areas: string[]; message?: string; website?: string }) =>
  request<FormResult>('/campaign/volunteer/', jsonPost(body))

export const sendContact = (body: { name: string; phone?: string; email?: string; topic: string; message: string; website?: string }) =>
  request<FormResult>('/campaign/contact/', jsonPost(body))

export const sendUpdateSignup = (body: { full_name: string; phone: string; email?: string; lga: string; channels: string; source: string; website?: string }) =>
  request<FormResult>('/campaign/updates/', jsonPost(body))

// ─── Analytics ───────────────────────────────────────────────────────────

export function sendAnalytics(payload: Record<string, string>) {
  // Fire-and-forget; analytics must never break the page.
  fetch(`${API_BASE}/analytics/log/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => undefined)
}

/** 0803 123 4567 -> tel:+2348031234567 */
export function telLink(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return `tel:+${digits.startsWith('0') ? `234${digits.slice(1)}` : digits}`
}

// ─── Elections ───────────────────────────────────────────────────────────

export type ElectionLevel = 'pu' | 'ward' | 'lga' | 'zone' | 'state'
export type ReportKind = 'incident' | 'result'

export interface ElectionAssignment {
  id: number
  level: ElectionLevel
  level_label: string
  zone: string
  zone_label: string
  lga: string
  ward: string
  polling_unit_code: string
  polling_unit: string
  label: string
}

export type ElectionDuties =
  | { is_manager: false; message: string }
  | {
      is_manager: true
      name: string
      role: string
      role_label: string
      can_report_incidents: boolean
      can_transmit_results: boolean
      assignments: ElectionAssignment[]
    }

export interface PartyVotes {
  party: string
  votes: number
}

export interface ElectionReport {
  id: number
  kind: ReportKind
  kind_label: string
  title: string
  body: string
  needs?: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  severity_label: string
  level: ElectionLevel
  level_label: string
  zone: string
  zone_label: string
  lga: string
  ward: string
  polling_unit_code: string
  polling_unit: string
  place: string
  registered_voters: number | null
  accredited_voters: number | null
  valid_votes: number | null
  rejected_votes: number | null
  party_results: PartyVotes[]
  status?: 'pending' | 'approved' | 'rejected'
  status_label?: string
  review_note?: string
  media: { kind: 'image' | 'video'; url: string | null }[]
  created_at: string
}

export interface ElectionManagerEntry {
  id: number
  name: string
  phone: string
  role: string
  photo: string | null
  level: ElectionLevel
  level_label: string
  zone: string
  zone_label: string
  lga: string
  ward: string
  polling_unit_code: string
  polling_unit: string
  is_sample: boolean
}

const query = (params: Record<string, string>) => {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString()
  return q ? `?${q}` : ''
}

export function fetchElectionDuties() {
  return request<ElectionDuties>('/elections/me/', { auth: true })
}

export function fetchMyElectionReports() {
  return request<ElectionReport[]>('/elections/reports/', { auth: true })
}

/** Multipart: photos go in `images` (up to 5), one optional `video`. */
export function submitElectionReport(form: FormData) {
  return request<{ message: string; report: ElectionReport }>('/elections/reports/', { method: 'POST', body: form, auth: true })
}

export function fetchElectionFeed(params: Record<string, string>) {
  return request<ElectionReport[]>(`/elections/feed/${query(params)}`)
}

export function fetchElectionManagers(params: Record<string, string>) {
  return request<ElectionManagerEntry[]>(`/elections/managers/${query(params)}`)
}
