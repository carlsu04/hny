import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import backgroundImage from './assets/fireworks.png'
import polaroid01 from './assets/download-polaroid.png'
import polaroid02 from './assets/download (1)-polaroid.png'
import polaroid03 from './assets/download (2)-polaroid.png'
import polaroid04 from './assets/download (3)-polaroid.png'
import polaroid05 from './assets/download (4)-polaroid.png'
import polaroid06 from './assets/download (5)-polaroid.png'
import polaroid07 from './assets/download (6)-polaroid.png'
import polaroid08 from './assets/download (7)-polaroid.png'
import polaroid09 from './assets/download (8)-polaroid.png'
import polaroid10 from './assets/download (9)-polaroid.png'
import polaroid11 from './assets/download (10)-polaroid.png'
import polaroid12 from './assets/download (11)-polaroid.png'
import polaroid13 from './assets/download (12)-polaroid.png'
import polaroid14 from './assets/download (13)-polaroid.png'
import polaroid15 from './assets/download (14)-polaroid.png'
import polaroid16 from './assets/download (15)-polaroid.png'
import './App.css'

const polaroidImages = [
  polaroid01,
  polaroid02,
  polaroid03,
  polaroid04,
  polaroid05,
  polaroid06,
  polaroid07,
  polaroid08,
  polaroid09,
  polaroid10,
  polaroid11,
  polaroid12,
  polaroid13,
  polaroid14,
  polaroid15,
  polaroid16,
]

