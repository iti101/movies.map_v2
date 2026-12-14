import { useEffect, useId, useState } from 'react'
import {
  getFallbackWatchRegions,
  getSavedWatchRegion,
  getWatchRegions,
  providerWatchUrl,
  saveWatchRegion,
  watchRegionName,
} from '../../API/tmdb.js'
import Select from '../../components/Select.jsx'
import { Section } from './blocks.jsx'
import MediaImage from './MediaImage.jsx'

export default function WhereToWatch({ title, watchByRegion }) {
  const labelId = useId()
  const [region, setRegion] = useState(getSavedWatchRegion)
  const [regions, setRegions] = useState(getFallbackWatchRegions)

  useEffect(() => {
    let cancelled = false
    getWatchRegions().then((options) => {
      if (!cancelled) setRegions(options)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const options = regions.some((option) => option.code === region)
    ? regions
    : [...regions, { code: region, name: watchRegionName(region) }].sort((a, b) =>
        a.name.localeCompare(b.name, 'en'),
      )
  const country = options.find((option) => option.code === region)?.name || region
  const watch = watchByRegion?.[region]
  const providers = watch?.providers ?? []

  function handleRegionChange(next) {
    setRegion(next)
    saveWatchRegion(next)
  }

  return (
    <Section
      title="Where to watch"
      extra={
        <label className="detail__region" htmlFor={labelId}>
          <span className="detail__kicker">Location</span>
          <Select
            id={labelId}
            className="detail__select"
            value={region}
            onChange={handleRegionChange}
            options={options.map((option) => ({ value: option.code, label: option.name }))}
          />
        </label>
      }
    >
      {providers.length === 0 ? (
        <p className="detail__text">No streaming, rent, or buy options listed for {country}.</p>
      ) : (
        <>
          <ul className="detail__providers">
            {providers.map((provider) => {
              const href = providerWatchUrl(provider.name, title, watch?.link)
              const Tag = href ? 'a' : 'div'
              return (
                <li key={provider.id}>
                  <Tag
                    className="detail__provider"
                    {...(href ? { href, target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    <MediaImage
                      className="detail__provider-logo"
                      path={provider.logoPath}
                      size="w92"
                      alt=""
                      empty={provider.name.slice(0, 1)}
                    />
                    <span className="detail__provider-copy">
                      <span className="detail__provider-name">{provider.name}</span>
                      <span className="detail__provider-offers">{provider.offers.join(' · ')}</span>
                    </span>
                  </Tag>
                </li>
              )
            })}
          </ul>
          <p className="detail__hint">Availability for {country}.</p>
        </>
      )}
    </Section>
  )
}
