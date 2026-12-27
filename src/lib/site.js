const WA_MSG = 'Olá, Orbital Film! Gostaria de um orçamento.'

export const site = {
  name: 'Orbital Film',
  phone: '(19) 99533-7227',
  whatsapp: `https://wa.me/5519995337227?text=${encodeURIComponent(WA_MSG)}`,
  tel: 'tel:+5519995337227',
  instagram: 'https://www.instagram.com/orbital_film_oficial/',
  instagramHandle: '@orbital_film_oficial',
  address: 'R. Casemiro de Abreu, 1198',
  addressLine2: 'Jardim Amanda · Hortolândia – SP · 13188-120',
  googlePhotos: 'https://www.google.com/maps/search/Insulfilm+Orbital+Film+Hortol%C3%A2ndia',
  googleReviews: 'https://www.google.com/maps/search/Insulfilm+Orbital+Film+Hortol%C3%A2ndia',
  mapsPlace:
    'https://www.google.com/maps/search/?api=1&query=Insulfilm+Orbital+Film+R.+Casemiro+de+Abreu+1198+Hortol%C3%A2ndia',
  mapsRoute:
    'https://www.google.com/maps/dir/?api=1&destination=R.+Casemiro+de+Abreu+1198+Hortol%C3%A2ndia+SP',
  mapsEmbed:
    'https://www.google.com/maps?q=Insulfilm+Orbital+Film,+R.+Casemiro+de+Abreu,+1198,+Hortol%C3%A2ndia+-+SP&z=16&output=embed',
}

/** Link de WhatsApp com mensagem pronta (ex.: nome do serviço). */
export const waLink = (text) => `https://wa.me/5519995337227?text=${encodeURIComponent(text)}`

export const navLinks = [
  { href: '#peliculas', label: 'Películas' },
  { href: '#servicos', label: 'Serviços' },
  { href: '#trabalhos', label: 'Trabalhos' },
  { href: '#instagram', label: 'Instagram' },
  { href: '#avaliacoes', label: 'Avaliações' },
  { href: '#contato', label: 'Contato' },
]