function App() {
  const flapRef = useRef(null)
  const letterRef = useRef(null)
  const timelineRef = useRef(null)
  const sliderRef = useRef(null)
  const autoScrollRef = useRef(null)

  const dragRef = useRef({
    pointerId: null,
    startX: 0,
    startScrollLeft: 0,
    isDragging: false,
  })

  const letterDragRef = useRef({
    pointerId: null,
    startY: 0,
    startScrollTop: 0,
    isDragging: false,
  })

  const [isCardOpen, setIsCardOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [isLetterDragging, setIsLetterDragging] = useState(false)

  useEffect(() => {
    const letter = letterRef.current
    const flap = flapRef.current

    if (!letter || !flap) {
      return
    }

    const timeline = gsap.timeline({ paused: true })

    gsap.set(letter, {
      y: 0,
      scaleY: 0.18,
      transformOrigin: 'top center',
      zIndex: 10,
      autoAlpha: 0,
    })

    gsap.set(flap, {
      rotationX: 0,
      zIndex: 30,
    })

    timeline
      .to(flap, {
        duration: 0.6,
        rotationX: 180,
        ease: 'power2.inOut',
      })
      .set(flap, {
        zIndex: 10,
      })
      .set(letter, {
        zIndex: 40,
        autoAlpha: 1,
      })
      .to(letter, {
        scaleY: 1,
        duration: 0.7,
        ease: 'power2.out',
      })
      .to(letter, {
        y: () => {
          const bounds = letter.getBoundingClientRect()
          return (
            window.innerHeight / 2 -
            bounds.top -
            bounds.height / 2
          )
        },
        duration: 1.2,
        ease: 'power3.out',
      })

    timelineRef.current = timeline

    return () => {
      timeline.kill()
    }
  }, [])

  // POLAROID AUTO SCROLL
  useEffect(() => {
    const slider = sliderRef.current

    if (
      !slider ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    let animation
    const speed = 20

    function startAutoScroll() {
      const maxScroll = slider.scrollWidth - slider.clientWidth

      if (maxScroll <= 0) return

      const currentPosition = slider.scrollLeft

      const targetPosition =
        currentPosition >= maxScroll - 1
          ? 0
          : currentPosition <= 1
            ? maxScroll
            : currentPosition + (maxScroll - currentPosition) / 2

      const distance = Math.abs(targetPosition - currentPosition)

      animation = gsap.to(slider, {
        scrollLeft: targetPosition,
        duration: distance / speed,
        ease: 'none',
        onComplete: startAutoScroll,
      })

      autoScrollRef.current = animation
    }

    function resumeAutoScroll() {
      animation?.kill()
      startAutoScroll()
    }

    slider.addEventListener('resume-scroll', resumeAutoScroll)

    startAutoScroll()

    return () => {
      slider.removeEventListener('resume-scroll', resumeAutoScroll)
      animation?.kill()
      autoScrollRef.current = null
    }
  }, [])

  // OPEN LETTER
  function openCard() {
    const timeline = timelineRef.current

    if (!timeline) return

    setIsCardOpen(true)

    timeline.eventCallback('onReverseComplete', null)
    timeline.play(0)
  }

  // CLOSE LETTER
  function closeCard() {
    const timeline = timelineRef.current

    if (!timeline) return

    // Keep the paper visible while it slides back inside.
    timeline.eventCallback('onReverseComplete', () => {
      setIsCardOpen(false)
    })

    timeline.reverse()
  }

  // START LETTER DRAG
  function startLetterDrag(event) {
    if (event.pointerType !== 'mouse' || event.button !== 0) {
      return
    }

    if (
      event.target instanceof Element &&
      event.target.closest('.close')
    ) {
      return
    }

    const letter = letterRef.current

    if (!letter || letter.scrollHeight <= letter.clientHeight) {
      return
    }

    event.preventDefault()

    letterDragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startScrollTop: letter.scrollTop,
      isDragging: true,
    }

    letter.setPointerCapture(event.pointerId)
    setIsLetterDragging(true)
  }

  // MOVE LETTER BY DRAG
  function moveLetterByDrag(event) {
    const drag = letterDragRef.current
    const letter = letterRef.current

    if (
      !drag.isDragging ||
      drag.pointerId !== event.pointerId ||
      !letter
    ) {
      return
    }

    event.preventDefault()

    letter.scrollTop =
      drag.startScrollTop - (event.clientY - drag.startY)
  }

  // STOP LETTER DRAG
  function stopLetterDrag(event) {
    const drag = letterDragRef.current
    const letter = letterRef.current

    if (!drag.isDragging || drag.pointerId !== event.pointerId) {
      return
    }

    letterDragRef.current.isDragging = false
    setIsLetterDragging(false)

    if (letter?.hasPointerCapture(event.pointerId)) {
      letter.releasePointerCapture(event.pointerId)
    }
  }

  // START POLAROID DRAG
  function startSliderDrag(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return
    }

    const slider = sliderRef.current

    if (!slider) return

    event.preventDefault()

    autoScrollRef.current?.kill()

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: slider.scrollLeft,
      isDragging: true,
    }

    slider.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }

  // MOVE POLAROID SLIDER
  function moveSliderByDrag(event) {
    const drag = dragRef.current
    const slider = sliderRef.current

    if (
      !drag.isDragging ||
      drag.pointerId !== event.pointerId ||
      !slider
    ) {
      return
    }

    event.preventDefault()

    slider.scrollLeft =
      drag.startScrollLeft - (event.clientX - drag.startX)
  }

  // STOP POLAROID DRAG
  function stopSliderDrag(event) {
    const drag = dragRef.current
    const slider = sliderRef.current

    if (!drag.isDragging || drag.pointerId !== event.pointerId) {
      return
    }

    dragRef.current.isDragging = false
    setIsDragging(false)

    if (slider?.hasPointerCapture(event.pointerId)) {
      slider.releasePointerCapture(event.pointerId)
    }

    slider?.dispatchEvent(new Event('resume-scroll'))
  }

  return (
    <>
      {/* BACKGROUND */}
      <img
        className="background-image"
        src={backgroundImage}
        alt=""
        aria-hidden="true"
      />

      {/* NEW YEAR HEADER */}
      <header className="new-year-banner">
        <h1 className="greeting">HAPPY NEW YEAR, LOVE!</h1>

        <p className="subheading">
          To the best person of my 2026, I have something for you.
        </p>
      </header>

      <main className="card-container">
        <div className="content">

          {/* ENVELOPE */}
          <button
            className="envelope"
            type="button"
            aria-label="Open the letter"
            aria-expanded={isCardOpen}
            aria-controls="letter-card"
            disabled={isCardOpen}
            onClick={openCard}
          >
            <div
              className="flap"
              ref={flapRef}
              aria-hidden="true"
            />
          </button>

          {/* LETTER */}
          <div
            className={`letter${isCardOpen ? ' is-open' : ''}${isLetterDragging ? ' is-dragging' : ''}`}
            id="letter-card"
            ref={letterRef}
            aria-hidden={!isCardOpen}
            onPointerDown={startLetterDrag}
            onPointerMove={moveLetterByDrag}
            onPointerUp={stopLetterDrag}
            onPointerCancel={stopLetterDrag}
            onLostPointerCapture={stopLetterDrag}
          >
            <div className="body">

              {/* CLOSE BUTTON */}
              {isCardOpen && (
                <button
                  className="close"
                  type="button"
                  aria-label="Close the letter"
                  onClick={closeCard}
                >
                  x
                </button>
              )}

              {/* LETTER MESSAGE */}
              <div className="message">

                <p className="no-indent">
                  To the most unexpected person of my 2026,
                </p>

                <p className="indented">
                  Hi, Baby! ultihan na kita agad, HAHAHAHAHA. I am so
                  grateful to have met you this year!!!! I still can't
                  believe all of those butterfly effects that led us to
                  each other. This is my first time to celebrate Christmas
                  and New Year with a person that I fell in love with,
                  and just like I always say. Sobrang daming first times,
                  100th times and a thousandth times pa tayong mararanasan
                  together. I am really grateful to have finally meet you,
                  a person in which I found love, care, life, and joy with.
                  You're the best thing that happened in my 2026. Turns out,
                  ang dami nating pagbusok na pinagdaanan mag isa, and turns
                  out. Nanonood pala si God sating dalawa. And sobrang saya
                  ko kasi sa isa't isa niya tayo binigay.
                </p>

                <p className="indented">
                  All of these memories, nakakatulala nalang na isipin na
                  may kasama na ako sa bawat pictures. At sobrang nakaka
                  bless kasi tingnan mo yung binigay sakin na kasama ko sa
                  bawat pictures. Ikaw babe! I love you so much baby. Ikaw
                  yung bumuo ng saya sa bawat picture ko, ikaw piece na
                  hindi ko ineexpect sa 2026 ko, at sa pagpasok ng 2027,
                  ikaw yung taong patuloy na bumubuo ng puso ko, humuhulma
                  sa pagkatao ko, at nagpaparamdam sakin na hindi ako nag
                  iisa. Here's to more years of joy, prosperity, happiness,
                  and love with you!
                </p>

                <p className="no-indent">
                  "Hi Bea, Nice to meet you."
                </p>

                <p className="no-indent">
                  Happy New Year, Babe! Mahal na mahal kita palagi!
                </p>

              </div>
            </div>
          </div>
        </div>

        {/* POLAROID GALLERY */}
        <section
          className="polaroid-gallery"
          aria-label="Polaroid photos"
        >
          <div
            className={`polaroid-slider${isDragging ? ' is-dragging' : ''}`}
            ref={sliderRef}
            tabIndex={0}
            aria-label="Polaroid photos, horizontally scrollable"
            onPointerDown={startSliderDrag}
            onPointerMove={moveSliderByDrag}
            onPointerUp={stopSliderDrag}
            onPointerCancel={stopSliderDrag}
            onLostPointerCapture={stopSliderDrag}
          >
            <div className="polaroid-track">

              {/* ORIGINAL POLAROID PHOTOS */}
              <div className="polaroid-group">
                {polaroidImages.map((src, index) => (
                  <div className="polaroid-slide" key={src}>
                    <img
                      src={src}
                      alt={`Polaroid photo ${index + 1}`}
                      loading="lazy"
                      draggable={false}
                    />
                  </div>
                ))}
              </div>

              {/* DUPLICATE PHOTOS FOR CONTINUOUS SCROLLING */}
              <div className="polaroid-group" aria-hidden="true">
                {polaroidImages.map((src) => (
                  <div
                    className="polaroid-slide"
                    key={`clone-${src}`}
                  >
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
                      draggable={false}
                    />
                  </div>
                ))}
              </div>

            </div>
          </div>
        </section>
      </main>
    </>
  )
}

export default App