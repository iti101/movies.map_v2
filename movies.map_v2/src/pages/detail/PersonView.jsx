import { formatDate } from '../../lib/format.js'
import { Facts, Related, Section } from './bits.jsx'
import { biography } from './copy.js'
import { fact } from './facts.js'
import MediaImage from '../../components/MediaImage.jsx'

export default function PersonView({ person, onOpen }) {
  const facts = [
    fact('Born', person.birthday && formatDate(person.birthday)),
    fact('Died', person.deathday && formatDate(person.deathday)),
    fact('Place of birth', person.placeOfBirth),
  ]

  return (
    <>
      <header className="detail__header">
        <MediaImage
          className="detail__poster"
          path={person.profilePath}
          size="w500"
          alt={person.name}
          empty="No photo"
        />
        <div className="detail__intro">
          <h1 className="detail__title">{person.name}</h1>
          <Facts facts={facts} />
        </div>
      </header>

      <Section title="Biography">
        <p className="detail__text detail__text--bio">
          {biography(person.biography)}
        </p>
      </Section>
      <Related title="Known for" items={person.knownFor} onOpen={onOpen} />
    </>
  )
}
