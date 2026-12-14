// Page bodies as plain components (data in, markup out). The routes render these on the live site;
// the static preview renders the same components with sample data.
import { areaHref, configuratorHref, homeHref, installersHref, stateHref } from './links'
import { AreaInstallers } from './components/AreaInstallers'
import { ConfigureStart } from './components/ConfigureStart'
import { CoverageMap } from './components/CoverageMap'
import { StateMap } from './components/StateMap'
import type { StateShape } from './state-shapes.gen'
import { areaLead } from './copy'
import { MobileConfigureBar, StartConfigure } from './components/StartConfigure'
import { Breadcrumbs, ButtonLink, Disclaimer, SampleBanner, Stars } from './components/ui'
import type { StateHubData, StateSummary } from './hub'
import { stateName } from './states'
import { type Area, type Installer, labelsFor, MATERIAL_LABEL, MOUNTING_LABEL, NEW_INSTALLER_NOTE, type RateCard, type Review } from './types'

const WRAP = 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'

// Dark page header band, as on the live /service-area page.
export function Hero({ crumbs, title, lead, children, aside }: { crumbs: { label: string; href?: string }[]; title: string; lead: string; children?: React.ReactNode; aside?: React.ReactNode }) {
  const text = (
    <div className="grid gap-3 content-start">
      <Breadcrumbs items={crumbs} onDark />
      <h1 className="text-3xl md:text-4xl font-black mt-2 max-w-[24ch]">{title}</h1>
      <p className="text-lg text-primary-foreground/80 max-w-[62ch]">{lead}</p>
      {children}
    </div>
  )
  return (
    <section className="bg-primary text-primary-foreground">
      {aside
        ? <div className={`${WRAP} py-10 md:py-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] items-center`}>{text}{aside}</div>
        : <div className={`${WRAP} py-10 md:py-12`}>{text}</div>}
    </section>
  )
}

export function ServiceAreaView({ states, sample, showUnpublished }: { states: StateSummary[]; sample: boolean; showUnpublished?: boolean }) {
  return (
    <>
      <SampleBanner show={sample} />
      <Hero crumbs={[{ label: 'Home', href: homeHref() }, { label: 'Installers' }]} title="Bathroom Partition Installers by State"
        lead="We ship commercial toilet partitions to every state. Installers are listed area by area: checked, insured installers for partitions you buy from Next Partitions. Choose your state for local installers and the rules for who may install partitions there." />
      <main className={`${WRAP} py-10 grid gap-10`}>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {states.map(({ state, live, upcoming }) => {
            return (
              <li key={state.slug} className="bg-card border border-border rounded-lg p-4 grid gap-1 content-start">
                <h2 className="text-lg font-bold"><a className="hover:underline" href={stateHref(state.slug)}>{state.name}</a></h2>
                <p className="text-sm text-muted-foreground">
                  {/* Shipping is nationwide (said once, above); a card only says where installers are. */}
                  {live.length ? `Installers in ${live.map((a) => a.name).join(', ')}` : 'Installers coming soon'}
                  {live.length > 0 && upcoming.length > 0 && ` · coming soon in ${upcoming.map((a) => a.name).join(', ')}`}
                  {!live.length && upcoming.length > 0 && ` in ${upcoming.map((a) => a.name).join(', ')}`}
                </p>
              </li>
            )
          })}
        </ul>
        <StartConfigure />
      </main>
    </>
  )
}

const LICENSE_HEADLINE: Record<NonNullable<NonNullable<StateHubData['info']>['licenseStatus']>, string> = {
  license_required: 'A state license is required',
  above_threshold: 'A state license is required above a job size',
  registration_only: 'State registration is required',
  no_state_license: 'No statewide license',
  unclear: 'State rules still being confirmed',
}

