import logo from '../assets/logo-orbital-film.png'

export default function Footer() {
  return (
    <footer className="border-t border-white/15 bg-ink pb-[calc(2rem+env(safe-area-inset-bottom))] pt-8 text-[0.95rem] text-white/65">
      <div className="wrap flex flex-wrap items-center justify-between gap-5">
        <img src={logo} alt="Orbital Film" width="720" height="240" className="h-10 w-auto" />
        <span>© {new Date().getFullYear()} Insulfilm Orbital Film · Hortolândia – SP</span>
        <span>Películas · Envelopamento · Acabamento automotivo</span>
      </div>
    </footer>
  )
}
