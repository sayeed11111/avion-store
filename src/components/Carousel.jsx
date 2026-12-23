import { Children, useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from './Icons.jsx'

/*
  Swiper-style slider without extra packages:
  - touch swipe (native scroll-snap), mouse drag, arrow buttons, dots, keyboard
  - optional autoplay that pauses on hover/drag and loops back to the start
  `perView` sets how many slides fit at each width, e.g. { 0: 1.15, 640: 2, 1024: 3 }.
*/
// Width of one slide plus the gap after it.
function stepOf(track, gap) {
  const first = track?.firstElementChild
  return first ? first.getBoundingClientRect().width + gap : 0
}

export default function Carousel({
  children,
  perView = { 0: 1.15, 640: 2, 1024: 3 },
  gap = 20,
  autoplay = 0,
  label = 'Carousel',
  showArrows = true,
  showDots = true,
  className = '',
}) {
  const trackRef = useRef(null)
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 })
  const [view, setView] = useState(1)
  const [page, setPage] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [paused, setPaused] = useState(false)
  const slides = Children.toArray(children)
  const pages = Math.max(1, Math.ceil(slides.length - Math.floor(view) + 1))

  // Work out how many slides are visible for the current width.
  useEffect(() => {
    const node = trackRef.current
    if (!node) return
    const update = () => {
      const width = node.clientWidth
      const steps = Object.keys(perView)
        .map(Number)
        .sort((a, b) => a - b)
      let current = perView[steps[0]]
      steps.forEach((bp) => {
        if (window.innerWidth >= bp) current = perView[bp]
      })
      setView(current)
      node.style.setProperty('--slide-w', `${(width - gap * (Math.ceil(current) - 1)) / current}px`)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(node)
    return () => ro.disconnect()
  }, [perView, gap])

  const onScroll = useCallback(() => {
    const node = trackRef.current
    if (!node) return
    const step = stepOf(node, gap)
    setPage(step ? Math.round(node.scrollLeft / step) : 0)
    setAtStart(node.scrollLeft < 4)
    setAtEnd(node.scrollLeft + node.clientWidth >= node.scrollWidth - 4)
  }, [gap])

  useEffect(() => {
    onScroll()
  }, [onScroll, view, slides.length])

  const goTo = useCallback((index) => {
    const node = trackRef.current
    if (!node) return
    node.scrollTo({ left: index * stepOf(node, gap), behavior: 'smooth' })
  }, [gap])

  const next = useCallback(() => {
    if (atEnd) goTo(0)
    else goTo(page + 1)
  }, [atEnd, page, goTo])

  const prev = () => goTo(Math.max(0, page - 1))

  useEffect(() => {
    if (!autoplay || paused || pages <= 1) return
    const t = setInterval(next, autoplay)
    return () => clearInterval(t)
  }, [autoplay, paused, next, pages])

  // Mouse drag (touch already scrolls natively).
  // Dragging only starts after the mouse really moves, so a normal click on a card
  // or an "Add to bag" button inside a slide still reaches it.
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { active: true, moved: false, x: e.clientX, left: trackRef.current.scrollLeft }
  }
  const onPointerMove = (e) => {
    if (!drag.current.active) return
    const dx = e.clientX - drag.current.x
    if (!drag.current.moved) {
      if (Math.abs(dx) < 6) return
      drag.current.moved = true
      trackRef.current.classList.add('is-dragging')
    }
    trackRef.current.scrollLeft = drag.current.left - dx
  }
  const endDrag = () => {
    if (!drag.current.active) return
    drag.current.active = false
    if (!drag.current.moved) return
    const node = trackRef.current
    node.classList.remove('is-dragging')
    const step = stepOf(node, gap)
    if (step) goTo(Math.round(node.scrollLeft / step))
  }
  // Stop a click from firing on links after a drag.
  const onClickCapture = (e) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      goTo(Math.min(pages - 1, page + 1))
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prev()
    }
  }

  return (
    <div
      className={`carousel ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false)
        endDrag()
      }}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={trackRef}
        className="carousel-track"
        style={{ gap }}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        {slides.map((slide, i) => (
          <div className="carousel-slide" key={i} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
            {slide}
          </div>
        ))}
      </div>

      {(showArrows || showDots) && pages > 1 && (
        <div className="carousel-controls">
          {showDots && (
            <div className="carousel-dots">
              {Array.from({ length: pages }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className={i === Math.min(page, pages - 1) ? 'is-active' : ''}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
          )}
          {showArrows && (
            <div className="carousel-arrows">
              <button type="button" className="icon-btn" onClick={prev} disabled={atStart} aria-label="Previous">
                <ChevronLeft />
              </button>
              <button type="button" className="icon-btn" onClick={next} aria-label="Next">
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
