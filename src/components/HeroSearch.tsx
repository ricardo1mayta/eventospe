import { useEffect, useState } from 'react'
import type { Event } from '../types/event'

interface HeroSearchProps {
  carouselEvents: Event[]
}

export function HeroSearch({ carouselEvents }: HeroSearchProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    setActiveIndex(0)
  }, [carouselEvents.length])

  useEffect(() => {
    if (carouselEvents.length <= 1) {
      return
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % carouselEvents.length)
    }, 5000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [carouselEvents.length])

  const activeEvent = carouselEvents[activeIndex] ?? null

  return (
    <section className="relative overflow-hidden rounded-[32px] border border-[var(--line)] bg-[linear-gradient(135deg,_rgba(1,90,242,0.08)_0%,_rgba(4,169,250,0.08)_46%,_rgba(255,255,255,0.96)_100%)] shadow-2xl shadow-[rgba(1,90,242,0.1)] backdrop-blur-xl">
      {activeEvent ? (
        <img
          src={activeEvent.carouselImageUrl || activeEvent.imageUrl}
          alt={activeEvent.name}
          className="block w-full brightness-[1.16] saturate-[0.9]"
        />
      ) : (
        <div className="h-64 bg-[linear-gradient(135deg,_rgba(1,90,242,0.08)_0%,_rgba(4,169,250,0.08)_46%,_rgba(255,255,255,0.96)_100%)]" />
      )}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(4,169,250,0.12),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(208,41,19,0.1),_transparent_34%)]" />
      <div className="absolute inset-x-0 bottom-0 px-6 py-6 sm:px-8 lg:px-12 lg:py-8">
        <div className="mx-auto max-w-4xl">
          

          {carouselEvents.length > 1 ? (
            <div className="mt-4 flex items-center justify-center gap-2">
              {carouselEvents.map((event, index) => (
                <button
                  key={event.id}
                  type="button"
                  aria-label={`Ver slide ${index + 1}`}
                  onClick={() => setActiveIndex(index)}
                  className={`h-2.5 rounded-full transition-all ${
                    index === activeIndex
                      ? 'w-10 bg-[var(--color-primary)]'
                      : 'w-2.5 bg-[rgba(255,255,255,0.46)] hover:bg-[rgba(255,255,255,0.7)]'
                  }`}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
