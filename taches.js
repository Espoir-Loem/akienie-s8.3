/**
 * Tableau de tâches (Kanban) — Akieni Academy (Semaine 8)
 *
 * Niveau S8 : le seul DOM autorisé est le pont {@link afficher} et les
 * handlers inline (onclick, ondragstart, ondrop...). Pas de
 * addEventListener, createElement ni classList (semaine 10).
 */

/**
 * Le pont JS -> page (à recopier tel quel chaque semaine S7 à S9).
 * {@link afficher} ajoute du HTML dans #sortie : c'est notre seule
 * porte vers le document en S8.
 * @type {HTMLElement}
 */
const sortie = document.querySelector("#sortie");

/**
 * Ajoute une portion de HTML à la fin du plateau #sortie.
 * @param {string} html - Fragment HTML à insérer (gabarit littéral).
 * @returns {void}
 */
function afficher(html) {
  sortie.innerHTML += html;
}

/**
 * Liste des tâches du plateau.
 *
 * Chaque tâche est un objet : `{ id, titre, priorite, statut }` avec
 * `statut` : `"a-faire" | "en-cours" | "terminee"`.
 * @type {Array<{id: number, titre: string, priorite: string, statut: string}>}
 */
let taches = [
  { id: 1, titre: "Revoir les objets et les tableaux en JS", priorite: "haute",   statut: "a-faire"  },
  { id: 2, titre: "S'entraîner avec map, filter et reduce",  priorite: "moyenne", statut: "en-cours" },
  { id: 3, titre: "Relire le cours de la semaine 7",         priorite: "basse",   statut: "terminee" }
];

/**
 * Les colonnes du plateau, dans l'ordre d'affichage.
 * « cle » est la valeur exacte du statut des tâches.
 * @type {Array<{cle: string, titre: string}>}
 */
const COLONNES = [
  { cle: "a-faire",  titre: "À faire"  },
  { cle: "en-cours", titre: "En cours" },
  { cle: "terminee", titre: "Terminées"}
];

/**
 * Correspondance priorité -> libellé affiché dans le badge.
 * @type {Object<string, string>}
 */
const LIBELLES_PRIORITE = {
  haute:   "Haute",
  moyenne: "Moyenne",
  basse:   "Basse"
};

/**
 * Identifiant de la carte en cours de glissement (drag and drop).
 * `null` quand aucune carte n'est attrapée.
 * @type {number|null}
 */
let idGlisse = null;

/**
 * Total de tâches : la longueur du tableau.
 * @returns {number} Nombre total de tâches.
 */
function totalTaches() {
  return taches.length;
}

/**
 * Nombre de tâches terminées.
 * `reduce` additionne 1 à chaque fois que le statut vaut "terminee".
 * @returns {number} Nombre de tâches dans la colonne "Terminées".
 */
function tachesTerminees() {
  return taches.reduce((total, t) => t.statut === "terminee" ? total + 1 : total, 0);
}

/**
 * Taux de complétion en % (0 si aucune tâche pour éviter /0).
 * Arrondi avec `Math.round` pour un entier lisible.
 * @returns {number} Pourcentage de complétion, entre 0 et 100.
 */
function tauxCompletion() {
  const total = totalTaches();
  if (total === 0) return 0;
  return Math.round((tachesTerminees() / total) * 100);
}

/**
 * Génère un identifiant unique : le plus grand id existant + 1.
 * Garantit qu'un id supprimé ne sera jamais réutilisé.
 * @returns {number} Prochain identifiant disponible.
 */
function prochainId() {
  return taches.reduce((maxId, t) => Math.max(maxId, t.id), 0) + 1;
}

/**
 * Ajoute une tâche depuis le formulaire (titre + priorité).
 * Le titre est nettoyé (trim) ; on refuse une saisie vide.
 * La nouvelle tâche arrive dans la colonne "À faire".
 * @returns {void}
 */
function ajouterTache() {
  const champ = document.querySelector("#titre");
  const priorite = document.querySelector("#priorite").value;
  const titre = champ.value.trim();

  if (titre === "") {
    alert("Veuillez saisir un titre pour la tâche.");
    champ.focus();
    return;
  }

  taches.push({
    id: prochainId(),
    titre: titre,
    priorite: priorite,
    statut: "a-faire"
  });

  champ.value = "";
  champ.focus();
  rendu();
}

/**
 * Supprime une tâche par son identifiant.
 * `filter` construit un nouveau tableau sans l'élément dont l'id
 * correspond, puis on réassigne la liste `taches`.
 * @param {number} id - Identifiant de la tâche à supprimer.
 * @returns {void}
 */
function supprimerTache(id) {
  taches = taches.filter(t => t.id !== id);
  rendu();
}

/**
 * Déplace une tâche vers une colonne.
 * `map` réassigne le statut de la tâche ciblée tout en gardant les
 * autres intactes. Utilisé par le dépôt du glisser-déposer et la case
 * à cocher.
 * @param {number} id - Identifiant de la tâche à déplacer.
 * @param {string} statut - Colonne de destination ("a-faire" | "en-cours" | "terminee").
 * @returns {void}
 */
function deplacerCarte(id, statut) {
  taches = taches.map(t => t.id === id ? { ...t, statut: statut } : t);
  rendu();
}

/**
 * Bascule la case à cocher d'une tâche.
 * Déplace la carte vers "Terminées", ou la ramène "En cours" si elle
 * est décochée. La garde `if (!t)` protège d'un id inexistant.
 * @param {number} id - Identifiant de la tâche à basculer.
 * @returns {void}
 */
function basculerTerminee(id) {
  const t = taches.find(x => x.id === id);
  if (!t) return;
  deplacerCarte(id, t.statut === "terminee" ? "en-cours" : "terminee");
}

