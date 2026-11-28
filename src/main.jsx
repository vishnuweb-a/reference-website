import React, { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Accordion, Dialog, Slot } from 'radix-ui'
import { cva } from 'class-variance-authority'
import { ArrowDown, ArrowLeft, ArrowUp, ArrowRight, ArrowUpRight, Camera, Menu, Plus, X } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '@fontsource-variable/dm-sans'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import './style.css'
import { BookingDialog } from './BookingDialog.jsx'

gsap.registerPlugin(ScrollTrigger)

const instagram = 'https://www.instagram.com/samvedna.therapy/'
const media = name => import.meta.env.BASE_URL + 'media/' + name + '.webp'
const logo = import.meta.env.BASE_URL + 'logo.jpg'
const navigation = [['The centre', '#about'], ['Consultations', '#consultations'], ['The space', '#space'], ['FAQ', '#faq']]
const gallery = [
  { file: 'consultation', title: 'Consultation room', alt: 'Two chairs by a sunlit window in Samvedna’s consultation room' },
  { file: 'reception', title: 'Reception', alt: 'Samvedna’s reception desk and waiting area' },
  { file: 'studio', title: 'Inside the centre', alt: 'Inside the centre, with a colourful mountain mural and bookshelves' },
  { file: 'signage', title: 'Samvedna signage', alt: 'Samvedna Psychological & Counselling Centre sign' },
]
const questions = [
  ['How do I enquire about a consultation?', 'Send a message to @samvedna.therapy on Instagram. You can ask about availability and how to arrange a first appointment.'],
  ['Can I ask questions before booking?', 'Yes. You can ask the centre about fees, session length, available formats and anything you would like to know before booking.'],
  ['Where can I find the address?', 'Message the centre on Instagram to confirm the address and directions before travelling.'],
  ['What should I include in my first message?', 'A brief note asking about a first consultation is enough to start. You can keep personal information for a conversation with the centre.'],
]
const buttonClass = cva('pill inline-flex items-center justify-center gap-3', {
  variants: { variant: { primary: 'pill-primary', outline: 'pill-outline', green: 'pill-green' } },
  defaultVariants: { variant: 'primary' },
})

function Button({ asChild, variant, ...props }) {
  const Component = asChild ? Slot.Root : 'button'
  return <Component className={buttonClass({ variant })} {...props} />
}

function Brand() {
  return <a href="#top" className="brand" aria-label="Samvedna home"><img src={logo} alt="" className="brand-mark" /><span>samvedna</span></a>
}

// Once per tab session; add ?splash to the URL to replay it.
function shouldSplash() {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    return new URLSearchParams(location.search).has('splash') || !sessionStorage.getItem('samvedna-splash')
  } catch { return false }
}

