const fs = require('fs');
const path = require('path');

const INPUT_PATH = path.resolve(__dirname, '../data/acteurs-economiques.json');
const OUTPUT_PATH = path.resolve(__dirname, '../data/annuaire-acteurs.json');
const BUILD_ID = 'app-RC006-457-g3528-261126_174019665746';

function cleanDescription(html) {
    if (!html) return '';
    return html
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&eacute;/g, 'é')
        .replace(/&egrave;/g, 'è')
        .replace(/&ecirc;/g, 'ê')
        .replace(/&agrave;/g, 'à')
        .replace(/&acirc;/g, 'â')
        .replace(/&icirc;/g, 'î')
        .replace(/&ocirc;/g, 'ô')
        .replace(/&ucirc;/g, 'û')
        .replace(/&ccedil;/g, 'ç')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchActeur(actorId) {
    const url = `https://www.intramuros.org/_next/data/${BUILD_ID}/fiche/acteur/${actorId}.json`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`HTTP ${response.status} pour l'acteur ${actorId}`);
    }

    const data = await response.json();
    const item = data?.pageProps?.item;

    if (!item) {
        throw new Error(`Données introuvables (pageProps.item vide) pour l'acteur ${actorId}`);
    }

    return {
        id: item.id,
        nom: item.name,
        categorie: item.category_name,
        description: cleanDescription(item.description),
        telephone: item.number,
        email: item.email,
        site: item.website,
        adresse: item.address_label,
        logo: item.logo,
        cover: item.cover,
        facebook: item.facebook,
        instagram: item.instagram
    };
}

async function main() {
    try {
        const actorsFile = JSON.parse(fs.readFileSync(INPUT_PATH, 'utf8'));
        const actorIds = Array.isArray(actorsFile.actors) ? actorsFile.actors : [];

        if (actorIds.length === 0) {
            throw new Error('Aucun ID trouvé dans actorsFile.actors');
        }

        console.log(`Traitement de ${actorIds.length} acteur(s)...`);

        const annuaire = [];
        let errorsCount = 0;

        for (const actorId of actorIds) {
            try {
                console.log(`Téléchargement acteur ${actorId}...`);
                const acteur = await fetchActeur(actorId);
                annuaire.push(acteur);
            } catch (err) {
                errorsCount++;
                console.error(`⚠️ Ignoré (${actorId}) : ${err.message}`);
            }

            await sleep(150);
        }

        fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
        fs.writeFileSync(
            OUTPUT_PATH,
            JSON.stringify(annuaire, null, 2),
            'utf8'
        );

        console.log(`✅ Annuaire généré : ${annuaire.length}/${actorIds.length} acteur(s) enregistrés (${errorsCount} erreur(s)).`);
    } catch (error) {
        console.error('❌ Erreur critique :', error);
        process.exitCode = 1;
    }
}

main();
