import { useEffect, useState } from 'react'
import Icon from './ui/Icon'
import { site } from '../lib/site'

export default function WhatsAppFab() {
  const [hidden, setHidden] = useState(true)
  useEffect(() => {
    const on = () => setHidden(window.scrollY < window.innerHeight * 0.8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <a href={site.whatsapp} target="_blank" rel="noopener" aria-label="Falar no WhatsApp" tabIndex={hidden ? -1 : 0}
      className={`fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-[60] grid size-14 place-items-center rounded-full bg-[#25d366] text-[#04140a] shadow-[0_4px_14px_rgb(0_0_0/0.25)]
        transition-[transform,opacity,translate] duration-300 ease-out-expo active:scale-95 ${hidden ? 'pointer-events-none translate-y-5 opacity-0' : ''}`}>
      <Icon name="whatsapp" className="size-7" />
    </a>
  )
}
