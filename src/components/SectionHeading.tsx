type Props = {
  eyebrow: string
  title: string
  description?: string
  light?: boolean
  center?: boolean
}

export default function SectionHeading({ eyebrow, title, description, light, center }: Props) {
  return (
    <div className={`max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className={`text-sm font-semibold uppercase tracking-wider ${light ? 'text-harvest-300' : 'text-harvest-500'}`}>
        {eyebrow}
      </p>
      <h2 className={`mt-3 font-display text-3xl font-bold sm:text-4xl ${light ? 'text-husk' : 'text-paddy-900'}`}>
        {title}
      </h2>
      {description && (
        <p className={`mt-4 text-lg ${light ? 'text-paddy-100/80' : 'text-paddy-800/75'}`}>{description}</p>
      )}
    </div>
  )
}