function App() {
  const page = useRef(null)
  const [menu, setMenu] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [splash, setSplash] = useState(shouldSplash)
  const closeGallery = useRef(null)
  const [booking, setBooking] = useState(false)
  const bookingReturn = useRef(null)
  const bookingFromMenu = useRef(false)
  const menuButton = useRef(null)

  function openBooking(event) {
    bookingReturn.current = event.currentTarget
    setBooking(true)
  }

  useLayoutEffect(() => {
    const root = document.documentElement
    const overflow = root.style.overflow
    const finish = () => { clearTimeout(safety); root.style.overflow = overflow; setSplash(false) }
    let safety
    if (splash) {
      try { sessionStorage.setItem('samvedna-splash', '1') } catch {}
      root.style.overflow = 'hidden'
      safety = setTimeout(finish, 3000) // never let the overlay block the page
    }
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline()
      let open = 0
      try {
        if (splash) {
          open = .95
          tl.from('.splash-mark', { y: 8, autoAlpha: 0, duration: .45, ease: 'power2.out' })
            .from('.splash-word, .splash-name', { autoAlpha: 0, duration: .4, stagger: .1, ease: 'power2.out' }, .2)
            .to('.splash', { autoAlpha: 0, duration: .45, ease: 'power1.inOut', onComplete: finish }, open)
        }
        tl.from('.hero-copy > *', { y: 25, opacity: 0, duration: .85, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity' }, open)
          .from('.hero-image img', { scale: 1.07, duration: 1.5, ease: 'power3.out', clearProps: 'transform' }, open)
      } catch { finish() }
      gsap.utils.toArray('[data-reveal]').forEach(element => {
        gsap.from(element, {
          y: 22,
          opacity: .25,
          duration: .8,
          ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 94%', once: true },
          clearProps: 'transform,opacity',
        })
      })
    }, page)
    return () => { clearTimeout(safety); root.style.overflow = overflow; motion.revert() }
  }, [])

  function movePhoto(direction) {
    setPhoto(index => (index + direction + gallery.length) % gallery.length)
  }

  return <div ref={page} id="top">
    {splash && <div className="splash" aria-hidden="true">
      <img src={logo} alt="" className="brand-mark splash-mark" />
      <span className="splash-word">samvedna</span>
      <span className="splash-name">Psychological & Counselling Centre</span>
    </div>}
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="dark">
      <header className="shell topbar flex items-center justify-between gap-6">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">{navigation.map(([name, url]) => <a key={url} href={url}>{name}</a>)}</nav>
        <div className="header-actions">
          <a className="header-contact" href="#contact">Get in touch <ArrowDown size={16} aria-hidden="true" /></a>
          <Button onClick={openBooking}>Book a consultation</Button>
        </div>
        <div className="mobile-book"><Button onClick={openBooking}>Book</Button></div>
        <Dialog.Root open={menu} onOpenChange={setMenu}>
          <Dialog.Trigger asChild><button ref={menuButton} className="mobile-toggle" aria-label="Open navigation"><Menu /></button></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="overlay" />
            {/* Booking opens only once the menu has fully closed, so the two dialogs never compete for focus. */}
            <Dialog.Content className="mobile-menu" onCloseAutoFocus={event => {
              if (!bookingFromMenu.current) return
              event.preventDefault()
              bookingFromMenu.current = false
              bookingReturn.current = menuButton.current
              setBooking(true)
            }}>
              <div className="flex items-center justify-between"><Dialog.Title>Explore Samvedna</Dialog.Title><Dialog.Close className="icon-button" aria-label="Close navigation"><X /></Dialog.Close></div>
              <Dialog.Description className="sr-only">Links to sections of this website.</Dialog.Description>
              <nav aria-label="Mobile navigation">{[...navigation, ['Get in touch', '#contact']].map(([name, url]) => <a key={url} href={url} onClick={() => setMenu(false)}>{name}<ArrowRight size={18} aria-hidden="true" /></a>)}</nav>
              <Button variant="green" onClick={() => { bookingFromMenu.current = true; setMenu(false) }}>Book a consultation</Button>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </header>
      <main id="main">
        <section className="shell hero">
          <div className="hero-copy">
            <p className="eyebrow"><span /> Psychological & Counselling Centre</p>
            <h1>A little room<br />to <em>feel heard.</em></h1>
            <p className="hero-description">A space to talk through what’s on your mind and explore what taking the next step could look like.</p>
            <div className="hero-actions flex flex-wrap items-center gap-5"><Button asChild><a href="#contact">Enquire about a session <ArrowDown size={18} aria-hidden="true" /></a></Button><a className="quiet-link" href="#about">Explore the centre <ArrowDown size={15} /></a></div>
          </div>
          <figure className="hero-figure">
            <div className="hero-image"><img src={media('consultation')} alt={gallery[0].alt} width="1080" height="807" fetchPriority="high" /></div>
            <figcaption><span>Inside Samvedna</span><span>Consultation room</span></figcaption>
          </figure>
        </section>

        <section id="about" className="about section">
          <div className="shell editorial" data-reveal>
            <div><p className="eyebrow"><span /> About Samvedna</p><img className="about-portrait" src={media('doctor')} alt="Portrait of the doctor at Samvedna" width="800" height="800" loading="lazy" /></div>
            <div><h2>Start with what’s<br /><em>on your mind.</em></h2><p>Samvedna is a psychological and counselling centre. If you’re considering a consultation, you can start by asking about the process and finding out what to expect.</p></div>
          </div>
        </section>

        <section id="consultations" className="section consultations">
          <div className="shell editorial">
            <div data-reveal><p className="eyebrow"><span /> Consultations</p><h2>Your first<br /><em>step.</em></h2><p>Take a moment to find out what you need before arranging a visit.</p>
              <div className="consult-actions"><Button variant="green" onClick={openBooking}>Book a consultation</Button><Button asChild variant="outline"><a href={instagram} target="_blank" rel="noopener noreferrer">Enquire on Instagram<ArrowUpRight size={18} aria-hidden="true" /></a></Button></div></div>
            <ol className="steps" data-reveal>
              <li><span>01</span><div><h3>Reach out</h3><p>Send the centre a short message asking about a consultation.</p></div></li>
              <li><span>02</span><div><h3>Ask what you need to know</h3><p>Check fees, availability and what to expect at your first appointment.</p></div></li>
              <li><span>03</span><div><h3>Arrange a time</h3><p>Confirm your appointment details directly with the centre.</p></div></li>
            </ol>
          </div>
        </section>

        <section id="space" className="section space">
          <div className="shell">
            <div className="space-heading" data-reveal><div><p className="eyebrow"><span /> The space</p><h2>Inside <em>Samvedna.</em></h2></div><p>Take a look around before your first visit.</p></div>
            <Dialog.Root open={photo !== null} onOpenChange={open => { if (!open) setPhoto(null) }}>
              <div className="gallery" data-reveal>{gallery.map((item, index) => <button className="gallery-tile" key={item.file} onClick={event => { closeGallery.current = event.currentTarget; setPhoto(index) }} aria-label={'View ' + item.title.toLowerCase()}><img loading="lazy" src={media(item.file)} alt={item.alt} /><span>{item.title}<ArrowUpRight size={17} /></span></button>)}</div>
              <Dialog.Portal><Dialog.Overlay className="overlay" />
                {photo !== null && <Dialog.Content className="lightbox" onCloseAutoFocus={event => { event.preventDefault(); closeGallery.current?.focus() }} onKeyDown={event => { if (event.key === 'ArrowLeft') movePhoto(-1); if (event.key === 'ArrowRight') movePhoto(1) }}>
                  <div className="flex items-center justify-between gap-3"><Dialog.Title aria-live="polite">{gallery[photo].title}</Dialog.Title><Dialog.Close className="icon-button" aria-label="Close photo"><X /></Dialog.Close></div>
                  <Dialog.Description className="sr-only">Use the left and right arrow keys to browse photographs.</Dialog.Description>
                  <img src={media(gallery[photo].file)} alt={gallery[photo].alt} />
                  <div className="flex items-center justify-between"><button className="icon-button" onClick={() => movePhoto(-1)} aria-label="Previous photo"><ArrowLeft /></button><span>{photo + 1} / {gallery.length}</span><button className="icon-button" onClick={() => movePhoto(1)} aria-label="Next photo"><ArrowRight /></button></div>
                </Dialog.Content>}
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </section>

        <section id="faq" className="section faq">
          <div className="shell editorial"><div data-reveal><p className="eyebrow"><span /> FAQ</p><h2>Before you<br /><em>book.</em></h2></div>
          <Accordion.Root type="single" collapsible data-reveal>{questions.map(([question, answer]) => <Accordion.Item key={question} value={question} className="faq-item"><Accordion.Header><Accordion.Trigger className="faq-trigger">{question}<Plus aria-hidden="true" size={22} /></Accordion.Trigger></Accordion.Header><Accordion.Content className="faq-content"><p>{answer}</p></Accordion.Content></Accordion.Item>)}</Accordion.Root></div>
        </section>

        <section id="contact" className="section contact">
          <div className="shell editorial" data-reveal><div><p className="eyebrow"><span /> Get in touch</p><h2>Let’s start with<br /><em>a conversation.</em></h2></div><div><p>Message Samvedna to ask about a first consultation, check availability or find out how to visit the centre.</p><div className="consult-actions"><Button onClick={openBooking}>Book a consultation</Button><Button asChild variant="outline"><a href={instagram} target="_blank" rel="noopener noreferrer">Message on Instagram<ArrowUpRight size={18} aria-hidden="true" /></a></Button></div><span className="handle">@samvedna.therapy</span></div></div>
        </section>
      </main>
      <BookingDialog open={booking} onOpenChange={setBooking} onCloseAutoFocus={event => { event.preventDefault(); bookingReturn.current?.focus() }} />
      <footer className="shell footer"><div><Brand /><p>Psychological & Counselling Centre</p></div><a href={instagram} target="_blank" rel="noopener noreferrer" className="quiet-link"><Camera size={18} /> Instagram <ArrowUpRight size={15} /></a><a href="#top" className="quiet-link">Back to top <ArrowUp size={15} aria-hidden="true" /></a></footer>
    </div>
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