// Who may install partitions in this state: plain language, with the source, the date it was checked and
// the authority to confirm with (content principles in CLAUDE.md). Never implies a permit is needed to buy.
function StateRules({ name, info }: { name: string; info: StateHubData['info'] }) {
  return (
    <section aria-labelledby="rules" className="bg-card border border-border rounded-lg p-6 sm:p-8 grid gap-4">
      <h2 id="rules" className="text-xl font-bold">Who may install partitions in {name}</h2>
      {info?.licenseSummary ? (
        <>
          <p>
            {info.licenseStatus && <b>{LICENSE_HEADLINE[info.licenseStatus]}. </b>}
            {info.licenseSummary} We check every listed installer's insurance, registration and references.
          </p>
          <p className="text-sm text-muted-foreground">
            {info.licenseLaw && <>Law: {info.licenseLawUrl ? <a className="underline" href={info.licenseLawUrl} rel="nofollow noopener" target="_blank">{info.licenseLaw}</a> : info.licenseLaw} · </>}
            {info.licenseSourceUrl && <><a className="underline" href={info.licenseSourceUrl} rel="nofollow noopener" target="_blank">Source</a> · </>}
            {info.licenseChecked && <>Last checked {info.licenseChecked} · </>}
            Confirm with {info.licenseAuthority ?? `the ${name} contractor licensing authority`}. Cities and school districts may add their own registration rules. You don't need a permit to buy partitions.
          </p>
        </>
      ) : (
        <p>Buying partitions doesn't need a permit. Installers may need a state or city contractor license or registration; we check this for every installer we list, along with insurance and references.</p>
      )}
    </section>
  )
}

