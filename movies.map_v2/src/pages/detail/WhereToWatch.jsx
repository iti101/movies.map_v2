import { useState } from 'react'
import {
  getFallbackWatchRegions,
  getSavedWatchRegion,
  getWatchRegions,
  providerWatchUrl,
  saveWatchRegion,
  watchRegionName,
} from '../../API/tmdb.js'
import MediaImage from '../../components/MediaImage.jsx'
import StatusCopy from '../../components/StatusCopy.jsx'
import { useAsync } from '../../hooks/useAsync.js'
import { DetailSelect, Section } from './bits.jsx'

export default function WhereToWatch({ title, watchByRegion }) {
  const [region, setRegion] = useState(getSavedWatchRegion)
  const { data } = useAsync((signal) => getWatchRegions({ signal }), [])
  const regions = data ?? getFallbackWatchRegions()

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
        <DetailSelect label="Location" value={region} onChange={handleRegionChange}>
          {options.map((option) => (
            <option key={option.code} value={option.code}>
              {option.name}
            </option>
          ))}
        </DetailSelect>
      }
    >
      <StatusCopy
        items={providers}
        empty={`No streaming, rent, or buy options listed for ${country}.`}
        className="detail__text"
      />
      {providers.length > 0 && (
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
                      kind="logo"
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
