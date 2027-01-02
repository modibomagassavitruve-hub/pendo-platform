import React from 'react';
import { giantSize } from './motion';

/* En-tête de rubrique « photo pleine page », même construction que les couvertures Instagram 2027 :
   petit titre en haut, mot géant derrière les immeubles (ciel retiré), phrase en bas sur la photo assombrie.
   Le crédit de la photo est écrit sous l'image, jamais dessus. */
export default function PhotoHead({ photo, kicker, titleA, titleB, giant, sub, children, id }) {
  return (
    <figure className="pendo-photohead-wrap">
      <section className="pendo-photohead" aria-labelledby={id}>
        <img className="pendo-photohead-img" src={photo.src} alt="" style={{ objectPosition: photo.cadre }} />
        <span className="pendo-giant pendo-photohead-giant" aria-hidden="true" style={{ top: `${photo.mot}%`, fontSize: giantSize(giant, photo.taille || 80, 420) }}>{giant}</span>
        <img className="pendo-photohead-img pendo-photohead-front" src={photo.devant} alt="" style={{ objectPosition: photo.cadre }} />
        <span className="pendo-photohead-veil" aria-hidden="true" />
        <div className="pendo-photohead-top">
          {kicker && <p className="pendo-photohead-kicker">{kicker}</p>}
        </div>
        <div className="pendo-photohead-bottom">
          <div>
            <h1 id={id} className="pendo-photohead-title">{titleA} <em>{titleB}</em></h1>
            {sub && <p className="pendo-photohead-sub">{sub}</p>}
          </div>
          {children}
        </div>
      </section>
      {photo.credit && <figcaption className="pendo-photohead-credit">Photo : {photo.credit}</figcaption>}
    </figure>
  );
}
