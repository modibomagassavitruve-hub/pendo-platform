import { CONTACT_EMAIL as M } from '../../config';
// Textes juridiques. À relire à chaque changement de prestataire, de données collectées ou de statut (site payant, publicité, société).
const pages = {
  mentions: {
    title: 'Mentions légales',
    sections: [
      { h: 'Éditeur', p: ["PENDO est édité à titre non professionnel par un particulier résidant en France, qui a choisi de préserver son anonymat, comme le permet l'article 1er-1 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique.", `Contact : ${M}`] },
      { h: 'Hébergeur', p: ['Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis. Site : vercel.com'] },
      { h: 'Contenus et marques', p: ["Le nom PENDO, son logo, ses textes et son code sont protégés. Les articles, cours, photos et marques cités appartiennent à leurs propriétaires ; la source est indiquée à côté de chaque donnée."] },
      { h: 'Signaler un contenu', p: [`Pour signaler un contenu illicite, une erreur ou demander un droit de réponse, écrivez à ${M} en précisant l'adresse de la page et le motif.`] },
    ],
  },
  confidentialite: {
    title: 'Politique de confidentialité',
    intro: 'PENDO ne vend pas vos données et n\'affiche pas de publicité.',
    sections: [
      { h: 'Qui est responsable', p: [`L'éditeur de PENDO, un particulier résidant en France. Pour toute question sur vos données : ${M}`] },
      { h: 'Ce que nous enregistrons', list: [
        'Compte : nom, adresse e-mail, mot de passe (jamais en clair), préférences. Le téléphone et le pays demandés à l\'inscription sont facultatifs et ne sont pas conservés.',
        'Portefeuille fictif, alertes de prix et notifications liés à votre compte.',
        'Messages publiés sur le forum et le chat, avec votre nom. Ils sont visibles par les autres visiteurs.',
        'Avis envoyés avec « Donner mon avis » : message, page concernée, type de navigateur et, si vous l\'indiquez, votre e-mail.',
        'Demandes de nouveau mot de passe.',
      ] },
      { h: 'Pourquoi, et sur quelle base', list: [
        'Faire fonctionner votre compte, votre portefeuille fictif, le forum et le chat : exécution des conditions d\'utilisation.',
        'Lire vos avis, corriger le site et le protéger contre les abus : intérêt légitime de l\'éditeur.',
      ] },
      { h: 'Combien de temps', p: ["Les données du compte sont gardées jusqu'à ce que vous demandiez leur suppression. Un lien de nouveau mot de passe n'est valable qu'une heure. Vos avis sont supprimés sur demande. Si votre compte est supprimé, vos messages publics peuvent rester en ligne ; demandez aussi leur suppression si vous le souhaitez."] },
      { h: 'Qui y a accès', p: ['L\'éditeur, et les prestataires nécessaires au service :'], list: [
        'Vercel (États-Unis) : hébergement. Il traite votre adresse IP pour servir et protéger le site.',
        'Supabase : base de données, installée à Francfort, en Allemagne.',
        'Resend (États-Unis) : envoi des e-mails de nouveau mot de passe.',
      ] },
      { h: 'Services affichés dans les pages', p: ['Votre navigateur se connecte directement à certains services, qui reçoivent alors votre adresse IP et appliquent leurs propres règles :'], list: [
        'TradingView : bandeau de cours et graphiques.',
        'Google : polices de caractères et, dans certaines langues, traduction des articles.',
        'QuickChart et QR Code Crafter : seulement si vous ouvrez un graphique en image ou le QR code.',
      ] },
      { h: 'Transferts hors d\'Europe', p: ['Certains de ces prestataires sont établis aux États-Unis. Les transferts reposent sur les garanties prévues dans leurs contrats. Vous pouvez nous demander plus de détails.'] },
      { h: 'Cookies et stockage', p: ['PENDO ne dépose pas de cookie publicitaire. Votre navigateur garde votre jeton de connexion (24 heures), votre langue, vos favoris, vos alertes de graphique et des traductions déjà faites. Vous pouvez tout effacer dans les réglages du navigateur. TradingView peut utiliser ses propres cookies.'] },
      { h: 'Vos droits', p: [`Vous pouvez demander l'accès à vos données, leur correction, leur suppression, leur copie, la limitation de leur usage, ou vous y opposer. Écrivez à ${M} depuis l'adresse de votre compte ; nous répondons sous un mois.`, 'Si la réponse ne vous convient pas, vous pouvez saisir la CNIL (cnil.fr).'] },
    ],
  },
  conditions: {
    title: 'Conditions d\'utilisation',
    intro: 'En utilisant PENDO, vous acceptez ces conditions.',
    sections: [
      { h: 'Le service', p: ['PENDO est un site gratuit, en version bêta, qui rassemble des informations sur les marchés financiers et l\'économie en Afrique. Il peut changer, être interrompu ou contenir des erreurs.'] },
      { h: 'Pas de conseil en investissement', p: ['Les cours, articles, scores, alertes et opportunités sont donnés pour information. Ils ne sont ni un conseil en investissement, ni une recommandation d\'achat ou de vente. Investir comporte un risque de perte. Vérifiez chaque information à sa source et consultez un professionnel agréé avant de décider.', 'PENDO ne reçoit pas d\'argent, ne transmet pas d\'ordres de bourse et ne vend aucun placement. Les liens vers des projets ou des appels d\'offres ne sont pas des garanties.'] },
      { h: 'Les données', p: ['Les cours proviennent de sources publiques. Selon les marchés, ils sont en direct, différés ou de clôture. La date ou le délai est indiqué. Ils peuvent être incomplets ou erronés, et seules les publications officielles des bourses font foi.'] },
      { h: 'Le portefeuille est fictif', p: ['Le portefeuille sert à s\'entraîner. Son argent n\'existe pas et ses résultats ne présagent pas de gains réels.'] },
      { h: 'Votre compte', p: ['Le compte est réservé aux personnes d\'au moins 15 ans. Donnez une adresse e-mail valable, gardez votre mot de passe secret et n\'utilisez pas le compte d\'une autre personne.'] },
      { h: 'Forum et chat', p: ['Vous restez responsable de vos messages. Sont interdits : les propos haineux, menaçants ou diffamatoires, les arnaques, la publicité non sollicitée, les fausses informations destinées à faire bouger un cours, et les données personnelles d\'autrui. Un message ou un compte qui ne respecte pas ces règles peut être supprimé.'] },
      { h: 'Usage du site', p: ['Vous pouvez consulter et partager les pages pour votre usage personnel. L\'extraction automatique, la revente des données et les tentatives d\'intrusion sont interdites.', 'Certaines données viennent de l\'API FRED®. En utilisant PENDO, vous acceptez aussi ses conditions : fred.stlouisfed.org/docs/api/terms_of_use.html'] },
      { h: 'Responsabilité', p: ['L\'éditeur fait de son mieux pour fournir des informations exactes, sans pouvoir le garantir. Dans les limites permises par la loi, il ne répond pas des pertes liées à une décision prise à partir du site.'] },
      { h: 'Droit applicable', p: ['Ces conditions sont soumises au droit français, sans priver les consommateurs de la protection de la loi de leur pays. En cas de désaccord, écrivez-nous d\'abord.', `Contact : ${M}`] },
    ],
  },
};
export default pages;
