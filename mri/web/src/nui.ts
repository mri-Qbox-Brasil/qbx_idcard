// The mri_Qadmin iframe has no GetParentResourceName: the resource name comes from the host.
const resource = window.location.hostname.match(/^cfx-nui-(.+)$/)?.[1] ?? 'qbx_idcard'

export async function nui<T>(event: string, data?: unknown): Promise<T> {
  const res = await fetch(`https://${resource}/${event}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(data ?? {}),
  })
  return (await res.json()) as T
}

export interface Settings {
  model: string
  logo: string
  logoBackground: string
  state: string
  country: string
}

export type Card = Record<string, unknown>

export interface Data {
  ok: boolean
  error?: string
  texts?: Record<string, string>
  settings: Settings
  cityLogo: string
  defaultState: string
  defaultCountry: string
  thumbs: { id: string; card?: Card }[]
  cards: { name: string; label: string; card: Card }[]
}
