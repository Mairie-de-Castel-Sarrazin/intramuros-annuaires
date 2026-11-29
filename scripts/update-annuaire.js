const fs = require('fs');
const path = require('path');

const INPUT_PATH = path.resolve(__dirname, '../data/acteurs-economiques.json');
const OUTPUT_PATH = path.resolve(__dirname, '../data/annuaire-acteurs.json');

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

async function main() {
    try {
        const actorsFile = JSON.parse(fs.readFileSync(INPUT_PATH, 'utf8'));
        const actorId = actorsFile.actors[0];

        console.log(`Téléchargement acteur ${actorId}`);

        const response = await fetch(
            `https://www.intramuros.org/_next/data/app-RC006-457-g3528-261126_174019665746/fiche/acteur/${actorId}.json`
        );

        console.log('Status:', response.status);
        console.log('Content-Type:', response.headers.get('content-type'));

        if (!response.ok) {
            throw new Error(`Erreur HTTP ${response.status}`);
        }

        const data = await response.json();
        const item = data?.pageProps?.item;

        if (!item) {
            throw new Error('Données acteur introuvables dans pageProps.item');
        }

        const acteur = {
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

        console.log(acteur);

        fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
        fs.writeFileSync(
            OUTPUT_PATH,
            JSON.stringify([acteur], null, 2),
            'utf8'
        );

        console.log('✅ Annuaire généré :', OUTPUT_PATH);
    } catch (error) {
        console.error('❌ Erreur :', error);
        process.exitCode = 1;
    }
}

main();
