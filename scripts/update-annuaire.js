const fs = require('fs');

async function main() {

    const actorsFile = JSON.parse(
        fs.readFileSync(
            'data/acteurs-economiques.json',
            'utf8'
        )
    );

    const actorId =
        actorsFile.actors[0];

    console.log(
        `Téléchargement acteur ${actorId}`
    );

    const response = await fetch(
        `https://www.intramuros.org/_next/data/app-RC006-457-g3528-261126_174019665746/fiche/acteur/${actorId}.json`
    );

    console.log(
        'Status:',
        response.status
    );

    console.log(
        'Content-Type:',
        response.headers.get('content-type')
    );

    const data =
    await response.json();

	const item =
    data.pageProps.item;
	
	const acteur = {
    id: item.id,
    nom: item.name,
    categorie: item.category_name,
    description: item.description,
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
	
	fs.writeFileSync(
    'data/annuaire-acteurs.json',
    JSON.stringify(
        [acteur],
        null,
        2
    ),
    'utf8'
);

console.log(
    '✅ Annuaire généré'
);

}

main();