export function StateHubView({ state, info, areas, counts, shape, sample, showUnpublished }: StateHubData & { sample: boolean; showUnpublished?: boolean }) {
  const total = counts.reduce((n, c) => n + c.installers, 0)
  const live = areas.filter((a) => a.published || showUnpublished)
  const upcoming = areas.filter((a) => !a.published && !showUnpublished)
  const first = live[0]
  const published = areas.filter((a) => a.published).length
  return (
    <>
      <SampleBanner show={sample} />
      <Hero crumbs={[{ label: 'Home', href: homeHref() }, { label: 'Installers', href: installersHref() }, { label: state.name }]}
        title={`Bathroom Partition Installers in ${state.name}`}
        aside={<StateMap shape={shape} stateSlug={state.slug} stateName={state.name} places={areas.map((a) => ({ name: a.shortName, ...a.center }))} />}
        lead={published
          ? `Price your toilet partitions with us, and we match the job with approved, insured installers in ${published} ${state.name} area${published === 1 ? '' : 's'}. You deal with one team from quote to installed restroom.`
          : `We ship commercial toilet partitions nationwide, including anywhere in ${state.name}. Price your partitions now; we're adding approved local installers area by area.`}>
        {total > 0 && <p className="text-sm text-primary-foreground/70">{total} verified installer{total === 1 ? '' : 's'} in {state.name}</p>}
      </Hero>
      <main className={`${WRAP} py-10 grid gap-10`}>
        {live.length > 0 && (
          <section aria-labelledby="areas" className="grid gap-4">
            <h2 id="areas" className="text-2xl font-extrabold tracking-tight">Choose your area to price partitions and installation</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {live.map((a) => {
                const c = counts.find((x) => x.slug === a.slug)
                return (
                  <li key={a.slug} className="bg-card border border-border rounded-lg p-4 grid gap-2">
                    <h3 className="font-bold text-lg"><a href={areaHref(a.stateSlug, a.slug)} className="hover:underline">{a.name}</a>{!a.published && <span className="ml-2 text-xs font-semibold text-muted-foreground">(not published)</span>}</h3>
                    <p className="text-sm text-muted-foreground">{c?.installers ? `${c.installers} installer${c.installers === 1 ? '' : 's'} · ${c.installs} installs` : 'Installers coming soon'} · serves {a.cities.slice(0, 4).join(', ')}{a.cities.length > 4 ? '…' : ''}</p>
                    <a href={areaHref(a.stateSlug, a.slug) + '#configure'} className="text-sm font-semibold text-brand-red hover:underline">Price your {a.shortName} restroom</a>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
        {upcoming.length > 0 && (
          <section aria-labelledby="upcoming" className="grid gap-2">
            <h2 id="upcoming" className="text-xl font-bold">Installers coming soon</h2>
            <p className="text-muted-foreground">We're lining up approved installers in {upcoming.map((a) => a.name).join(', ')}. We already ship partitions there, as we do everywhere in the US.</p>
          </section>
        )}
        <StateRules name={state.name} info={info} />
        <StartConfigure />
        <Disclaimer />
      </main>
      <MobileConfigureBar href={first ? areaHref(first.stateSlug, first.slug) + '#configure' : configuratorHref({ from: 'hub' })} />
    </>
  )
}

// One line of context: the city or county rule for installers, with source, date and who to confirm with.
function LocalRules({ area }: { area: Area }) {
  const state = stateName(area.stateSlug, area.state)
  return (
    <section aria-labelledby="local" className="grid gap-1 text-sm">
      <h2 id="local" className="text-base font-bold">Installer rules in {area.shortName}</h2>
      {area.local && <p>{area.local.note}</p>}
      {area.local?.code && <p><b>Code:</b> {area.local.code}</p>}
      <p className="text-muted-foreground">
        {area.local?.sourceUrl && <><a className="underline" href={area.local.sourceUrl} rel="nofollow noopener" target="_blank">Source</a> · </>}
        {area.local?.checked && <>Last checked {area.local.checked} · </>}
        {area.local?.authority && <>Confirm with {area.local.authority}. </>}
        State rules: <a className="underline" href={stateHref(area.stateSlug)}>{state}</a>. You don't need a permit to buy partitions.
      </p>
    </section>
  )
}

export function AreaView({ area, installers, rateCards, preset, sample, unpublished, shape }: {
  shape?: StateShape | null; area: Area; installers: Installer[]; rateCards: RateCard[]; preset?: string; sample: boolean; unpublished?: boolean
}) {
  return (
    <>
      <SampleBanner show={sample} />
      {unpublished && <div className="bg-surface-warm border-b border-border text-sm text-center px-4 py-2">Staging preview: this area isn't published yet (it goes live once 3 installers are listed). Not indexed.</div>}
      <Hero crumbs={[{ label: 'Home', href: homeHref() }, { label: 'Installers', href: installersHref() }, { label: stateName(area.stateSlug, area.state), href: stateHref(area.stateSlug) }, { label: area.name }]}
        title={`Bathroom Partition Installers in ${area.name}`}
        lead={areaLead(area)}
        aside={installers.length > 0
          ? <CoverageMap area={area} installers={installers} />
          : <StateMap shape={shape} stateSlug={area.stateSlug} stateName={stateName(area.stateSlug, area.state)} places={[{ name: area.shortName, ...area.center }]} />}>
        <AreaHeroPoints count={installers.length} />
      </Hero>
      <main className={`${WRAP} py-10 grid gap-10`}>
        <ConfigureStart areaSlug={area.slug} areaState={area.stateSlug} areaName={area.shortName} installers={installers} rateCards={rateCards} preset={preset} from="directory" />
        <AreaInstallers area={area} installers={installers} />
        <LocalRules area={area} />
      </main>
      <MobileConfigureBar href="#configure" />
    </>
  )
}

export function InstallerView({ area, installer: i, rateCards, reviews, sample }: {
  area: Area; installer: Installer; rateCards: RateCard[]; reviews: Review[]; sample: boolean
}) {
  return (
    <>
      <SampleBanner show={sample} />
      <Hero crumbs={[{ label: 'Home', href: homeHref() }, { label: 'Installers', href: installersHref() }, { label: stateName(area.stateSlug, area.state), href: stateHref(area.stateSlug) }, { label: area.name, href: areaHref(area.stateSlug, area.slug) }, { label: i.displayName }]}
        title={i.displayName}
        lead={`${i.installs ? `${i.installs} installs for Next Partitions customers` : NEW_INSTALLER_NOTE} · based in ${i.baseCity}, works up to ${i.serviceRadiusMi} mi`}>
        <div className="flex flex-wrap items-center gap-2">
          {labelsFor(i).map((l) => <span key={l} className="text-xs font-semibold px-2.5 py-0.5 border border-brand-red/60 bg-brand-red/20 text-primary-foreground">{l === 'Approved' || l === 'Verified' ? '✓ ' : ''}{l}</span>)}
          {i.rating !== null && <span className="text-sm text-primary-foreground/80"><Stars rating={i.rating} /> <b className="text-primary-foreground">{i.rating}</b> from {i.reviewCount} reviews</span>}
        </div>
      </Hero>
      <main className={`${WRAP} py-10 grid gap-10`}>
        <div className="grid lg:grid-cols-[1fr_22rem] gap-8 items-start">
          <div className="grid gap-8 min-w-0">
            {i.about && <p className="max-w-[65ch] text-lg">{i.about}</p>}
            <ConfigureStart areaSlug={area.slug} areaState={area.stateSlug} areaName={area.shortName} installers={[i]} rateCards={rateCards} preset={i.slug} lockPreset from="profile" />
            <section aria-labelledby="installs" className="grid gap-2">
              <h2 id="installs" className="text-xl font-bold">What they install</h2>
              <p className="text-sm"><b>Materials:</b> {i.materials.map((m) => MATERIAL_LABEL[m]).join(', ')}</p>
              <p className="text-sm"><b>Mounting:</b> {i.mountings.map((m) => MOUNTING_LABEL[m]).join(', ')}</p>
            </section>
            <section aria-labelledby="reviews" className="grid gap-3">
              <h2 id="reviews" className="text-xl font-bold">Reviews from Next Partitions customers</h2>
              {reviews.length === 0
                ? <p className="text-muted-foreground">No reviews yet. Only customers with a completed job can review.</p>
                : reviews.map((r, n) => (
                  <figure key={n} className="bg-card border border-border rounded-lg p-4">
                    <Stars rating={r.rating} />
                    {r.body && <blockquote className="mt-1">{r.body}</blockquote>}
                    <figcaption className="text-sm text-muted-foreground mt-1">{r.reviewerDisplay} · {r.publishedAt}</figcaption>
                  </figure>
                ))}
            </section>
          </div>
          <aside className="grid gap-4 lg:sticky lg:top-6">
            <section aria-labelledby="checked" className="bg-card border border-border rounded-lg p-4">
              <h2 id="checked" className="font-bold mb-2">What we checked</h2>
              <ul className="grid gap-2 text-sm">
                {i.checks.map((c) => <li key={c.label}>✓ {c.label} <span className="text-muted-foreground">· {c.verified}</span></li>)}
                {i.medianReplyHours !== null && <li>Usually replies within {Math.ceil(i.medianReplyHours)} hours</li>}
              </ul>
            </section>
            <p className="text-sm px-1"><a className="text-brand-red font-semibold hover:underline" href={areaHref(area.stateSlug, area.slug)}>See all {area.shortName} installers</a></p>
            {i.trackedPhone && (
              <p className="text-sm text-muted-foreground px-1">Prefer to call? <a href={`tel:${i.trackedPhone.replace(/\D/g, '')}`} className="text-brand-red font-semibold">{i.trackedPhone}</a></p>
            )}
          </aside>
        </div>
        <Disclaimer />
      </main>
      <MobileConfigureBar href="#configure" />
    </>
  )
}


// Three short facts and the main action under the area page's intro, so the header reads as one unit beside the
// coverage card (the card answers "do you cover me?"; this column says what happens next).
function AreaHeroPoints({ count }: { count: number }) {
  const points: [string, string][] = [
    count > 0 ? [`${count} verified installer${count === 1 ? '' : 's'}`, 'Insured, registered, references checked'] : ['Installers being vetted', 'Checked before they can price a job'],
    ['A price in about 2 minutes', 'Your partitions, plus an installation estimate'],
    ['One team, quote to install', 'We line up delivery and install dates'],
  ]
  return (
    <div className="grid gap-6 mt-3">
      <ul className="grid sm:grid-cols-3 gap-4 border-t border-primary-foreground/15 pt-5">
        {points.map(([title, text]) => (
          <li key={title} className="grid gap-1">
            <b className="text-primary-foreground">{title}</b>
            <span className="text-sm text-primary-foreground/70">{text}</span>
          </li>
        ))}
      </ul>
      <div><ButtonLink href="#configure" size="lg">Configure your partitions →</ButtonLink></div>
    </div>
  )
}
