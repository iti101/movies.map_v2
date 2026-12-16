import Display from '../../components/Display.jsx'
import { formatDate } from '../../lib/format.js'
import { DetailCopy, DetailHero, Facts, Related, Section } from './bits.jsx'

export default function PersonView({ person, onOpen }) {
  const facts = [
    person.birthday && { label: 'Born', value: formatDate(person.birthday) },
    person.deathday && { label: 'Died', value: formatDate(person.deathday) },
    person.placeOfBirth && { label: 'Place of birth', value: person.placeOfBirth },
  ].filter(Boolean)

  return (
    <>
      <DetailHero path={person.profilePath} alt={person.name} empty="No photo">
        <Display as="h1" id="detail-title" size="page">{person.name}</Display>
        <Facts facts={facts} />
      </DetailHero>

      <Section title="Biography">
        <DetailCopy
          text={person.biography}
          fallback="No biography available yet."
          className="detail__text detail__text--bio"
        />
      </Section>
      <Related title="Known for" items={person.knownFor} onOpen={onOpen} />
    </>
  )
}
