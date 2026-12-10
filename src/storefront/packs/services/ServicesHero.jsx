import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getHeroSlides } from '../../../services/heroService'
import { isExternal } from '../../../utils/sections'

// The Services banner: the first slide from Admin → Hero Banner (a photo or a
// video) across the full width, darkened on the left so the words read well.
// The small label above the headline is the shop's name and city.
function ServicesHero({ settings, hasWork, onReady }) {
  const [slide, setSlide] = useState(null)
  useEffect(() => {
    let done = false
    const ready = () => {
      if (!done) {
        done = true
        onReady?.()
      }
    }
    getHeroSlides()
      .then((data) => {
        const first = Array.isArray(data) ? data[0] : null
        setSlide(first || {})
        if (!first || first.mediaType === 'video') return ready()
        const img = new Image()
        img.onload = ready
        img.onerror = ready
        img.src = first.mediaUrl
        setTimeout(ready, 5000)
      })
      .catch(() => {
        setSlide({})
        ready()
      })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const s = slide || {}
  const city = settings.address?.city || ''
  const label = [settings.storeName, city].filter(Boolean).join(' · ')
  const heading = s.heading || settings.storeName || 'Welcome'
  const button = s.buttonLabel && s.buttonLink
  const primary = 'rounded-lg bg-blue-600 px-7 py-4 text-center font-bold text-white hover:bg-blue-700'

  return (
    <section className="relative h-[34rem] overflow-hidden bg-gray-900 sm:h-[40rem] lg:h-[44rem]">
      {s.mediaUrl &&
        (s.mediaType === 'video' ? (
          <video src={s.mediaUrl} className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline />
        ) : (
          <img src={s.mediaUrl} alt="" className="absolute inset-0 h-full w-full object-cover object-[center_75%]" />
        ))}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/60 to-gray-900/20 lg:bg-gradient-to-r lg:from-gray-900/95 lg:via-gray-900/70 lg:to-transparent" />
      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-14 text-white sm:px-8 lg:justify-center lg:px-10 lg:pb-0">
        {label && (
          <p className="inline-flex items-center gap-2.5 self-start rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            {label}
          </p>
        )}
        <h1 className="mt-6 max-w-2xl font-poppins text-[2.6rem] font-extrabold leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">{heading}</h1>
        {s.text && <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg lg:text-xl">{s.text}</p>}
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          {button &&
            (isExternal(s.buttonLink) || /^\/?#/.test(s.buttonLink) ? (
              <a href={s.buttonLink.replace(/^\//, '')} {...(isExternal(s.buttonLink) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={primary}>
                {s.buttonLabel}
              </a>
            ) : (
              <Link to={s.buttonLink} className={primary}>
                {s.buttonLabel}
              </Link>
            ))}
          {hasWork && (
            <a href="#work" className="flex items-center justify-center gap-3 py-2 font-semibold text-white sm:justify-start">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/60">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7 4v16l13-8z" />
                </svg>
              </span>
              See our work
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

export default ServicesHero
