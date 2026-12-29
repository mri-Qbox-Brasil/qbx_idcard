import { useCallback, useEffect, useRef, useState } from 'react'
import { cn, MriInput, MriSegmentedTabs, usePluginBridgeGuest } from '@mriqbox/ui-kit'
import { CardView } from './CardView'
import { FormButtonRow, FormGroup, FormRow, segmentedItem } from './Form'
import { nui, type Data, type Settings } from './nui'

const DEFAULTS: Settings = { model: 'original', logo: '', logoBackground: 'color', state: '', country: '' }

// Text saves on Enter or when the field loses focus, so half a link never reaches the cards.
function TextField({ name, value, placeholder, onSave }: { name: string; value: string; placeholder?: string; onSave: (value: string) => void }) {
  const [text, setText] = useState(value)
  useEffect(() => setText(value), [value])
  const commit = () => text.trim() !== value && onSave(text.trim())
  return (
    <div data-field={name} className="w-full">
      <MriInput
        value={text}
        placeholder={placeholder}
        maxLength={name === 'logo' ? 500 : 28}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
      />
    </div>
  )
}

export default function App() {
  const bridge = usePluginBridgeGuest()
  const [data, setData] = useState<Data | null>(null)
  const [texts, setTexts] = useState<Record<string, string>>({})
  const [cardName, setCardName] = useState('id_card')
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null)
  const [logoFailed, setLogoFailed] = useState(false)
  const timer = useRef<number>()

  const t = (key: string) => texts[key] ?? ''

  const load = useCallback(() => {
    nui<Data>('idcardSettings')
      .then((result) => {
        if (result.texts) setTexts(result.texts)
        if (result.ok) setData(result)
        else setNotice({ text: result.texts?.[`error_${result.error}`] ?? '', error: true })
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (bridge.initialized && bridge.visible) load()
  }, [bridge.initialized, bridge.visible, load])

  const shownLogo = data ? data.settings.logo || data.cityLogo : ''
  useEffect(() => setLogoFailed(false), [shownLogo])

  const save = async (patch: Partial<Settings>) => {
    if (!data) return
    const result = await nui<Data>('idcardSave', { ...data.settings, ...patch }).catch(() => ({ ok: false, error: 'timeout' }) as Data)
    if (result.ok) setData(result)
    else setData({ ...data, settings: { ...data.settings } })
    setNotice({ text: result.ok ? t('saved') : t(`error_${result.error}`), error: !result.ok })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNotice(null), 2500)
  }

  if (!bridge.initialized) return null
  if (!data) return notice ? <p className="p-6 text-sm text-error">{notice.text}</p> : null

  const { settings } = data
  const current = data.cards.find((c) => c.name === cardName) ?? data.cards[0]
  const changed = JSON.stringify(settings) !== JSON.stringify({ ...DEFAULTS }) && (Object.keys(DEFAULTS) as (keyof Settings)[]).some((k) => settings[k] !== DEFAULTS[k])
  const logoState = logoFailed ? t('logo_failed') : settings.logo ? t('logo_custom') : data.cityLogo ? t('logo_city') : t('logo_none')

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden text-foreground">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/40 px-6">
        <h1 className="text-base font-semibold">{t('title')}</h1>
        <span data-test="notice" className={cn('text-sm', notice?.error ? 'text-error' : 'text-success')}>
          {notice?.text}
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="w-[500px] shrink-0 space-y-6 overflow-y-auto border-r border-border/40 p-6">
          <section className="space-y-1.5">
            <h3 className="px-3 text-xs font-medium text-muted-foreground">{t('model')}</h3>
            <div className="grid grid-cols-3 gap-3">
              {data.thumbs.map((thumb) => {
                const active = settings.model === thumb.id
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    data-model-option={thumb.id}
                    aria-pressed={active}
                    onClick={() => !active && save({ model: thumb.id })}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-lg border p-2 text-sm transition-colors',
                      active ? 'border-primary bg-primary/10 font-semibold text-primary' : 'border-border/40 hover:bg-muted/40'
                    )}
                  >
                    <CardView card={thumb.card} face="front" width={124} />
                    {t(`model_${thumb.id}`)}
                  </button>
                )
              })}
            </div>
            <p className="px-3 text-[11px] leading-snug text-muted-foreground">{t('model_note')}</p>
          </section>

          <FormGroup title={t('logo')} footer={t('logo_hint')}>
            <div className="flex items-center gap-3 px-3 py-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted p-2">
                {shownLogo && !logoFailed && <img key={shownLogo} src={shownLogo} alt="" className="max-h-full max-w-full object-contain" onError={() => setLogoFailed(true)} />}
              </div>
              <p className={cn('text-sm', logoFailed ? 'text-error' : 'text-muted-foreground')}>{logoState}</p>
            </div>
            <FormRow label={t('logo_url')} stacked>
              <TextField name="logo" value={settings.logo} placeholder={data.cityLogo || 'https://'} onSave={(logo) => save({ logo })} />
            </FormRow>
            {settings.model !== 'original' && (
              <FormRow label={t('logo_background')} stacked>
                <MriSegmentedTabs
                  className="w-full"
                  itemClassName={segmentedItem}
                  value={settings.logoBackground}
                  onChange={(logoBackground: string) => save({ logoBackground })}
                  items={['color', 'white', 'none'].map((value) => ({ id: value, label: t(`background_${value}`) }))}
                />
              </FormRow>
            )}
          </FormGroup>

          <FormGroup title={t('place')}>
            <FormRow label={t('state')} stacked>
              <TextField name="state" value={settings.state} placeholder={data.defaultState} onSave={(state) => save({ state })} />
            </FormRow>
            <FormRow label={t('country')} stacked>
              <TextField name="country" value={settings.country} placeholder={data.defaultCountry} onSave={(country) => save({ country })} />
            </FormRow>
            {changed && <FormButtonRow label={t('reset')} onClick={() => save(DEFAULTS)} />}
          </FormGroup>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-5 overflow-y-auto p-6">
          <MriSegmentedTabs
            className="w-full max-w-[620px] shrink-0"
            itemClassName={segmentedItem}
            value={current?.name ?? ''}
            onChange={setCardName}
            items={data.cards.map((c) => ({ id: c.name, label: c.label }))}
          />
          {(['front', 'back'] as const).map((face) => (
            <figure key={face} className="space-y-1.5">
              <figcaption className="text-xs text-muted-foreground">{t(face)}</figcaption>
              <CardView card={current?.card} face={face} width={460} />
            </figure>
          ))}
        </div>
      </div>
    </div>
  )
}
