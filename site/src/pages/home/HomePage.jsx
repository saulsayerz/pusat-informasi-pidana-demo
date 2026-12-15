import { useLayoutEffect, useRef } from 'react'
import { Search } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Input from '../../components/Input.jsx'
import HomeCollections from './HomeCollections.jsx'
import FacadeArtwork from './FacadeArtwork.jsx'
import { routeHref } from '../../routes.js'
import './home.css'

function HomeSearch() {
  function searchRegulations(event) {
    event.preventDefault()
    const query = String(new FormData(event.currentTarget).get('q') || '').trim()
    window.location.hash = routeHref(['peraturan'], query ? { q: query } : undefined).slice(1)
  }

  return (
    <form className="home-search-form" role="search" onSubmit={searchRegulations}>
      <label className="home-search-label" htmlFor="home-regulation-query">Cari peraturan</label>
      <div className="home-search-field">
        <Search className="home-search-icon" aria-hidden="true" />
        <Input
          className="home-search-input"
          id="home-regulation-query"
          name="q"
          type="search"
          placeholder="Nama, nomor, atau topik"
          autoComplete="off"
          enterKeyHint="search"
          spellCheck={false}
        />
        <Button type="submit" className="home-search-button">Cari</Button>
      </div>
    </form>
  )
}

export default function HomePage() {
  const heroRef = useRef(null)

  useLayoutEffect(() => {
    const header = document.getElementById('main-content')?.previousElementSibling
    if (!header) return
    const updateHeaderHeight = () => {
      heroRef.current?.style.setProperty('--home-navbar-height', `${header.getBoundingClientRect().height}px`)
    }
    updateHeaderHeight()
    const observer = new ResizeObserver(updateHeaderHeight)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  return (
    <>
    <div ref={heroRef} className="home-page">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-copy">
          <h1 id="home-title" className="home-title">Temukan peraturan pidana</h1>
          <p className="home-description">Telusuri peraturan dan contoh dokumen dalam demo tender ini.</p>
          <HomeSearch />
          <nav className="home-shortcuts" aria-label="Peraturan untuk mulai dibaca">
            <a href={routeHref(['kuhp'])}>KUHP</a>
            <span aria-hidden="true" />
            <a href={routeHref(['kuhap'])}>KUHAP</a>
          </nav>
        </div>
        <FacadeArtwork />
      </section>
      <div className="home-pixel-transition" aria-hidden="true" />
    </div>
    <HomeCollections />
    </>
  )
}
