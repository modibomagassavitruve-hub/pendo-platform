/* Design 2027 (posts « photo pleine page ») : une vraie photo de la ville de chaque bourse,
   le code de la bourse en géant derrière les immeubles (ciel retiré).
   Licences libres seulement (domaine public, CC0, CC BY) ; crédit écrit sous la photo, jamais sur l'image. */
export const CITY_PHOTOS = {
  jse: {
    src: '/da/villes/jse.webp', devant: '/da/villes/jse_devant.webp', cadre: '50% 8%', mot: 33,
    credit: 'Johannesburg, pont Nelson-Mandela · austinevan (Flickr), CC BY 2.0 (recadrée, ciel retiré)',
  },
  brvm: {
    src: '/da/villes/brvm.webp', devant: '/da/villes/brvm_devant.webp', cadre: '50% 0%', mot: 21, taille: 46,
    credit: 'Abidjan, le Plateau depuis le pont Alassane-Ouattara · Edison McCullen, CC BY 4.0 (recadrée, ciel retiré)',
  },
};
export const cityPhotoFor = (id) => CITY_PHOTOS[id] || null;
