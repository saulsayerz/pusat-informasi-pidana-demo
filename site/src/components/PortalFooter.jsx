import skyline from '../assets/images/footer-panorama-v2.webp'
import { routeHref } from '../routes.js'
import './portal-footer.css'

const explore = [
  ['peraturan', 'Peraturan'],
  ['data', 'Data Pidana'],
  ['peta-relevansi', 'Peta Hukum'],
]

const guides = [
  ['panduan', 'Panduan Demo'],
  ['jadwal', 'Jadwal & Uji'],
]

export default function PortalFooter({ className = '' }) {
  return (
    <footer className={`portal-footer ${className}`}>
      <div className="portal-footer-content">
        <section aria-labelledby="footer-explore">
          <h2 id="footer-explore">Jelajahi</h2>
          <ul>{explore.map(([path, label]) => <li key={path}><a href={routeHref([path])}>{label}</a></li>)}</ul>
        </section>
        <section aria-labelledby="footer-guides">
          <h2 id="footer-guides">Panduan Demo</h2>
          <ul>{guides.map(([path, label]) => <li key={path}><a href={routeHref([path])}>{label}</a></li>)}</ul>
        </section>
        <section aria-labelledby="footer-about">
          <h2 id="footer-about">Tentang</h2>
          <ul><li><a href={routeHref(['tentang'])}>Pusat Informasi Pidana</a></li></ul>
          <p>Prototipe independen untuk demonstrasi tender.</p>
        </section>
      </div>
      <div className="portal-footer-skyline" aria-hidden="true"><img src={skyline} width={2172} height={310} loading="lazy" decoding="async" alt="" /></div>
    </footer>
  )
}