/**
 * Début du glissement : mémorise l'identifiant de la carte.
 * L'id est passé directement par le handler inline de la carte.
 * @param {number} id - Identifiant de la carte attrapée.
 * @returns {void}
 */
function debutDrag(id) {
  idGlisse = id;
}

/**
 * Pendant le survol d'une liste de cartes : autorise le dépôt,
 * sinon le navigateur refuse d'accepter l'élément.
 * @param {Event} event - Événement `dragover`.
 * @returns {void}
 */
function autoriserDepot(event) {
  event.preventDefault();
}

/**
 * Au dépôt dans une colonne : déplace la carte mémorisée, puis
 * réarme `idGlisse` pour le prochain glissement.
 * @param {Event} event - Événement `drop`.
 * @param {string} statut - Colonne de destination.
 * @returns {void}
 */
function deposerCarte(event, statut) {
  event.preventDefault();
  if (idGlisse !== null) {
    deplacerCarte(idGlisse, statut);
    idGlisse = null;
  }
}

/**
 * Neutralise les caractères HTML d'un texte avant insertion.
 * Empêche qu'un titre saisi (<, &, ", ...) casse la mise en page ou
 * soit interprété comme du code.
 * @param {string} texte - Texte brut à sécuriser.
 * @returns {string} Texte dont les caractères spéciaux sont échappés.
 */
function echapper(texte) {
  return String(texte)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * La carte des statistiques : chiffres, barre de progression pilotée
 * en largeur par le taux, et un indice d'aide.
 * @returns {void}
 */
function afficherProgression() {
  const total  = totalTaches();
  const faites = tachesTerminees();
  const taux   = tauxCompletion();

  afficher(`
    <section class="carte-stats" aria-label="Progression">
      <div class="prog-chiffres">
        <p><strong>${total}</strong> tâche(s)</p>
        <p><strong>${faites}</strong> terminée(s)</p>
        <p><strong>${taux}%</strong> complétion</p>
      </div>
      <div class="barre-progression">
        <span style="width:${taux}%"></span>
      </div>
      <p class="indice">Astuce : glissez-déposez une carte entre les colonnes.</p>
    </section>
  `);
}

/**
 * Le formulaire d'ajout, intégré en bas de la colonne "À faire".
 * `onsubmit="return false;"` évite le rechargement de la page.
 * @returns {string} HTML du formulaire de saisie.
 */
function composer() {
  return `
    <form class="composer" onsubmit="return false;">
      <input type="text" id="titre" placeholder="Saisir le titre d'une tâche…" maxlength="200" autocomplete="off">
      <select id="priorite" aria-label="Priorité">
        <option value="basse">Priorité basse</option>
        <option value="moyenne" selected>Priorité moyenne</option>
        <option value="haute">Priorité haute</option>
      </select>
      <button type="button" class="btn-principal" onclick="ajouterTache()">+ Ajouter</button>
    </form>
  `;
}

/**
 * Une carte de tâche, façon carte Trello :
 * sticker de priorité + bouton supprimer en haut, titre au milieu,
 * puis badge priorité et checkbox en bas.
 * @param {{id: number, titre: string, priorite: string, statut: string}} t - La tâche à afficher.
 * @returns {string} HTML de la carte de tâche.
 */
function carteTache(t) {
  const terminee = t.statut === "terminee";
  const libelle = LIBELLES_PRIORITE[t.priorite] || t.priorite;
  return `
    <article class="carte-tache carte-${t.priorite} ${terminee ? "terminee" : ""}"
             id="carte-${t.id}" draggable="true"
             ondragstart="debutDrag(${t.id})">
      <div class="ligne-haut">
        <div class="stickers">
          <span class="sticker sticker-${t.priorite}"></span>
        </div>
        <button type="button" class="btn-supprimer"
                onclick="supprimerTache(${t.id})" aria-label="Supprimer cette tâche">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </div>
      <p class="texte">${echapper(t.titre)}</p>
      <div class="carte-pied">
        <div class="badges">
          <span class="badge badge-${t.priorite}">
            <span class="pastille-priorite"></span>${libelle}
          </span>
        </div>
        <input type="checkbox" id="check-${t.id}" class="cocher"
               ${terminee ? "checked" : ""}
               onchange="basculerTerminee(${t.id})" aria-label="Marquer comme terminée">
      </div>
    </article>
  `;
}

/**
 * Une colonne du plateau : titre + compteur + cartes + zone de dépôt.
 * `filter` ne garde que les tâches du statut de la colonne, et le
 * formulaire n'est rendu que dans la colonne "À faire".
 * @param {{cle: string, titre: string}} col - Définition de la colonne.
 * @returns {string} HTML de la colonne complète.
 */
function colonne(col) {
  const cartes = taches.filter(t => t.statut === col.cle);

  return `
    <section class="colonne">
      <header class="colonne-tete">
        <h2>${col.titre}</h2>
        <span class="compteur">${cartes.length}</span>
      </header>
      <div class="liste-cartes"
           ondragover="autoriserDepot(event)"
           ondrop="deposerCarte(event, '${col.cle}')">
        ${cartes.length ? cartes.map(carteTache).join("") :
           `<p class="etat-vide">Aucune carte</p>`}
      </div>
      ${col.cle === "a-faire" ? composer() : ""}
    </section>
  `;
}

/**
 * Reconstruit tout le plateau : vide #sortie, puis affiche
 * successivement la progression et les trois colonnes.
 * @returns {void}
 */
function rendu() {
  sortie.innerHTML = "";
  afficherProgression();
  COLONNES.forEach(col => afficher(colonne(col)));
}

/**
 * Premier affichage au chargement de la page.
 */
rendu();