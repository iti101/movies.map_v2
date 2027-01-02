import { formatDate } from '../../lib/format.js'
import { DetailHero, Related, Section } from './bits.jsx'
import { biography } from './copy.js'
import { fact } from './facts.js'

export default function PersonView({ person, onOpen }) {
  const facts = [
    fact('Born', person.birthday && formatDate(person.birthday)),
    fact('Died', person.deathday && formatDate(person.deathday)),
    fact('Place of birth', person.placeOfBirth),
  ]

  return (
    <>
      <DetailHero
        path={person.profilePath}
        alt={person.name}
        empty="No photo"
        title={person.name}
        facts={facts}
      />

      <Section title="Biography">
        <p className="detail__text detail__text--bio">
          {biography(person.biography)}
        </p>
      </Section>
      <Related title="Known for" items={person.knownFor} onOpen={onOpen} />
    </>
  )
}
