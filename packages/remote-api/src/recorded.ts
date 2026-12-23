/**
 * Real answers of the journal's service, each with the request that asked it, so a reading is held against what the
 * service sends and a client against the addresses it answers. Written by `pnpm capture:read`; never edited by hand.
 *
 * Bodies are trimmed to their opening, and the tree beside each to the blocks it holds: the prose is the journal's to
 * publish, so only enough of it is kept to read a structure, and none that it does not show to anyone. A list keeps
 * one item of each shape, and every answer leaves out the fields no reading reads. Nothing here is ever served to a
 * reader.
 *
 * Articles are keyed by the shape the service gave them: a format, whom the body was given to, and the blocks its text
 * leaves a place for. These sessions held:
 *
 * - `classic/bought/related_article`
 * - `classic/open/related_article`
 * - `classic/withheld`
 * - `critique/withheld/media_text`
 * - `opinion/open/debater/footnote_ref/related_article`
 * - `opinion/open/encadre/footnote_ref/related_article`
 * - `video/open`
 *
 * A session that opens a shape no capture has shown yet lands under a new key, and the tests that walk this table
 * cover it without a line changing.
 */

import { STANDFIRST } from '@huma/contracts';

export const RECORDED = {
  front: {
    path: '/wp/editions/current',
    query: '',
    answer: {
      id: '2026-12-23_morning',
      date: '2026-12-23',
      slot: 'morning',
      type: 'humatinale',
      label: "L'Humatinale",
      starts_at: '2026-12-23T08:00:00+01:00',
      ends_at: '2026-12-23T12:00:00+01:00',
      status: 'live',
      item_count: 14,
      valid_until: '2026-12-23T12:00:00+01:00',
      items: [
        {
          id: 4046943,
          type: 'post',
          slug: 'clint-eastwood-geant-de-hollywood-est-mort-a-96-ans',
          title: 'Clint Eastwood, géant de Hollywood, est mort à 96 ans',
          web_title: 'Clint Eastwood, légende d’Hollywood, est mort à 96 ans',
          surtitle: {
            id: 895180,
            slug: 'disparition',
            title: 'Disparition',
            url: 'https://www.humanite.fr/surtitre/disparition',
          },
          chronic: null,
          channel: null,
          excerpt:
            'Considéré comme le géant immortel du cinéma états-unien, Clint Eastwood a finalement fini par déposer les armes. L’acteur et cinéaste, connu pour ses rôles de cow-boy, de flic brutal ou de vieillard faussement misanthrope, est mort mardi 22 décembre à l’âge de 96 ans, a annoncé une agente de sa famille.',
          [STANDFIRST]:
            'Considéré comme le géant immortel du cinéma états-unien, Clint Eastwood a finalement fini par déposer les armes. L’acteur et cinéaste, connu pour ses rôles de cow-boy, de flic brutal ou de vieillard faussement misanthrope, est mort mardi 22 décembre à l’âge de 96 ans, a annoncé une agente de sa famille.',
          published_at: '2026-12-23T06:33:35+00:00',
          updated_at: '2026-12-23T08:42:01+00:00',
          canonical_url:
            'https://www.humanite.fr/culture-et-savoir/cinema/clint-eastwood-geant-de-hollywood-est-mort-a-96-ans',
          article_format: 'classic',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'actu',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19569,
              slug: 'culture-et-savoir',
              title: 'Culture et savoir',
            },
          ],
          signature: [
            {
              id: 2798616,
              name: 'La rédaction',
              url: 'https://www.humanite.fr/auteur/la-redaction-2',
              role: null,
              image: {
                alt: '',
              },
            },
          ],
          reading_time_minutes: 7,
          cover: {
            alt: '',
            credit: '© Benkey / AFF/ABACAPRESS.COM ',
            legend:
              'L’acteur et cinéaste états-unien Clint Eastwood, un grand d’Hollywood connu pour ses rôles de cow-boy, de flic brutal ou de vieillard faussement misanthrope, est mort mardi à l’âge de 96 ans.',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/WhatsApp-Image-2026-12-23-at-07.23.04.jpeg',
            width: 1600,
            height: 1175,
            focal_point: null,
          },
          audio: {
            duration_seconds: 180,
          },
          card_type: 'dossier_xl',
        },
        {
          id: 4037788,
          type: 'post',
          slug: 'pour-faire-gagner-la-gauche-a-vous-de-jouer-notre-selection-de-jeux-de-societe-pour-noel',
          title: 'Pour faire gagner la gauche, à vous de jouer : notre sélection de jeux de société pour Noël',
          web_title: 'Pour faire gagner la gauche, à vous de jouer : notre sélection de jeux de société pour Noël',
          surtitle: {
            id: 2046681,
            slug: 'vie-quotidienne',
            title: 'Vie quotidienne',
            url: 'https://www.humanite.fr/surtitre/vie-quotidienne',
          },
          chronic: null,
          channel: null,
          excerpt:
            'Qui a dit qu’il fallait abandonner nos engagements pendant les fêtes ? « L’Humanité » a sélectionné sept jeux de société pour muscler sa conscience de classe et son esprit citoyen avec sa famille ou ses amis.',
          [STANDFIRST]:
            'Qui a dit qu’il fallait abandonner nos engagements pendant les fêtes&nbsp;? «&nbsp;L’Humanité&nbsp;» a sélectionné&nbsp;sept jeux de société pour muscler sa conscience de classe et son esprit citoyen avec sa famille ou ses amis.',
          published_at: '2026-12-22T17:49:23+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/culture-et-savoir/cadeaux-de-noel/pour-faire-gagner-la-gauche-a-vous-de-jouer-notre-selection-de-jeux-de-societe-pour-noel',
          article_format: 'serie',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'actu',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19569,
              slug: 'culture-et-savoir',
              title: 'Culture et savoir',
            },
          ],
          signature: [
            {
              id: 197844,
              name: 'Alexandre Fache',
              url: 'https://www.humanite.fr/auteur/alexandre-fache',
              role: null,
              image: {
                alt: '',
              },
            },
            {
              id: 197168,
              name: 'Stéphane Guérard',
              url: 'https://www.humanite.fr/auteur/stephane-guerard',
              role: null,
              image: {
                alt: '',
              },
            },
            {
              id: 197263,
              name: 'Kareen Janselme',
              url: 'https://www.humanite.fr/auteur/kareen-janselme',
              role: null,
              image: {
                alt: '',
              },
            },
            {
              id: 197219,
              name: 'Aurélien Soucheyre',
              url: 'https://www.humanite.fr/auteur/aurelien-soucheyre',
              role: null,
              image: {
                alt: '',
              },
            },
          ],
          reading_time_minutes: 8,
          cover: {
            alt: '',
            credit: '© iStock',
            legend:
              "Les jeux de société sont un grand classique des fêtes de fin d'année, alors quoi de mieux que de découvrir ceux qui partagent nos valeurs ?",
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/iStock-2099868449.jpg',
            width: 1500,
            height: 1001,
            focal_point: null,
          },
          audio: {
            duration_seconds: 546,
          },
          card_type: 'article_mbis',
        },
        {
          id: 4045368,
          type: 'post',
          slug: 'cyberattaques-que-faire-si-mes-donnees-ont-fuite',
          title: 'Cyberattaques : que faire si mes données ont fuité ?',
          web_title: 'Cyberattaques : que faire si mes données ont fuité ?',
          surtitle: {
            id: 2046681,
            slug: 'vie-quotidienne',
            title: 'Vie quotidienne',
            url: 'https://www.humanite.fr/surtitre/vie-quotidienne',
          },
          chronic: null,
          channel: null,
          excerpt:
            "Après une cyberattaque, que faire pour mieux protéger ces données ou si vos informations personnelles ont été rendues publiques ? L'Humanité fait le point sur les précautions à prendre.",
          [STANDFIRST]:
            "Après une cyberattaque, que faire pour mieux protéger ces données ou si vos informations personnelles ont été rendues publiques&nbsp;? L'Humanité fait le point sur les précautions à prendre.",
          published_at: '2026-12-22T17:55:45+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/societe/cyberattaque/cyberattaques-que-faire-si-mes-donnees-ont-fuite',
          article_format: 'classic',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: false,
          sections: [
            {
              id: 19567,
              slug: 'societe',
              title: 'Société',
            },
          ],
          signature: [
            {
              id: 2798616,
              name: 'La rédaction',
              url: 'https://www.humanite.fr/auteur/la-redaction-2',
              role: null,
              image: {
                alt: '',
              },
            },
          ],
          reading_time_minutes: 2,
          cover: {
            alt: '',
            credit: '© iStock',
            legend:
              "Plusieurs cyberattaques ont visé des médias, des banques ou divers acteurs au cours des dernières semaines (photo d'illustration).",
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/iStock-2222587920.jpg',
            width: 1500,
            height: 971,
            focal_point: null,
          },
          audio: {
            duration_seconds: 116,
          },
          card_type: 'dossier_xl',
        },
        {
          type: 'slider',
          id: 'sl_dab6e6d2',
          title: 'Shorts vidéos',
          style: 'shorts',
          items: [
            {
              id: 736893342,
              type: 'video',
              slug: 'xc6q6ji',
              title:
                'Mobilisation du 19 décembre : à Paris la police tire sans sommation au milieu des touristes, une passante les réprimande',
              web_title:
                'Mobilisation du 19 décembre : à Paris la police tire sans sommation au milieu des touristes, une passante les réprimande',
              surtitle: {
                id: 1107911,
                slug: 'video',
                title: 'Vidéo',
                url: 'https://www.humanite.fr/surtitre/video',
              },
              chronic: null,
              channel: null,
              excerpt: null,
              [STANDFIRST]: null,
              published_at: '2026-12-19T16:10:32Z',
              updated_at: '2026-12-19T16:45:02Z',
              canonical_url: 'https://www.dailymotion.com/video/xc6q6ji',
              article_format: 'video',
              opinion_type: null,
              direct_flux: null,
              is_premium: false,
              sections: [],
              signature: [],
              cover: {
                alt: '',
                credit: '',
                legend: '',
                source_url: 'https://s2.dmcdn.net/v/hx1cU1h9khFNyXcG7/x1080',
                width: null,
                height: null,
                focal_point: null,
              },
              audio_url: null,
              audio: null,
              provider: 'dailymotion',
              provider_id: 'xc6q6ji',
              source_url: 'https://www.dailymotion.com/video/xc6q6ji',
              embed_url: 'https://geo.dailymotion.com/player/xw152.html?video=xc6q6ji',
              orientation: 'portrait',
              duration_iso8601: null,
              video_origin: 'dailymotion_playlist',
              fallback: null,
              thumbnail_url: 'https://s2.dmcdn.net/v/hx1cU1h9khFNyXcG7/x1080',
              related_article: null,
            },
          ],
        },
        {
          id: 4046309,
          type: 'post',
          slug: 'preference-nationale-la-gauche-saisit-le-conseil-constitutionnel-sur-les-restrictions-des-prestations-familiales-aux-etrangers',
          title:
            'La gauche saisit le Conseil constitutionnel sur les restrictions des prestations familiales aux étrangers',
          web_title:
            '« Préférence nationale » : la gauche saisit le Conseil constitutionnel sur les restrictions des prestations familiales aux étrangers',
          surtitle: {
            id: 366486,
            slug: 'actu',
            title: 'Actu',
            url: 'https://www.humanite.fr/surtitre/actu',
          },
          chronic: null,
          channel: null,
          excerpt:
            'Les élus de gauche ont déposé trois recours devant le Conseil constitutionnel, ce lundi 21 décembre. Ils s’opposent notamment au conditionnement des allocations familiales pour les étrangers, qu’ils considèrent comme un gage donné à l’extrême droite.',
          [STANDFIRST]:
            'Les élus de gauche ont déposé trois recours devant le Conseil constitutionnel, ce lundi 21 décembre. Ils s’opposent notamment au conditionnement des allocations familiales pour les étrangers, qu’ils considèrent comme un gage donné à l’extrême droite.',
          published_at: '2026-12-22T18:28:02+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/politique/allocations-familiales/preference-nationale-la-gauche-saisit-le-conseil-constitutionnel-sur-les-restrictions-des-prestations-familiales-aux-etrangers',
          article_format: 'classic',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'actu',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19565,
              slug: 'politique',
              title: 'Politique',
            },
          ],
          signature: [
            {
              id: 4018211,
              name: 'Maurice Midena',
              url: 'https://www.humanite.fr/auteur/maurice-midena',
              role: null,
              image: null,
            },
          ],
          reading_time_minutes: 2,
          cover: {
            alt: '',
            credit: '',
            legend: 'Allocations familiales\n©KERMALO/REA',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/REA11472865_pr.jpg',
            width: 1500,
            height: 999,
            focal_point: null,
          },
          audio: {
            duration_seconds: 149,
          },
          card_type: 'article_mbis',
        },
        {
          type: 'slider',
          id: 'sl_9699bc6b',
          title: 'Nos choix culture',
          style: 'thematic',
          items: [
            {
              id: 4035916,
              type: 'post',
              slug: 'roma-elastica-de-bertrand-mandico-roma-for-ever',
              title: '« Roma Elastica » de Bertrand Mandico : Roma for ever',
              web_title: '« Roma Elastica » de Bertrand Mandico : Roma for ever',
              surtitle: {
                id: 945994,
                slug: 'cinema',
                title: 'Cinéma',
                url: 'https://www.humanite.fr/surtitre/cinema',
              },
              chronic: null,
              channel: null,
              excerpt:
                'Dans une Rome fantasmée, pasolinienne et fellinienne, Bertrand Mandico signe avec « Roma Elastica » un film audacieux, une ode au septième art et aux actrices.',
              [STANDFIRST]:
                'Dans une Rome fantasmée, pasolinienne et fellinienne, Bertrand Mandico signe avec « Roma Elastica » un film audacieux, une ode au septième art et aux actrices.',
              published_at: '2026-12-23T10:03:03+00:00',
              updated_at: null,
              canonical_url:
                'https://www.humanite.fr/culture-et-savoir/bertrand-mandico/roma-elastica-de-bertrand-mandico-roma-for-ever',
              article_format: 'critique',
              opinion_type: null,
              orientation: null,
              workflow_mode: 'grand-format',
              direct_flux: null,
              is_premium: true,
              sections: [
                {
                  id: 19569,
                  slug: 'culture-et-savoir',
                  title: 'Culture et savoir',
                },
              ],
              signature: [
                {
                  id: 198353,
                  name: 'Marie-José Sirach',
                  url: 'https://www.humanite.fr/auteur/marie-jose-sirach',
                  role: null,
                  image: null,
                },
              ],
              reading_time_minutes: 4,
              cover: {
                alt: '',
                credit: '',
                legend:
                  'Si les références à Pasolini <em>(la Ricotta</em> ou <em>Porcherie)</em> et Fellini <em>(la Dolce Vita</em> ou <em>Huit et demi)</em> sont explicites et revendiquées, Mandico trace sa route, celui d’un cinéma résolument féministe, punk et antifasciste.',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/roma-elastica.jpg',
                width: 1500,
                height: 618,
                focal_point: null,
              },
              audio_url: null,
              audio: null,
            },
            {
              id: 4035225,
              type: 'post',
              slug: 'une-famille-de-singapour-danthony-chen-une-famille-en-voie-de-recomposition-dans-une-cite-etat-en-mutation',
              title:
                '« Une famille de Singapour » : une famille en voie de recomposition dans une cité-État en mutation',
              web_title:
                '« Une famille de Singapour » d’Anthony Chen : une famille en voie de recomposition dans une cité-État en mutation',
              surtitle: {
                id: 945994,
                slug: 'cinema',
                title: 'Cinéma',
                url: 'https://www.humanite.fr/surtitre/cinema',
              },
              chronic: null,
              channel: null,
              excerpt:
                'Le cinéaste singapourien Anthony Chen boucle une trilogie entamée en 2013 avec « Ilo, Ilo », interprétée par son acteur fétiche. Un film qui exprime les mutations de la cité-État et de la famille dans un contexte social difficile.',
              [STANDFIRST]:
                'Le cinéaste singapourien Anthony Chen boucle une trilogie entamée en 2013 avec « Ilo, Ilo », interprétée par son acteur fétiche. Un film qui exprime les mutations de la cité-État et de la famille dans un contexte social difficile.',
              published_at: '2026-12-23T07:00:30+00:00',
              updated_at: null,
              canonical_url:
                'https://www.humanite.fr/culture-et-savoir/capitalisme/une-famille-de-singapour-danthony-chen-une-famille-en-voie-de-recomposition-dans-une-cite-etat-en-mutation',
              article_format: 'magazine',
              opinion_type: null,
              orientation: null,
              workflow_mode: 'grand-format',
              direct_flux: null,
              is_premium: true,
              sections: [
                {
                  id: 19569,
                  slug: 'culture-et-savoir',
                  title: 'Culture et savoir',
                },
              ],
              signature: [
                {
                  id: 197213,
                  name: 'Sophie Joubert',
                  url: 'https://www.humanite.fr/auteur/sophie-joubert',
                  role: null,
                  image: null,
                },
              ],
              reading_time_minutes: 2,
              cover: {
                alt: '',
                credit: '© GIRAFFE PICT',
                legend:
                  "Anthony Chen retrouve dans « Une famille de Singapour » son sujet de prédilection, pour l'ultime volet de sa trilogie intitulée « Grandir ». ",
                source_url:
                  'https://www.humanite.fr/wp-content/uploads/2026/12/Famille-de-singapour©Giraffe-Pictures-2.jpg',
                width: 1500,
                height: 812,
                focal_point: null,
              },
              audio_url: null,
              audio: null,
            },
          ],
        },
      ],
      twitch_live: false,
    },
  },
  wire: {
    path: '/wp/posts',
    query: '?page=1',
    answer: {
      items: [
        {
          id: 4047245,
          type: 'post',
          slug: 'la-plus-belle-des-rares-oeuvres-de-ce-type-datant-de-la-periode-classique-une-mosaique-titanesque-dalexandre-le-grand-exhumee-en-grece',
          title: 'Une mosaïque titanesque d’Alexandre le Grand exhumée en Grèce ',
          web_title:
            '« La plus belle des rares œuvres de ce type datant de la période classique » : une mosaïque titanesque d’Alexandre le Grand exhumée en Grèce',
          surtitle: {
            id: 250683,
            slug: 'bonne-nouvelle',
            title: 'Bonne nouvelle !',
            url: 'https://www.humanite.fr/surtitre/bonne-nouvelle',
          },
          chronic: null,
          channel: null,
          excerpt:
            'Les archéologues ont exhumé une immense mosaïque de 150 m2, lundi 21 décembre, à Miéza (Grèce), représentant Alexandre le Grand, dans le gymnase royal où il a été instruit par Aristote.',
          [STANDFIRST]:
            'Les archéologues ont exhumé une immense mosaïque de 150 m<sup>2</sup>, lundi 21 décembre, à Miéza (Grèce), représentant Alexandre le Grand, dans le gymnase royal où il a été instruit par Aristote.',
          published_at: '2026-12-23T10:54:20+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/monde/antiquite/la-plus-belle-des-rares-oeuvres-de-ce-type-datant-de-la-periode-classique-une-mosaique-titanesque-dalexandre-le-grand-exhumee-en-grece',
          article_format: 'classic',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: false,
          sections: [
            {
              id: 19568,
              slug: 'monde',
              title: 'Monde',
            },
            {
              id: 19572,
              slug: 'sciences',
              title: 'Sciences',
            },
          ],
          signature: [
            {
              id: 198403,
              name: 'Antoine Portoles',
              url: 'https://www.humanite.fr/auteur/antoine-portoles',
              role: 'Journaliste environnement à la rubrique "International"',
              image: {
                alt: '',
              },
            },
          ],
          reading_time_minutes: 2,
          cover: {
            alt: '',
            credit: "©  AFP PHOTO /Greece's Culture Ministry / HANDOUT ",
            legend:
              'Une mosaïque de 150 mètres carrés datée du IVe siècle av. J.-C., mise au jour par des archéologues au gymnase royal où Alexandre le Grand a fait ses études dans sa jeunesse, à Mieza, Grèce, le 21 décembre 2026.',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/Mieza.jpg',
            width: 1500,
            height: 1001,
            focal_point: null,
          },
          audio_url: null,
          audio: null,
        },
        {
          id: 3992249,
          type: 'post',
          slug: 'valerie-masson-delmotte-la-climatologue-passionnee-qui-multiplie-les-alertes-sur-le-rechauffement',
          title: 'Valérie Masson-Delmotte : la climatologue passionnée qui multiplie les alertes',
          web_title:
            'Valérie Masson-Delmotte : la climatologue passionnée qui multiplie les alertes sur le réchauffement',
          surtitle: {
            id: 367327,
            slug: 'portrait',
            title: 'Portrait',
            url: 'https://www.humanite.fr/surtitre/portrait',
          },
          chronic: null,
          channel: null,
          excerpt:
            'Dotée d’un CV impressionnant – directrice de recherche au CEA, coprésidente du groupe 1 du Giec de 2015 à 2023, membre du Haut Conseil pour le climat et de l’Académie des sciences –, la paléoclimatologue lutte âprement contre le réchauffement climatique.',
          [STANDFIRST]:
            'Dotée d’un CV impressionnant – directrice de recherche au CEA, coprésidente du groupe 1 du Giec de 2015 à 2023, membre du Haut Conseil pour le climat et de l’Académie des sciences –, la paléoclimatologue lutte âprement contre le réchauffement climatique.',
          published_at: '2026-12-23T10:09:56+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/environnement/climat/valerie-masson-delmotte-la-climatologue-passionnee-qui-multiplie-les-alertes-sur-le-rechauffement',
          article_format: 'serie',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19610,
              slug: 'environnement',
              title: 'Environnement',
            },
          ],
          signature: [
            {
              id: 1619784,
              name: 'Jessica Stephan',
              url: 'https://www.humanite.fr/auteur/jessica-stephan',
              role: 'Journaliste environnement au service société',
              image: null,
            },
          ],
          reading_time_minutes: 5,
          cover: {
            alt: '',
            credit: "©Julien Jaulin/Fête de l'Humanité",
            legend: "Valérie Masson-Delmotte à la Fête de l'Humanité, le 15&nbsp;septembre 2026 au Plessis-Pâté.",
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/p5-masson-delmotte_MER_MER.jpg',
            width: 1500,
            height: 1001,
            focal_point: null,
          },
          audio: {
            duration_seconds: 308,
          },
        },
        {
          id: 4035916,
          type: 'post',
          slug: 'roma-elastica-de-bertrand-mandico-roma-for-ever',
          title: '« Roma Elastica » de Bertrand Mandico : Roma for ever',
          web_title: '« Roma Elastica » de Bertrand Mandico : Roma for ever',
          surtitle: {
            id: 945994,
            slug: 'cinema',
            title: 'Cinéma',
            url: 'https://www.humanite.fr/surtitre/cinema',
          },
          chronic: null,
          channel: null,
          excerpt:
            'Dans une Rome fantasmée, pasolinienne et fellinienne, Bertrand Mandico signe avec « Roma Elastica » un film audacieux, une ode au septième art et aux actrices.',
          [STANDFIRST]:
            'Dans une Rome fantasmée, pasolinienne et fellinienne, Bertrand Mandico signe avec « Roma Elastica » un film audacieux, une ode au septième art et aux actrices.',
          published_at: '2026-12-23T10:03:03+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/culture-et-savoir/bertrand-mandico/roma-elastica-de-bertrand-mandico-roma-for-ever',
          article_format: 'critique',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19569,
              slug: 'culture-et-savoir',
              title: 'Culture et savoir',
            },
          ],
          signature: [
            {
              id: 198353,
              name: 'Marie-José Sirach',
              url: 'https://www.humanite.fr/auteur/marie-jose-sirach',
              role: null,
              image: null,
            },
          ],
          reading_time_minutes: 4,
          cover: {
            alt: '',
            credit: '',
            legend:
              'Si les références à Pasolini <em>(la Ricotta</em> ou <em>Porcherie)</em> et Fellini <em>(la Dolce Vita</em> ou <em>Huit et demi)</em> sont explicites et revendiquées, Mandico trace sa route, celui d’un cinéma résolument féministe, punk et antifasciste.',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/roma-elastica.jpg',
            width: 1500,
            height: 618,
            focal_point: null,
          },
          audio_url: null,
          audio: null,
        },
        {
          id: 4047337,
          type: 'post',
          slug: 'corruption-en-france-81-dinfractions-et-120-milliards-perdus-dans-le-silence',
          title: 'Corruption en France : +81 % d’infractions et 120 milliards perdus dans le silence',
          web_title: 'Corruption en France : +81 % d’infractions et 120 milliards perdus dans le silence',
          surtitle: {
            id: 1107911,
            slug: 'video',
            title: 'Vidéo',
            url: 'https://www.humanite.fr/surtitre/video',
          },
          chronic: null,
          channel: {
            id: 355513,
            slug: 'entretiens',
            title: 'Entretiens',
            url: 'https://www.humanite.fr/chaine/entretiens',
            app_title: 'Entretiens',
          },
          excerpt:
            'Dans son livre « Droit de corrompre », la déléguée générale de l’association Anticor pointe l’explosion des atteintes à la probité depuis dix ans et fustige le manque de volonté politique pour les combattre. Face à ce fléau, elle appelle à une convergence des luttes écologistes, féministes et anticorruption.',
          [STANDFIRST]:
            'Dans son livre « Droit de corrompre », la déléguée générale de l’association Anticor pointe l’explosion des atteintes à la probité depuis dix ans et fustige le manque de volonté politique pour les combattre. Face à ce fléau, elle appelle à une convergence des luttes écologistes, féministes et anticorruption.',
          published_at: '2026-12-23T10:03:11+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/politique/anticor/corruption-en-france-81-dinfractions-et-120-milliards-perdus-dans-le-silence',
          article_format: 'video',
          opinion_type: null,
          orientation: 'landscape',
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: false,
          sections: [
            {
              id: 19565,
              slug: 'politique',
              title: 'Politique',
            },
          ],
          signature: [
            {
              id: 197844,
              name: 'Alexandre Fache',
              url: 'https://www.humanite.fr/auteur/alexandre-fache',
              role: null,
              image: {
                alt: '',
              },
            },
          ],
          reading_time_minutes: 1,
          cover: {
            alt: '',
            credit: '',
            legend: '',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/anticor.webp',
            width: 1280,
            height: 720,
            focal_point: null,
          },
          audio_url: null,
          audio: null,
        },
        {
          id: 4035225,
          type: 'post',
          slug: 'une-famille-de-singapour-danthony-chen-une-famille-en-voie-de-recomposition-dans-une-cite-etat-en-mutation',
          title: '« Une famille de Singapour » : une famille en voie de recomposition dans une cité-État en mutation',
          web_title:
            '« Une famille de Singapour » d’Anthony Chen : une famille en voie de recomposition dans une cité-État en mutation',
          surtitle: {
            id: 945994,
            slug: 'cinema',
            title: 'Cinéma',
            url: 'https://www.humanite.fr/surtitre/cinema',
          },
          chronic: null,
          channel: null,
          excerpt:
            'Le cinéaste singapourien Anthony Chen boucle une trilogie entamée en 2013 avec « Ilo, Ilo », interprétée par son acteur fétiche. Un film qui exprime les mutations de la cité-État et de la famille dans un contexte social difficile.',
          [STANDFIRST]:
            'Le cinéaste singapourien Anthony Chen boucle une trilogie entamée en 2013 avec « Ilo, Ilo », interprétée par son acteur fétiche. Un film qui exprime les mutations de la cité-État et de la famille dans un contexte social difficile.',
          published_at: '2026-12-23T07:00:30+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/culture-et-savoir/capitalisme/une-famille-de-singapour-danthony-chen-une-famille-en-voie-de-recomposition-dans-une-cite-etat-en-mutation',
          article_format: 'magazine',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19569,
              slug: 'culture-et-savoir',
              title: 'Culture et savoir',
            },
          ],
          signature: [
            {
              id: 197213,
              name: 'Sophie Joubert',
              url: 'https://www.humanite.fr/auteur/sophie-joubert',
              role: null,
              image: null,
            },
          ],
          reading_time_minutes: 2,
          cover: {
            alt: '',
            credit: '© GIRAFFE PICT',
            legend:
              "Anthony Chen retrouve dans « Une famille de Singapour » son sujet de prédilection, pour l'ultime volet de sa trilogie intitulée « Grandir ». ",
            source_url:
              'https://www.humanite.fr/wp-content/uploads/2026/12/Famille-de-singapour©Giraffe-Pictures-2.jpg',
            width: 1500,
            height: 812,
            focal_point: null,
          },
          audio_url: null,
          audio: null,
        },
        {
          id: 4045187,
          type: 'post',
          slug: 'mayotte-est-au-bord-de-lepuisement-reveillons-nous-de-ce-cauchemar',
          title: "Mayotte au bord de l'épuisement : réveillons-nous de ce cauchemar",
          web_title: 'Mayotte est au bord de l’épuisement, réveillons-nous de ce cauchemar',
          surtitle: {
            id: 250671,
            slug: 'tribune',
            title: 'Tribune',
            url: 'https://www.humanite.fr/surtitre/tribune',
          },
          chronic: null,
          channel: null,
          excerpt:
            'Dans ce département français, on déloge sans prévoir le moindre dispositif institutionnel propre à mettre à l’abri les victimes de l’opération étatique de démolition. Sans accompagnement social, ces populations sont condamnées à l’errance, à la faim, au désespoir. Par Daniel Gros, référent de la ligue des droits humains (LDH) Mayotte, référent des étudiants étrangers de Mayotte.',
          [STANDFIRST]:
            'Dans ce département français, on déloge sans prévoir le moindre dispositif institutionnel propre à mettre à l’abri les victimes de l’opération étatique de démolition. Sans accompagnement social, ces populations sont condamnées à l’errance, à la faim, au désespoir. Par Daniel Gros, référent de la ligue des droits humains (LDH) Mayotte, référent des étudiants étrangers de Mayotte.',
          published_at: '2026-12-22T18:18:51+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/culture-et-savoir/acces-a-leau/mayotte-est-au-bord-de-lepuisement-reveillons-nous-de-ce-cauchemar',
          article_format: 'opinion',
          opinion_type: 'tribune',
          orientation: null,
          workflow_mode: 'actu',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19569,
              slug: 'culture-et-savoir',
              title: 'Culture et savoir',
            },
            {
              id: 19575,
              slug: 'en-debat',
              title: 'En débat',
            },
          ],
          signature: [
            {
              id: 197776,
              name: 'Latifa Madani',
              url: 'https://www.humanite.fr/auteur/latifa-madani',
              role: null,
              image: {
                alt: '',
              },
            },
          ],
          reading_time_minutes: 6,
          cover: {
            alt: '',
            credit: '',
            legend: '',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/Vignette_2024_tribune_97bbf4_691b0d.webp',
            width: 1023,
            height: 564,
            focal_point: null,
          },
          audio: {
            duration_seconds: 389,
          },
        },
      ],
      pagination: {
        page: 1,
        per_page: 20,
        total: 660728,
      },
    },
  },
  menu: {
    path: '/wp/menus',
    query: '',
    answer: {
      menus: [
        {
          key: 'topics_bar',
          items: [
            {
              id: 4033281,
              tracking_key: '4033281',
              label: 'Bolloré',
              type: 'tag',
              ref: {
                id: 11934,
                slug: 'vincent-bollore',
              },
              url: 'https://www.humanite.fr/mot-cle/vincent-bollore',
              url_android: null,
              illustration: null,
            },
            {
              id: 4032966,
              tracking_key: '4032966',
              label: 'Présidentielle 2027',
              type: 'tag',
              ref: {
                id: 19975,
                slug: 'presidentielle-2027',
              },
              url: 'https://www.humanite.fr/mot-cle/presidentielle-2027',
              url_android: null,
              illustration: null,
            },
            {
              id: 4007149,
              tracking_key: '4007149',
              label: 'Mouvement lycéen',
              type: 'tag',
              ref: {
                id: 20709,
                slug: 'mouvement-lyceen',
              },
              url: 'https://www.humanite.fr/mot-cle/mouvement-lyceen',
              url_android: null,
              illustration: null,
            },
            {
              id: 4033203,
              tracking_key: '4033203',
              label: 'Féminisme',
              type: 'section',
              ref: {
                id: 19939,
                slug: 'feminisme',
              },
              url: 'https://www.humanite.fr/sections/feminisme',
              url_android: null,
              illustration: null,
            },
            {
              id: 4007152,
              tracking_key: '4007152',
              label: 'Extrême droite',
              type: 'tag',
              ref: {
                id: 2994,
                slug: 'extreme-droite',
              },
              url: 'https://www.humanite.fr/mot-cle/extreme-droite',
              url_android: null,
              illustration: null,
            },
          ],
        },
        {
          key: 'explorer',
          items: [
            {
              id: 3949833,
              tracking_key: '3949833',
              label: 'Politique',
              type: 'section',
              ref: {
                id: 19565,
                slug: 'politique',
              },
              url: 'https://www.humanite.fr/sections/politique',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949842,
              tracking_key: '3949842',
              label: 'Capital vs Travail',
              type: 'section',
              ref: {
                id: 19566,
                slug: 'social-et-economie',
              },
              url: 'https://www.humanite.fr/sections/social-et-economie',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949841,
              tracking_key: '3949841',
              label: 'Société',
              type: 'section',
              ref: {
                id: 19567,
                slug: 'societe',
              },
              url: 'https://www.humanite.fr/sections/societe',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949846,
              tracking_key: '3949846',
              label: 'Féminisme',
              type: 'section',
              ref: {
                id: 19939,
                slug: 'feminisme',
              },
              url: 'https://www.humanite.fr/sections/feminisme',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949849,
              tracking_key: '3949849',
              label: 'Monde',
              type: 'section',
              ref: {
                id: 19568,
                slug: 'monde',
              },
              url: 'https://www.humanite.fr/sections/monde',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949850,
              tracking_key: '3949850',
              label: 'Environnement',
              type: 'section',
              ref: {
                id: 19610,
                slug: 'environnement',
              },
              url: 'https://www.humanite.fr/sections/environnement',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949851,
              tracking_key: '3949851',
              label: 'Culture et savoir',
              type: 'section',
              ref: {
                id: 19569,
                slug: 'culture-et-savoir',
              },
              url: 'https://www.humanite.fr/sections/culture-et-savoir',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949853,
              tracking_key: '3949853',
              label: 'Médias',
              type: 'section',
              ref: {
                id: 19570,
                slug: 'medias',
              },
              url: 'https://www.humanite.fr/sections/medias',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949855,
              tracking_key: '3949855',
              label: 'En débat',
              type: 'section',
              ref: {
                id: 19575,
                slug: 'en-debat',
              },
              url: 'https://www.humanite.fr/sections/en-debat',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949856,
              tracking_key: '3949856',
              label: 'Sciences',
              type: 'section',
              ref: {
                id: 19572,
                slug: 'sciences',
              },
              url: 'https://www.humanite.fr/sections/sciences',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949858,
              tracking_key: '3949858',
              label: 'Histoire',
              type: 'section',
              ref: {
                id: 19573,
                slug: 'histoire',
              },
              url: 'https://www.humanite.fr/sections/histoire',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949859,
              tracking_key: '3949859',
              label: 'Sports',
              type: 'section',
              ref: {
                id: 19571,
                slug: 'sports',
              },
              url: 'https://www.humanite.fr/sections/sports',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949860,
              tracking_key: '3949860',
              label: 'Vie quotidienne',
              type: 'section',
              ref: {
                id: 19574,
                slug: 'vie-quotidienne',
              },
              url: 'https://www.humanite.fr/sections/vie-quotidienne',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949861,
              tracking_key: '3949861',
              label: 'Les enquêtes de l’Humanité',
              type: 'surtitre',
              ref: {
                id: 250655,
                slug: 'enquete',
              },
              url: 'https://www.humanite.fr/surtitre/enquete',
              url_android: null,
              illustration: null,
            },
          ],
        },
        {
          key: 'quick_access',
          items: [
            {
              id: 3949437,
              tracking_key: '3949437',
              label: 'Choisissez vos newsletters',
              type: 'external_link',
              ref: null,
              url: 'https://www.humanite.fr/recevez-des-lettres-faites-pour-vous?utm_source=App&utm_medium=App&utm_campaign=choisissez-vos-newsletters',
              url_android: null,
              illustration: 'newsletter',
            },
            {
              id: 3949448,
              tracking_key: '3949448',
              label: 'Agissez près de chez vous',
              type: 'external_link',
              ref: null,
              url: 'https://www.humanite.fr/agissez-pres-de-chez-vous?utm_source=App&utm_medium=App&utm_campaign=agissez-pres-de-chez-vous',
              url_android: null,
              illustration: 'local',
            },
            {
              id: 3949455,
              tracking_key: '3949455',
              label: 'Nos jeux et quizz',
              type: 'webview',
              ref: null,
              url: 'https://www.humanite.fr/jeux',
              url_android: null,
              illustration: 'quiz',
            },
            {
              id: 3949549,
              tracking_key: '3949549',
              label: 'Nos enquêtes',
              type: 'surtitre',
              ref: {
                id: 250655,
                slug: 'enquete',
              },
              url: 'https://www.humanite.fr/surtitre/enquete',
              url_android: null,
              illustration: 'investigation',
            },
            {
              id: 3949552,
              tracking_key: '3949552',
              label: "La Fête de l'Humanité",
              type: 'external_link',
              ref: null,
              url: 'https://fete.humanite.fr/?utm_source=App&utm_medium=App&utm_campaign=la-fete-de-l-humanite',
              url_android: null,
              illustration: 'festival',
            },
            {
              id: 3949553,
              tracking_key: '3949553',
              label: 'Écouter vos podcasts',
              type: 'webview',
              ref: null,
              url: 'https://www.humanite.fr/les-podcasts-de-lhumanite?utm_source=App&utm_medium=App&utm_campaign=podcasts',
              url_android: null,
              illustration: 'audio',
            },
            {
              id: 3949554,
              tracking_key: '3949554',
              label: "La Boutique de l'Huma",
              type: 'external_link',
              ref: null,
              url: 'https://boutique.humanite.fr/?utm_source=App&utm_medium=App&utm_campaign=la-boutique-de-l-huma',
              url_android: null,
              illustration: 'shop',
            },
            {
              id: 3949556,
              tracking_key: '3949556',
              label: "Soutenir l'Humanité",
              type: 'webview',
              ref: null,
              url: 'https://www.humanite.fr/don/?utm_source=App&utm_medium=App&utm_campaign=soutenir-l-humanite',
              url_android: null,
              illustration: 'support',
            },
          ],
        },
        {
          key: 'services',
          items: [
            {
              id: 3949863,
              tracking_key: '3949863',
              label: 'Notre histoire',
              type: 'external_link',
              ref: null,
              url: 'https://www.humanite.fr/a-propos?utm_source=App&utm_medium=App&utm_campaign=notre-histoire',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949864,
              tracking_key: '3949864',
              label: 'Notre charte éditoriale',
              type: 'external_link',
              ref: null,
              url: 'https://www.humanite.fr/charte-editoriale-de-lhumanite?utm_source=App&utm_medium=App&utm_campaign=notre-charte-editoriale',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949866,
              tracking_key: '3949866',
              label: "La Fête de l'Humanité",
              type: 'external_link',
              ref: null,
              url: 'https://fete.humanite.fr/?utm_source=App&utm_medium=App&utm_campaign=la-fete-de-l-humanite',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949871,
              tracking_key: '3949871',
              label: 'Nous contacter',
              type: 'external_link',
              ref: null,
              url: 'https://www.humanite.fr/contact?utm_source=App&utm_medium=App&utm_campaign=nous-contacter',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949874,
              tracking_key: '3949874',
              label: 'Faire un don (déductible des impôts)',
              type: 'external_link',
              ref: null,
              url: 'https://abonnement.humanite.fr/speedon/?utm_source=App&utm_medium=App&utm_campaign=faire-un-don',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949875,
              tracking_key: '3949875',
              label: "Les archives numériques de l'Humanité depuis 1990",
              type: 'webview',
              ref: null,
              url: 'https://www.humanite.fr/toutes-les-archives?utm_source=App&utm_medium=App&utm_campaign=les-archives-numeriques',
              url_android: null,
              illustration: null,
            },
            {
              id: 3949877,
              tracking_key: '3949877',
              label: 'Mentions légales',
              type: 'webview',
              ref: null,
              url: 'https://www.humanite.fr/mentions-legales?utm_source=App&utm_medium=App&utm_campaign=mentions-legales',
              url_android: null,
              illustration: null,
            },
          ],
        },
      ],
    },
  },
  section: {
    path: '/wp/posts',
    query: '?page=1&section=feminisme',
    answer: {
      items: [
        {
          id: 4045443,
          type: 'post',
          slug: 'affaire-du-baiser-force-en-espagne-luis-rubiales-ex-president-de-la-federation-de-football-definitivement-condamne-pour-agression-sexuelle',
          title: 'Affaire du baiser forcé en Espagne : Luis Rubiales définitivement condamné pour agression sexuelle',
          web_title:
            'Affaire du baiser forcé en Espagne : Luis Rubiales, ex-président de la fédération de football, définitivement condamné pour agression sexuelle',
          surtitle: {
            id: 366486,
            slug: 'actu',
            title: 'Actu',
            url: 'https://www.humanite.fr/surtitre/actu',
          },
          chronic: null,
          channel: null,
          excerpt:
            "La Cour suprême espagnole a confirmé le 22 décembre la condamnation pour agression sexuelle de Luis Rubiales. En août 2023, l'ancien président de la Fédération de football avait imposé un baiser à la joueuse Jenni Hermoso, alors qu'elle et ses coéquipières venaient de remporter la Coupe du Monde.",
          [STANDFIRST]:
            "La Cour suprême espagnole a confirmé le 22 décembre la condamnation pour agression sexuelle de Luis Rubiales. En août 2023, l'ancien président de la Fédération de football avait imposé un baiser à la joueuse Jenni Hermoso, alors qu'elle et ses coéquipières venaient de remporter la Coupe du Monde.",
          published_at: '2026-12-22T15:45:26+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/feminisme/agressions-sexuelles/affaire-du-baiser-force-en-espagne-luis-rubiales-ex-president-de-la-federation-de-football-definitivement-condamne-pour-agression-sexuelle',
          article_format: 'classic',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'actu',
          direct_flux: null,
          is_premium: false,
          sections: [
            {
              id: 19939,
              slug: 'feminisme',
              title: 'Féminisme',
            },
            {
              id: 19571,
              slug: 'sports',
              title: 'Sports',
            },
          ],
          signature: [
            {
              id: 4018211,
              name: 'Maurice Midena',
              url: 'https://www.humanite.fr/auteur/maurice-midena',
              role: null,
              image: null,
            },
            {
              id: 929522,
              name: 'Avec l’AFP',
              url: 'https://www.humanite.fr/auteur/avec-lafp',
              role: null,
              image: null,
            },
          ],
          reading_time_minutes: 2,
          cover: {
            alt: '',
            credit: '© REUTERS/Violeta Santos Moura',
            legend:
              'Luis Rubiales, ancien président de la fédération de football espagnole, à la sortie du tribunal de Madrid, le 13 février 2025.',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/Luis-Rubiales.jpg',
            width: 1500,
            height: 1020,
            focal_point: null,
          },
          audio: {
            duration_seconds: 161,
          },
        },
        {
          id: 3982053,
          type: 'post',
          slug: 'fatoumata-kebe-letoile-montante-de-lastrophysique-qui-souhaite-depolluer-nos-cieux',
          title: "Fatoumata Kébé, l'étoile montante de l'astrophysique qui souhaite dépolluer nos cieux",
          web_title: 'Fatoumata Kébé, l’étoile montante de l’astrophysique qui souhaite dépolluer nos cieux',
          surtitle: {
            id: 367327,
            slug: 'portrait',
            title: 'Portrait',
            url: 'https://www.humanite.fr/surtitre/portrait',
          },
          chronic: null,
          channel: null,
          excerpt:
            'La native de Seine-Saint-Denis est une figure emblématique de la nouvelle génération de scientifiques engagés pour l’environnement et pour une démocratisation de l’accès aux savoirs. Astronome, elle rêve de devenir astronaute.',
          [STANDFIRST]:
            'La native de Seine-Saint-Denis est une&nbsp;figure emblématique de la nouvelle génération de scientifiques engagés pour l’environnement&nbsp;et pour une démocratisation de l’accès aux savoirs. Astronome, elle rêve de devenir astronaute.',
          published_at: '2026-12-22T11:10:30+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/culture-et-savoir/astronomie/fatoumata-kebe-letoile-montante-de-lastrophysique-qui-souhaite-depolluer-nos-cieux',
          article_format: 'serie',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: false,
          sections: [
            {
              id: 19569,
              slug: 'culture-et-savoir',
              title: 'Culture et savoir',
            },
            {
              id: 19939,
              slug: 'feminisme',
              title: 'Féminisme',
            },
          ],
          signature: [
            {
              id: 197776,
              name: 'Latifa Madani',
              url: 'https://www.humanite.fr/auteur/latifa-madani',
              role: null,
              image: {
                alt: '',
              },
            },
          ],
          reading_time_minutes: 5,
          cover: {
            alt: '',
            credit: '© Renaud BOUCHEZ/SOCIETY/SIGNATURES',
            legend:
              'En 2007, Fatoumata Kébé décroche sa licence en ingénierie mécanique. Elle a 23&nbsp;ans et&nbsp;s’envole vers Tokyo pour suivre des études d’ingénierie spatiale qui lui feront découvrir les nanosatellites.&nbsp;',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/KEBE_HD1Fran-edited.jpg',
            width: 1500,
            height: 1125,
            focal_point: null,
          },
          audio: {
            duration_seconds: 319,
          },
        },
        {
          id: 3985924,
          type: 'post',
          slug: 'pelicot-un-proces-pour-lhistoire-pourquoi-elle-est-pas-partie-avant-sous-couvert-dobjectivite',
          title: 'Affaire Pelicot et objectivité journalistique : les 3 essais à lire cette semaine',
          web_title:
            '« Pelicot, un procès pour l’histoire », « Pourquoi elle est pas partie avant ? », « Sous couvert d’objectivité » : les trois essais à lire cette semaine',
          surtitle: {
            id: 945992,
            slug: 'essais',
            title: 'Essais',
            url: 'https://www.humanite.fr/surtitre/essais',
          },
          chronic: null,
          channel: null,
          excerpt:
            '« L’Humanité » propose sa sélection de trois essais : une BD documentaire de la chroniqueuse et dessinatrice judiciaire, Marion Dubreuil, qui revient sur le procès emblématique des viols de Mazan ; une mise au point vitale sur le contrôle coercitif dans le « continuum féminicidaire » ; et un petit essai écrit par l’un de nos journalistes, Pierre Cazemajor, à lire pour en finir avec le mythe de l’objectivité dans le journalisme.',
          [STANDFIRST]:
            '« L’Humanité » propose sa sélection de trois essais : une BD documentaire de la chroniqueuse et dessinatrice judiciaire, Marion Dubreuil, qui revient sur le procès emblématique des viols de Mazan ; une mise au point vitale sur le contrôle coercitif dans le « continuum féminicidaire » ; et un petit essai écrit par l’un de nos journalistes, Pierre Cazemajor, à lire pour en finir avec le mythe de l’objectivité dans le journalisme.',
          published_at: '2026-12-19T09:52:28+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/culture-et-savoir/bande-dessinee/pelicot-un-proces-pour-lhistoire-pourquoi-elle-est-pas-partie-avant-sous-couvert-dobjectivite',
          article_format: 'critique',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19569,
              slug: 'culture-et-savoir',
              title: 'Culture et savoir',
            },
            {
              id: 19939,
              slug: 'feminisme',
              title: 'Féminisme',
            },
          ],
          signature: [
            {
              id: 197263,
              name: 'Kareen Janselme',
              url: 'https://www.humanite.fr/auteur/kareen-janselme',
              role: null,
              image: {
                alt: '',
              },
            },
          ],
          reading_time_minutes: 4,
          cover: {
            alt: '',
            credit: '',
            legend: '',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2024/01/ESSAIS.jpg',
            width: 1000,
            height: 688,
            focal_point: null,
          },
          audio_url: null,
          audio: null,
        },
        {
          id: 4029009,
          type: 'post',
          slug: 'la-joie-dans-les-luttes-cest-du-serieux',
          title: 'La joie dans les luttes, c’est du sérieux ',
          web_title: 'La joie dans les luttes, c’est du sérieux',
          surtitle: {
            id: 250629,
            slug: 'chronique',
            title: 'Chronique',
            url: 'https://www.humanite.fr/surtitre/chronique',
          },
          chronic: {
            id: 3824755,
            slug: 'carte-blanche-a-youlie-yamamoto',
            title: 'Carte Blanche à Youlie Yamamoto',
            url: 'https://www.humanite.fr/chronique/carte-blanche-a-youlie-yamamoto',
            image: null,
          },
          channel: null,
          excerpt: null,
          [STANDFIRST]: '',
          published_at: '2026-12-19T06:30:16+00:00',
          updated_at: null,
          canonical_url: 'https://www.humanite.fr/feminisme/chronique/la-joie-dans-les-luttes-cest-du-serieux',
          article_format: 'opinion',
          opinion_type: 'chronique',
          orientation: null,
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19939,
              slug: 'feminisme',
              title: 'Féminisme',
            },
            {
              id: 19565,
              slug: 'politique',
              title: 'Politique',
            },
          ],
          signature: [
            {
              id: 3824750,
              name: 'Youlie Yamamoto',
              url: 'https://www.humanite.fr/auteur/youlie-yamamoto',
              role: null,
              image: null,
            },
          ],
          reading_time_minutes: 4,
          cover: {
            alt: '',
            credit: '',
            legend: '',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/08/chronique_Youlie-Yamamoto.png',
            width: 1681,
            height: 927,
            focal_point: null,
          },
          audio: {
            duration_seconds: 239,
          },
        },
        {
          id: 4020158,
          type: 'post',
          slug: 'cest-bien-de-debunker-tout-ca-de-facon-ludique-au-musee-du-patriarcat-on-pointe-labsurdite-des-inegalites-femmes-hommes-avec-humour',
          title: 'Au « Musée du Patriarcat », on pointe l’absurdité des inégalités femmes-hommes avec humour',
          web_title:
            '« C’est bien de débunker tout ça de façon ludique » : au Musée du Patriarcat, on pointe l’absurdité des inégalités femmes-hommes avec humour',
          surtitle: {
            id: 3932831,
            slug: 'le-temps-dagir',
            title: "Le temps d'agir",
            url: 'https://www.humanite.fr/surtitre/le-temps-dagir',
          },
          chronic: null,
          channel: null,
          excerpt:
            'À Paris, un musée éphémère se projette dans l’avenir pour mieux dénoncer et combattre les inégalités de genre et les violences masculines actuelles. Sur un ton décalé, l’exposition pointe les errements de notre présent.',
          [STANDFIRST]:
            'À Paris, un musée éphémère se projette dans l’avenir pour mieux dénoncer et combattre les inégalités de genre et les violences masculines actuelles. Sur un ton décalé, l’exposition pointe les errements de notre présent.',
          published_at: '2026-12-18T08:40:22+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/feminisme/expositions/cest-bien-de-debunker-tout-ca-de-facon-ludique-au-musee-du-patriarcat-on-pointe-labsurdite-des-inegalites-femmes-hommes-avec-humour',
          article_format: 'magazine',
          opinion_type: null,
          orientation: null,
          workflow_mode: 'grand-format',
          direct_flux: null,
          is_premium: true,
          sections: [
            {
              id: 19939,
              slug: 'feminisme',
              title: 'Féminisme',
            },
            {
              id: 19567,
              slug: 'societe',
              title: 'Société',
            },
          ],
          signature: [
            {
              id: 197263,
              name: 'Kareen Janselme',
              url: 'https://www.humanite.fr/auteur/kareen-janselme',
              role: null,
              image: {
                alt: '',
              },
            },
          ],
          reading_time_minutes: 9,
          cover: {
            alt: '',
            credit: "© Ayoub Benkarroum pour l'Humanité",
            legend:
              'Perle Zannis-Peyrot, membre de l’association féministe En avant toute(s), joue la guide de ce musée qui imagine un futur où le patriarcat n’existe plus.',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/2026_12_02_MUSEE_PATRIARCAT_41.jpg',
            width: 1500,
            height: 1001,
            focal_point: null,
          },
          audio_url: null,
          audio: null,
        },
        {
          id: 4025549,
          type: 'post',
          slug: 'desir-lesbien-religion-et-faux-miracles-decryptage-de-the-body-avec-leane-alestra',
          title: 'Désir lesbien, religion et faux miracles : décryptage de THE BODY (avec Léane Alestra)',
          web_title: 'Désir lesbien, religion et faux miracles : décryptage de THE BODY (avec Léane Alestra)',
          surtitle: {
            id: 1107911,
            slug: 'video',
            title: 'Vidéo',
            url: 'https://www.humanite.fr/surtitre/video',
          },
          chronic: null,
          channel: {
            id: 3932024,
            slug: 'scroll',
            title: 'Scroll',
            url: 'https://www.humanite.fr/chaine/scroll',
            app_title: 'Scroll',
          },
          excerpt:
            "Entre esthétique à la Euphoria, lycée catholique élitiste et phénomènes d'hystérie collective : pourquoi tout le monde parle de la série The Body ? Décryptage avec Léane Alestra, cofondatrice du média Problematik, autour de la représentation queer, du désir lesbien et du contrôle des corps en milieu religieux.",
          [STANDFIRST]:
            "Entre esthétique à la Euphoria, lycée catholique élitiste et phénomènes d'hystérie collective : pourquoi tout le monde parle de la série The Body ? Décryptage avec Léane Alestra, cofondatrice du média Problematik, autour de la représentation queer, du désir lesbien et du contrôle des corps en milieu religieux.",
          published_at: '2026-12-12T17:01:29+00:00',
          updated_at: null,
          canonical_url:
            'https://www.humanite.fr/culture-et-savoir/cinema/desir-lesbien-religion-et-faux-miracles-decryptage-de-the-body-avec-leane-alestra',
          article_format: 'video',
          opinion_type: null,
          orientation: 'landscape',
          workflow_mode: 'actu',
          direct_flux: null,
          is_premium: false,
          sections: [
            {
              id: 19569,
              slug: 'culture-et-savoir',
              title: 'Culture et savoir',
            },
            {
              id: 19939,
              slug: 'feminisme',
              title: 'Féminisme',
            },
          ],
          signature: [
            {
              id: 3473824,
              name: 'Melissa Amneris',
              url: 'https://www.humanite.fr/auteur/melissa-amneris',
              role: null,
              image: null,
            },
            {
              id: 3376256,
              name: 'Diane Bonneau',
              url: 'https://www.humanite.fr/auteur/diane-bonneau',
              role: null,
              image: null,
            },
          ],
          reading_time_minutes: 1,
          cover: {
            alt: '',
            credit: '',
            legend: '',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/maxresdefault-6.jpg',
            width: 1280,
            height: 720,
            focal_point: null,
          },
          audio_url: null,
          audio: null,
        },
      ],
      pagination: {
        page: 1,
        per_page: 20,
        total: 1008,
      },
    },
  },
  recording: {
    path: '/wp/posts/4033081/audio',
    query: '',
    answer: {
      id: 4033081,
      duration_seconds: 482,
      url: 'https://www.humanite.fr/wp-content/uploads/2026/12/01MAFEQES2G1GCH9J41CZ7C6VP.mp3',
    },
  },
  search: {
    path: '/wp/search',
    query: '?q=climat&page=1',
    answer: {
      query: 'climat',
      orderby: 'relevance',
      total: 10154,
      total_capped: true,
      articles: {
        items: [
          {
            id: 3962775,
            type: 'post',
            slug: 'climat-transports-industrie-et-energie',
            title: 'Climat, transports, industrie et énergie',
            web_title: 'Climat, transports, industrie et énergie',
            surtitle: null,
            chronic: null,
            channel: null,
            excerpt: null,
            [STANDFIRST]: '',
            published_at: '2026-11-09T11:00:22+00:00',
            updated_at: null,
            canonical_url: 'https://www.humanite.fr/en-debat/cop31/climat-transports-industrie-et-energie',
            article_format: 'opinion',
            opinion_type: 'tribune',
            orientation: null,
            workflow_mode: 'grand-format',
            direct_flux: null,
            is_premium: true,
            sections: [
              {
                id: 19575,
                slug: 'en-debat',
                title: 'En débat',
              },
            ],
            signature: [
              {
                id: 197385,
                name: 'Gérard Le Puill',
                url: 'https://www.humanite.fr/auteur/gerard-le-puill',
                role: null,
                image: {
                  alt: '',
                },
              },
            ],
            reading_time_minutes: 5,
            cover: {
              alt: '',
              credit: '',
              legend: '',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/11/Vignette_2024_tribune_97bbf4_1a6b64.webp',
              width: 1023,
              height: 564,
              focal_point: null,
            },
            audio: {
              duration_seconds: 298,
            },
          },
          {
            id: 3890436,
            type: 'post',
            slug: 'face-a-la-desinformation-climatique-de-cnews-lassociation-quotaclimat-saisit-larcom',
            title: 'Face à la désinformation climatique de CNews, l’association QuotaClimat saisit l’Arcom',
            web_title: 'Face à la désinformation climatique de CNews, l’association QuotaClimat saisit l’Arcom',
            surtitle: {
              id: 366486,
              slug: 'actu',
              title: 'Actu',
              url: 'https://www.humanite.fr/surtitre/actu',
            },
            chronic: null,
            channel: null,
            excerpt:
              'Avec la fondation Jean Jaurès, QuotaClimat a visionné 75 heures de séquences consacrées à l’environnement sur quatre chaînes d’info en continu, en juillet 2025. L’association a saisi l’Arcom pour manquements de CNews à ses obligations en matière de pluralisme.',
            [STANDFIRST]:
              'Avec la fondation Jean Jaurès, QuotaClimat a visionné 75&nbsp;heures de séquences consacrées à l’environnement sur quatre chaînes d’info en continu, en juillet 2025. L’association a saisi l’Arcom pour manquements de CNews à ses obligations en matière de pluralisme.',
            published_at: '2026-10-05T12:31:57+00:00',
            updated_at: null,
            canonical_url:
              'https://www.humanite.fr/environnement/cnews/face-a-la-desinformation-climatique-de-cnews-lassociation-quotaclimat-saisit-larcom',
            article_format: 'classic',
            opinion_type: null,
            orientation: null,
            workflow_mode: 'web',
            direct_flux: null,
            is_premium: true,
            sections: [
              {
                id: 19610,
                slug: 'environnement',
                title: 'Environnement',
              },
              {
                id: 19570,
                slug: 'medias',
                title: 'Médias',
              },
            ],
            signature: [
              {
                id: 1619784,
                name: 'Jessica Stephan',
                url: 'https://www.humanite.fr/auteur/jessica-stephan',
                role: 'Journaliste environnement au service société',
                image: null,
              },
            ],
            reading_time_minutes: 2,
            cover: {
              alt: '',
              credit: '© Raphael Lafargue/ABACAPRESS.COM',
              legend:
                'Au-delà de la sous-médiatisation du sujet, QuotaClimat et la fondation Jean Jaurès ont recensé 63 cas de mésinformation sur CNews sur les 75&nbsp;heures visionnées.',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/10/ABACA_1002482_116.jpg',
              width: 1500,
              height: 1001,
              focal_point: null,
            },
            audio_url: null,
            audio: null,
          },
          {
            id: 3884540,
            type: 'post',
            slug: 'changement-climatique-et-reflexion-en-silo',
            title: 'Changement climatique et réflexion en silo !',
            web_title: 'Changement climatique et réflexion en silo !',
            surtitle: null,
            chronic: null,
            channel: null,
            excerpt:
              'Le terme « réflexion en silo » est utilisé pour expliquer un raisonnement qui privilégie des objectifs particuliers au détriment d’une vision globale et de l’intérêt général. Elle est de plus en plus fréquente dans le cadre de la mondialisation de l’économie, y compris dans les entreprises de la coopération agricole en France.',
            [STANDFIRST]:
              'Le terme «&nbsp;réflexion en silo&nbsp;» est utilisé pour expliquer un raisonnement qui privilégie des objectifs particuliers au détriment d’une vision globale et de l’intérêt général. Elle est de plus en plus fréquente dans le cadre de la mondialisation de l’économie, y compris dans les entreprises de la coopération agricole en France.',
            published_at: '2026-10-01T12:27:47+00:00',
            updated_at: null,
            canonical_url: 'https://www.humanite.fr/en-debat/agriculture/changement-climatique-et-reflexion-en-silo',
            article_format: 'opinion',
            opinion_type: 'tribune',
            orientation: null,
            workflow_mode: 'web',
            direct_flux: null,
            is_premium: true,
            sections: [
              {
                id: 19575,
                slug: 'en-debat',
                title: 'En débat',
              },
            ],
            signature: [
              {
                id: 197385,
                name: 'Gérard Le Puill',
                url: 'https://www.humanite.fr/auteur/gerard-le-puill',
                role: null,
                image: {
                  alt: '',
                },
              },
            ],
            reading_time_minutes: 5,
            cover: {
              alt: '',
              credit: '',
              legend: '',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/10/Vignette_2024_tribune_97bbf4.webp',
              width: 1023,
              height: 564,
              focal_point: null,
            },
            audio: {
              duration_seconds: 333,
            },
          },
          {
            id: 3838699,
            type: 'post',
            slug: 'rechauffement-climatique-et-contenu-de-nos-assiettes',
            title: 'Réchauffement climatique et contenu de nos assiettes',
            web_title: 'Réchauffement climatique et contenu de nos assiettes',
            surtitle: {
              id: 250671,
              slug: 'tribune',
              title: 'Tribune',
              url: 'https://www.humanite.fr/surtitre/tribune',
            },
            chronic: null,
            channel: null,
            excerpt: null,
            [STANDFIRST]: '',
            published_at: '2026-09-08T14:39:32+00:00',
            updated_at: null,
            canonical_url:
              'https://www.humanite.fr/en-debat/agriculture/rechauffement-climatique-et-contenu-de-nos-assiettes',
            article_format: 'opinion',
            opinion_type: 'tribune',
            orientation: null,
            workflow_mode: 'web',
            direct_flux: null,
            is_premium: false,
            sections: [
              {
                id: 19575,
                slug: 'en-debat',
                title: 'En débat',
              },
            ],
            signature: [
              {
                id: 197385,
                name: 'Gérard Le Puill',
                url: 'https://www.humanite.fr/auteur/gerard-le-puill',
                role: null,
                image: {
                  alt: '',
                },
              },
            ],
            reading_time_minutes: 5,
            cover: {
              alt: '',
              credit: '',
              legend: '',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/08/Vignette_2024_tribune_97bbf4.webp',
              width: 1023,
              height: 564,
              focal_point: null,
            },
            audio: {
              duration_seconds: 358,
            },
          },
          {
            id: 4006975,
            type: 'post',
            slug: 'conge-climatique-ecrivons-une-nouvelle-page-du-progres-social',
            title: 'Congé climatique : écrivons une nouvelle page du progrès social',
            web_title: 'Congé climatique : écrivons une nouvelle page du progrès social',
            surtitle: {
              id: 250671,
              slug: 'tribune',
              title: 'Tribune',
              url: 'https://www.humanite.fr/surtitre/tribune',
            },
            chronic: null,
            channel: null,
            excerpt:
              'Jeudi 3 décembre, à l’Assemblée nationale, le groupe écologiste et social défendra une proposition de loi visant à la création d’un congé climatique. Il s’agit de permettre à chaque salarié de bénéficier de jusqu’à cinq jours de congé indemnisés par an en cas d’aléa climatique extrême. Les signataires de ce texte appellent à adopter ce texte.',
            [STANDFIRST]:
              'Jeudi 3 décembre, à l’Assemblée nationale, le groupe écologiste et social défendra une proposition de loi visant à la création d’un congé climatique. Il s’agit de permettre à chaque salarié de bénéficier de jusqu’à cinq jours de congé indemnisés par an en cas d’aléa climatique extrême. Les signataires de ce texte appellent à adopter ce texte.',
            published_at: '2026-12-03T11:38:00+00:00',
            updated_at: null,
            canonical_url:
              'https://www.humanite.fr/en-debat/assemblee-nationale/conge-climatique-ecrivons-une-nouvelle-page-du-progres-social',
            article_format: 'opinion',
            opinion_type: 'tribune',
            orientation: null,
            workflow_mode: 'grand-format',
            direct_flux: null,
            is_premium: false,
            sections: [
              {
                id: 19575,
                slug: 'en-debat',
                title: 'En débat',
              },
            ],
            signature: [
              {
                id: 198345,
                name: 'Tribunes',
                url: 'https://www.humanite.fr/auteur/tribunes',
                role: null,
                image: {
                  alt: '',
                },
              },
            ],
            reading_time_minutes: 4,
            cover: {
              alt: '',
              credit: '',
              legend: '',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/Vignette_2024_tribune_97bbf4.webp',
              width: 1023,
              height: 564,
              focal_point: null,
            },
            audio: {
              duration_seconds: 255,
            },
          },
          {
            id: 3913444,
            type: 'post',
            slug: 'chateau-de-versailles-cite-de-carcassonne-vignobles-de-bourgogne-le-patrimoine-francais-est-menace-par-le-rechauffement-climatique-selon-le-reseau-action-climat',
            title:
              'Château de Versailles, cité de Carcassonne, vignobles de Bourgogne… le patrimoine français est menacé par le réchauffement climatique, selon le Réseau action climat',
            web_title:
              'Château de Versailles, cité de Carcassonne, vignobles de Bourgogne… le patrimoine français est menacé par le réchauffement climatique, selon le Réseau action climat',
            surtitle: {
              id: 1578880,
              slug: 'environnement',
              title: 'Environnement',
              url: 'https://www.humanite.fr/surtitre/environnement',
            },
            chronic: null,
            channel: null,
            excerpt:
              'L’ONG a mené une étude sur 20 sites emblématiques français qui démontre que les risques du réchauffement climatique pèsent également sur le patrimoine. Si l’adaptation est nécessaire, limiter le changement climatique l’est tout autant pour l’association.',
            [STANDFIRST]:
              'L’ONG a mené une étude sur 20 sites emblématiques français qui démontre que les risques du réchauffement climatique pèsent également sur le patrimoine. Si l’adaptation est nécessaire, limiter le changement climatique l’est tout autant pour l’association.',
            published_at: '2026-10-15T10:23:55+00:00',
            updated_at: null,
            canonical_url:
              'https://www.humanite.fr/culture-et-savoir/patrimoine/chateau-de-versailles-cite-de-carcassonne-vignobles-de-bourgogne-le-patrimoine-francais-est-menace-par-le-rechauffement-climatique-selon-le-reseau-action-climat',
            article_format: 'classic',
            opinion_type: null,
            orientation: null,
            workflow_mode: 'actu',
            direct_flux: null,
            is_premium: false,
            sections: [
              {
                id: 19569,
                slug: 'culture-et-savoir',
                title: 'Culture et savoir',
              },
              {
                id: 19610,
                slug: 'environnement',
                title: 'Environnement',
              },
            ],
            signature: [
              {
                id: 1619784,
                name: 'Jessica Stephan',
                url: 'https://www.humanite.fr/auteur/jessica-stephan',
                role: 'Journaliste environnement au service société',
                image: null,
              },
            ],
            reading_time_minutes: 2,
            cover: {
              alt: '',
              credit: '©Getty Images/iStock',
              legend:
                'Le château de Versailles est exposé aux chaleurs extrêmes, incendies, inondations, retrait-gonflement des argiles…',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/10/chateau-versailles-1-edited.jpg',
              width: 1500,
              height: 845,
              focal_point: null,
            },
            audio: {
              duration_seconds: 146,
            },
          },
        ],
        pagination: {
          page: 1,
          per_page: 20,
          total: 10000,
          capped: true,
          has_more: true,
        },
      },
      videos: {
        items: [
          {
            id: 3971777,
            type: 'video',
            slug: 'comment-lagrobusiness-profite-de-la-crise-climatique-avec-oxfam',
            title: "Comment l'agrobusiness profite de la crise climatique",
            web_title: 'Comment l’agrobusiness profite de la crise climatique – Avec Oxfam',
            surtitle: {
              id: 250632,
              slug: 'decryptage',
              title: 'Décryptage',
              url: 'https://www.humanite.fr/surtitre/decryptage',
            },
            chronic: null,
            channel: {
              id: 3931533,
              slug: 'le-sens-de-lactu',
              title: "Le sens de l'actu",
              url: 'https://www.humanite.fr/chaine/le-sens-de-lactu',
              app_title: "Le sens de l'actu",
            },
            excerpt: null,
            [STANDFIRST]: null,
            published_at: '2026-11-16T18:00:31+00:00',
            updated_at: null,
            canonical_url:
              'https://www.humanite.fr/environnement/agro-industrie/comment-lagrobusiness-profite-de-la-crise-climatique-avec-oxfam',
            article_format: 'video',
            opinion_type: null,
            workflow_mode: 'actu',
            direct_flux: null,
            is_premium: false,
            sections: [
              {
                id: 19610,
                slug: 'environnement',
                title: 'Environnement',
              },
            ],
            signature: [
              {
                id: 197133,
                name: 'Cécile Rousseau',
                url: 'https://www.humanite.fr/auteur/cecile-rousseau',
                role: null,
                image: null,
              },
            ],
            reading_time_minutes: 1,
            cover: {
              alt: '',
              credit: '',
              legend: '',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/11/maxresdefault-4-1.webp',
              width: 1280,
              height: 720,
              focal_point: null,
            },
            audio: {
              duration_seconds: 41,
            },
            provider: 'youtube',
            provider_id: 'EbEtpj7DKig',
            source_url: 'https://youtu.be/EbEtpj7DKig',
            embed_url: 'https://www.youtube.com/embed/EbEtpj7DKig',
            orientation: 'landscape',
            duration_iso8601: 'PT16M6S',
            thumbnail_url: 'https://www.humanite.fr/wp-content/uploads/2026/11/maxresdefault-4-1.webp?w=1200',
            video_origin: 'video_url',
            fallback: null,
            related_article: {
              id: 3968427,
              type: 'post',
              slug: 'la-cop-31-face-a-la-course-aux-profits',
              title: 'La COP 31 face à la course aux profits',
              web_title: 'La COP 31 face à la course aux profits',
              surtitle: null,
              chronic: null,
              channel: null,
              excerpt: null,
              [STANDFIRST]: '',
              published_at: '2026-11-12T09:00:16+00:00',
              updated_at: null,
              canonical_url: 'https://www.humanite.fr/en-debat/cop31/la-cop-31-face-a-la-course-aux-profits',
              article_format: 'opinion',
              opinion_type: 'tribune',
              orientation: null,
              workflow_mode: 'grand-format',
              direct_flux: null,
              is_premium: true,
              sections: [
                {
                  id: 19575,
                  slug: 'en-debat',
                  title: 'En débat',
                },
              ],
              signature: [
                {
                  id: 197385,
                  name: 'Gérard Le Puill',
                  url: 'https://www.humanite.fr/auteur/gerard-le-puill',
                  role: null,
                  image: {
                    alt: '',
                  },
                },
              ],
              reading_time_minutes: 5,
              cover: {
                alt: '',
                credit: '',
                legend: '',
                source_url:
                  'https://www.humanite.fr/wp-content/uploads/2026/11/Vignette_2024_tribune_97bbf4_96aa9a.webp',
                width: 1023,
                height: 564,
                focal_point: null,
              },
              audio_url: null,
              audio: {
                duration_seconds: 353,
                url: null,
              },
            },
          },
          {
            id: 3991601,
            type: 'video',
            slug: 'fiasco-de-la-cop31-la-victoire-des-lobbys-contre-le-climat',
            title: 'Fiasco de la COP31 : la victoire des lobbys contre le climat',
            web_title: 'Fiasco de la COP31 : la victoire des lobbys contre le climat',
            surtitle: {
              id: 1107911,
              slug: 'video',
              title: 'Vidéo',
              url: 'https://www.humanite.fr/surtitre/video',
            },
            chronic: null,
            channel: {
              id: 3931533,
              slug: 'le-sens-de-lactu',
              title: "Le sens de l'actu",
              url: 'https://www.humanite.fr/chaine/le-sens-de-lactu',
              app_title: "Le sens de l'actu",
            },
            excerpt:
              'Les lobbyistes des hydrocarbures sont les grands gagnants du fiasco qui s’est joué dimanche, au dénouement du sommet onusien sur le climat, en Turquie. Le multilatéralisme, déjà bien en peine, en est le grand perdant.',
            [STANDFIRST]:
              'Les lobbyistes des hydrocarbures sont les grands gagnants du fiasco qui s’est joué dimanche, au dénouement du sommet onusien sur le climat, en Turquie. Le multilatéralisme, déjà bien en peine, en est le grand perdant.',
            published_at: '2026-11-24T09:28:46+00:00',
            updated_at: null,
            canonical_url:
              'https://www.humanite.fr/environnement/climat/fiasco-de-la-cop31-la-victoire-des-lobbys-contre-le-climat',
            article_format: 'video',
            opinion_type: null,
            workflow_mode: 'actu',
            direct_flux: null,
            is_premium: false,
            sections: [
              {
                id: 19610,
                slug: 'environnement',
                title: 'Environnement',
              },
            ],
            signature: [
              {
                id: 198403,
                name: 'Antoine Portoles',
                url: 'https://www.humanite.fr/auteur/antoine-portoles',
                role: 'Journaliste environnement à la rubrique "International"',
                image: {
                  alt: '',
                },
              },
              {
                id: 198388,
                name: 'Théo Bourrieau',
                url: 'https://www.humanite.fr/auteur/theo-bourrieau',
                role: 'Journaliste',
                image: {
                  alt: '',
                },
              },
            ],
            reading_time_minutes: 1,
            cover: {
              alt: '',
              credit: '',
              legend: '',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/11/cop31-minia.webp',
              width: 1280,
              height: 720,
              focal_point: null,
            },
            audio_url: null,
            audio: null,
            provider: 'dailymotion',
            provider_id: 'xbz7f92',
            source_url: 'https://dai.ly/xbz7f92',
            embed_url: 'https://geo.dailymotion.com/player/xvz1u.html?video=xbz7f92',
            orientation: 'landscape',
            duration_iso8601: 'PT24M19S',
            thumbnail_url: 'https://www.humanite.fr/wp-content/uploads/2026/11/cop31-minia.webp?w=1200',
            video_origin: 'video_url',
            fallback: null,
            related_article: {
              id: 3989377,
              type: 'post',
              slug: 'refus-de-lue-de-financer-ladaptation-des-pays-vulnerables-victoire-des-lobbys-avec-le-fiasco-de-la-cop31-les-masques-sont-tombes',
              title:
                'COP31 : à Antalya, les masques sont tombés Les lobbyistes des hydrocarbures grands gagnants du fiasco de la COP31 : à Antalya, les masques sont tombés',
              web_title:
                'Refus de l’UE de financer l’adaptation des pays vulnérables, victoire des lobbys : avec le fiasco de la COP31, les  masques sont tombés',
              surtitle: {
                id: 250622,
                slug: 'analyse',
                title: 'Analyse',
                url: 'https://www.humanite.fr/surtitre/analyse',
              },
              chronic: null,
              channel: null,
              excerpt:
                'Les lobbyistes des hydrocarbures sont les grands gagnants du fiasco qui s’est joué dimanche, au dénouement du sommet onusien sur le climat, en Turquie. Le multilatéralisme, déjà bien en peine, en est le grand perdant.',
              [STANDFIRST]:
                'Les lobbyistes des hydrocarbures sont les grands gagnants du fiasco qui s’est joué dimanche, au dénouement du sommet onusien sur le climat, en Turquie. Le multilatéralisme, déjà bien en peine, en est le grand perdant.',
              published_at: '2026-11-23T15:46:01+00:00',
              updated_at: null,
              canonical_url:
                'https://www.humanite.fr/environnement/climat/refus-de-lue-de-financer-ladaptation-des-pays-vulnerables-victoire-des-lobbys-avec-le-fiasco-de-la-cop31-les-masques-sont-tombes',
              article_format: 'classic',
              opinion_type: null,
              orientation: null,
              workflow_mode: 'grand-format',
              direct_flux: null,
              is_premium: true,
              sections: [
                {
                  id: 19610,
                  slug: 'environnement',
                  title: 'Environnement',
                },
              ],
              signature: [
                {
                  id: 198403,
                  name: 'Antoine Portoles',
                  url: 'https://www.humanite.fr/auteur/antoine-portoles',
                  role: 'Journaliste environnement à la rubrique "International"',
                  image: {
                    alt: '',
                  },
                },
              ],
              reading_time_minutes: 5,
              cover: {
                alt: '',
                credit: '© Yasin AKGUL / AFP',
                legend:
                  'Durant cette COP : aucune avancée ni sur la sortie des énergies fossiles ni sur le financement des politiques d’atténuation et d’adaptation pour les pays les plus vulnérables face au changement climatique.',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/11/COP31_9195d0.jpg',
                width: 1500,
                height: 1001,
                focal_point: null,
              },
              audio_url: null,
              audio: {
                duration_seconds: 315,
                url: null,
              },
            },
          },
          {
            id: 4039748,
            type: 'video',
            slug: 'nucleaire-ia-reindustrialisation-que-contient-empreinte-2050-le-plan-climat-du-pcf',
            title: 'Nucléaire, IA, réindustrialisation : que contient Empreinte 2050, le plan climat du PCF',
            web_title: 'Nucléaire, IA, réindustrialisation : que contient Empreinte 2050, le plan climat du PCF',
            surtitle: {
              id: 1107911,
              slug: 'video',
              title: 'Vidéo',
              url: 'https://www.humanite.fr/surtitre/video',
            },
            chronic: null,
            channel: {
              id: 3931533,
              slug: 'le-sens-de-lactu',
              title: "Le sens de l'actu",
              url: 'https://www.humanite.fr/chaine/le-sens-de-lactu',
              app_title: "Le sens de l'actu",
            },
            excerpt: null,
            [STANDFIRST]: null,
            published_at: '2026-12-22T08:01:20+00:00',
            updated_at: null,
            canonical_url:
              'https://www.humanite.fr/environnement/climat/nucleaire-ia-reindustrialisation-que-contient-empreinte-2050-le-plan-climat-du-pcf',
            article_format: 'video',
            opinion_type: null,
            workflow_mode: 'actu',
            direct_flux: null,
            is_premium: false,
            sections: [
              {
                id: 19610,
                slug: 'environnement',
                title: 'Environnement',
              },
              {
                id: 19565,
                slug: 'politique',
                title: 'Politique',
              },
            ],
            signature: [
              {
                id: 197482,
                name: 'Cyprien Caddeo',
                url: 'https://www.humanite.fr/auteur/cyprien-caddeo',
                role: null,
                image: {
                  alt: '',
                },
              },
              {
                id: 197145,
                name: 'Gaël De Santis',
                url: 'https://www.humanite.fr/auteur/gael-de-santis',
                role: null,
                image: null,
              },
            ],
            reading_time_minutes: 1,
            cover: {
              alt: '',
              credit: '',
              legend: '',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/x480-3.jpeg',
              width: 853,
              height: 480,
              focal_point: null,
            },
            audio: {
              duration_seconds: 48,
            },
            provider: 'dailymotion',
            provider_id: 'knWUlu664kgJf8NNOzI',
            source_url: 'https://dai.ly/knWUlu664kgJf8NNOzI',
            embed_url: 'https://geo.dailymotion.com/player/xvz1u.html?video=knWUlu664kgJf8NNOzI',
            orientation: 'landscape',
            duration_iso8601: 'PT39M9S',
            thumbnail_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/x480-3.jpeg?w=853',
            video_origin: 'video_url',
            fallback: null,
            related_article: {
              id: 4029031,
              type: 'post',
              slug: 'climat-le-pcf-devoile-son-plan-pour-la-neutralite-carbone',
              title: 'Climat : le PCF dévoile son plan pour la neutralité carbone',
              web_title: 'Climat : le PCF dévoile son plan pour la neutralité carbone',
              surtitle: {
                id: 366486,
                slug: 'actu',
                title: 'Actu',
                url: 'https://www.humanite.fr/surtitre/actu',
              },
              chronic: null,
              channel: null,
              excerpt:
                'Le Parti communiste français a présenté lundi 14 décembre la version actualisée de son plan Empreinte 2050 pour sortir des énergies fossiles et atteindre la neutralité carbone. Parmi les nouveautés : un plan adaptation et un frein au développement des data centers.',
              [STANDFIRST]:
                'Le Parti communiste français a présenté lundi 14 décembre la version actualisée de son plan Empreinte 2050 pour sortir des énergies fossiles et atteindre la neutralité carbone. Parmi les nouveautés : un plan adaptation et un frein au développement des data centers.',
              published_at: '2026-12-14T19:24:54+00:00',
              updated_at: null,
              canonical_url:
                'https://www.humanite.fr/environnement/ecologie/climat-le-pcf-devoile-son-plan-pour-la-neutralite-carbone',
              article_format: 'classic',
              opinion_type: null,
              orientation: null,
              workflow_mode: 'actu',
              direct_flux: null,
              is_premium: true,
              sections: [
                {
                  id: 19610,
                  slug: 'environnement',
                  title: 'Environnement',
                },
                {
                  id: 19565,
                  slug: 'politique',
                  title: 'Politique',
                },
              ],
              signature: [
                {
                  id: 197145,
                  name: 'Gaël De Santis',
                  url: 'https://www.humanite.fr/auteur/gael-de-santis',
                  role: null,
                  image: null,
                },
              ],
              reading_time_minutes: 4,
              cover: {
                alt: '',
                credit: '© Laurent Grandguillot/REA',
                legend:
                  'Le nouveau plan Empreinte 2050 prévoit de tripler le réseau de lignes à longue distance pour réduire l’utilisation des&nbsp;voitures.',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/p8-climat-pcf-2_MAR.jpg',
                width: 1500,
                height: 845,
                focal_point: null,
              },
              audio_url: null,
              audio: {
                duration_seconds: 251,
                url: null,
              },
            },
          },
          {
            id: 3676627,
            type: 'video',
            slug: 'climat-repondre-a-ceux-qui-desinforment-entretien-avec-serge-zaka',
            title: 'Climat : répondre à ceux qui désinforment – Entretien avec Serge Zaka',
            web_title: 'Climat : répondre à ceux qui désinforment – Entretien avec Serge Zaka',
            surtitle: {
              id: 1107911,
              slug: 'video',
              title: 'Vidéo',
              url: 'https://www.humanite.fr/surtitre/video',
            },
            chronic: null,
            channel: {
              id: 355513,
              slug: 'entretiens',
              title: 'Entretiens',
              url: 'https://www.humanite.fr/chaine/entretiens',
              app_title: 'Entretiens',
            },
            excerpt:
              "Il fait 33 degrés à Paris au mois de mai, mais à la vague de chaleur s'ajoute une vague de haine climatosceptique. La France étouffe. Serge Zaka, ingénieur agronome spécialiste en agroclimatologie, assure sur les réseaux sociaux le rôle de lanceur d'alerte et de débunker face aux fake news de plus en plus nombreuses sur le climat. Il est notre invité au micro de Cyprien Caddeo. Retrouvez Data climat : https://dataclimat.fr",
            [STANDFIRST]:
              "Il fait 33 degrés à Paris au mois de mai, mais à la vague de chaleur s'ajoute une vague de haine climatosceptique. La France étouffe. Serge Zaka, ingénieur agronome spécialiste en agroclimatologie, assure sur les réseaux sociaux le rôle de lanceur d'alerte et de débunker face aux fake news de plus en plus nombreuses sur le climat. Il est notre invité au micro de Cyprien Caddeo. <br><br>Retrouvez Data climat : https://dataclimat.fr",
            published_at: '2026-05-30T10:01:29+00:00',
            updated_at: null,
            canonical_url:
              'https://www.humanite.fr/environnement/climat/climat-repondre-a-ceux-qui-desinforment-entretien-avec-serge-zaka',
            article_format: 'video',
            opinion_type: null,
            workflow_mode: 'web',
            direct_flux: null,
            is_premium: false,
            sections: [
              {
                id: 19610,
                slug: 'environnement',
                title: 'Environnement',
              },
              {
                id: 19565,
                slug: 'politique',
                title: 'Politique',
              },
            ],
            signature: [
              {
                id: 197482,
                name: 'Cyprien Caddeo',
                url: 'https://www.humanite.fr/auteur/cyprien-caddeo',
                role: null,
                image: {
                  alt: '',
                },
              },
            ],
            reading_time_minutes: 1,
            cover: {
              alt: '',
              credit: '',
              legend: '',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2026/05/maxresdefault-8.webp',
              width: 1280,
              height: 720,
              focal_point: null,
            },
            audio_url: null,
            audio: null,
            provider: 'dailymotion',
            provider_id: 'xblx93a',
            source_url: 'https://www.dailymotion.com/video/xblx93a',
            embed_url: 'https://geo.dailymotion.com/player/xvz1u.html?video=xblx93a',
            orientation: 'landscape',
            duration_iso8601: 'PT20M43S',
            thumbnail_url: 'https://www.humanite.fr/wp-content/uploads/2026/05/maxresdefault-8.webp?w=1200',
            video_origin: 'video_url',
            fallback: null,
            related_article: null,
          },
          {
            id: 2024657,
            type: 'video',
            slug: 'inegalites-climat-ca-urge',
            title: 'Inégalités, climat…ça urge !',
            web_title: 'Inégalités, climat…ça urge !',
            surtitle: null,
            chronic: null,
            channel: null,
            excerpt: null,
            [STANDFIRST]: null,
            published_at: '2019-09-15T16:10:14+00:00',
            updated_at: null,
            canonical_url: 'https://www.humanite.fr/-/climat/inegalites-climat-ca-urge',
            article_format: 'video',
            opinion_type: null,
            workflow_mode: 'web',
            direct_flux: null,
            is_premium: false,
            sections: [],
            signature: [],
            reading_time_minutes: 1,
            cover: {
              alt: 'maxresdefault',
              credit: '',
              legend: '',
              source_url: 'https://www.humanite.fr/wp-content/uploads/2019/09/maxresdefault_115.jpg',
              width: 1280,
              height: 720,
              focal_point: null,
            },
            audio_url: null,
            audio: null,
            provider: 'dailymotion',
            provider_id: 'xblto8i',
            source_url: 'https://www.dailymotion.com/video/xblto8i',
            embed_url: 'https://geo.dailymotion.com/player/xvz1u.html?video=xblto8i',
            orientation: 'landscape',
            duration_iso8601: 'PT4M48S',
            thumbnail_url: 'https://s1.dmcdn.net/v/fr63o1gp3jJCN1jTt/x480',
            video_origin: 'video_url',
            fallback: null,
            related_article: null,
          },
        ],
        pagination: {
          page: 1,
          per_page: 20,
          total: 154,
          capped: false,
          has_more: true,
        },
      },
    },
  },
  link: {
    path: '/links/resolve',
    query:
      '?url=https%3A%2F%2Fwww.humanite.fr%2Fmonde%2Fantiquite%2Fla-plus-belle-des-rares-oeuvres-de-ce-type-datant-de-la-periode-classique-une-mosaique-titanesque-dalexandre-le-grand-exhumee-en-grece',
    answer: {
      destination: 'app',
      type: 'article',
      id: 4047245,
      slug: 'la-plus-belle-des-rares-oeuvres-de-ce-type-datant-de-la-periode-classique-une-mosaique-titanesque-dalexandre-le-grand-exhumee-en-grece',
      url: 'https://www.humanite.fr/monde/antiquite/la-plus-belle-des-rares-oeuvres-de-ce-type-datant-de-la-periode-classique-une-mosaique-titanesque-dalexandre-le-grand-exhumee-en-grece',
      params: {},
      ttl: 86400,
    },
  },
  articles: {
    'classic/bought/related_article': {
      path: '/wp/posts/4033081',
      query: '',
      answer: {
        id: 4033081,
        type: 'post',
        slug: 'il-ny-a-pas-dautre-choix-il-faut-y-aller-et-faire-notre-travail-en-ukraine-les-droits-des-travailleurs-lautre-front-de-la-guerre',
        title: "Ukraine : les droits des travailleurs, l'autre front de la guerre",
        web_title:
          '« Il n’y a pas d’autre choix. Il faut y aller et faire notre travail » : en Ukraine, les droits des travailleurs, l’autre front de la guerre',
        surtitle: {
          id: 250667,
          slug: 'reportage',
          title: 'Reportage',
          url: 'https://www.humanite.fr/surtitre/reportage',
        },
        chronic: null,
        channel: null,
        excerpt:
          "Sous les bombes à Kharkiv, au nord-est de l'Ukraine, un autre front se joue : celui des travailleurs qui réparent les infrastructures énergétiques et assurent le quotidien, malgré des salaires rognés par la guerre et la dérégulation du droit du travail.",
        [STANDFIRST]:
          "Sous les bombes à Kharkiv, au nord-est de l'Ukraine, un autre front se joue : celui des travailleurs qui réparent les infrastructures énergétiques et assurent le quotidien, malgré des salaires rognés par la guerre et la dérégulation du droit du travail.",
        published_at: '2026-12-22T18:02:40+00:00',
        updated_at: null,
        canonical_url:
          'https://www.humanite.fr/monde/guerre-en-ukraine/il-ny-a-pas-dautre-choix-il-faut-y-aller-et-faire-notre-travail-en-ukraine-les-droits-des-travailleurs-lautre-front-de-la-guerre',
        article_format: 'classic',
        opinion_type: null,
        orientation: null,
        workflow_mode: 'grand-format',
        direct_flux: null,
        is_premium: true,
        sections: [
          {
            id: 19568,
            slug: 'monde',
            title: 'Monde',
          },
        ],
        signature: [
          {
            id: 3102402,
            name: 'Nicolas Cleuet',
            url: 'https://www.humanite.fr/auteur/nicolas-cleuet',
            role: null,
            image: null,
          },
        ],
        reading_time_minutes: 7,
        cover: {
          alt: '',
          credit: '© Nicolas Cleuet / Le Pictorium',
          legend:
            '«&nbsp;Depuis presque cinq ans, nous intervenons sous les bombardements, dans le hurlement des sirènes. D’autres sont mobilisés, mais nous, nous sommes exemptés de services militaires. Nous servons sur le front de l’énergie&nbsp;», raconte Sergeï Ivanovytch.',
          source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/2026-12-22-Ncleuet-Ukr-ClasseOuvriere-11.jpg',
          width: 1500,
          height: 1001,
          focal_point: null,
        },
        audio: {
          duration_seconds: 482,
        },
        main_video: null,
        visible_content_html:
          '<p class="wp-block-paragraph"><em>Kharkiv (Ukraine), correspondance particulière.</em></p><p class="wp-block-paragraph">Pour la quatrième ou peut-être la cinquième fois de la journée, <a href="https://www.humanite.fr/monde/donbass/le-sang-a-assez-coule-apres-trois-ans-de-guerre-les-ukrainiens-aspirent-a-la-paix">les sirènes hurlent dans Kharki</a>, au nord-est de l’Ukraine. En ce début d’hiver, les attaques aériennes se multiplient sur la deuxième ville d’Ukraine. Elles visent en priorité <a href="https://www.humanite.fr/monde/adhesion-union-europeenne/les-attaques-a-kiev-visent-directement-ce-qui-permet-a-la-societe-de-fonctionner-en-ukraine-lintensification-de-la-guerre-aerienne-provoque-une-vague-de-deplac">les infrastructures critiques</a>, l’électricité, le chauffage et l’eau. Le quartier de Novobavarsky, à l’ouest, a été touché à plusieurs reprises en décembre. La brigade de Sergeï Ivanovytch a garé son vieux camion-atelier GAZ-53 au fond d’une cour, derrière des khrouchtchevka, ces petits immeubles en brique rouge caractéristiques des années 1960.</p><p class="wp-block-paragraph">L’équipe d’électriciens termine le remplacement d’un vieux transformateur soviétique par un équipement européen fourni par le fonds de soutien à l’énergie pour l’Ukraine. <em>« Cette fois-ci, nous avons installé du matériel neuf. Le plus souvent, nous devons faire appel à la débrouillardise des électriciens pour trouver de vieilles pièces de rechange et comprendre des plans vieux de plus de cinquante ans »</em>, explique-t-il.</p><p class="wp-block-paragraph">Emmitouflé dans sa veste de chantier, un...</p>',
        preview_is_full: false,
        footnotes: [],
        visible_content: [],
        content_version: 1,
        full_content_html:
          '\n<p class="wp-block-paragraph"><em>Kharkiv (Ukraine), correspondance particulière.</em></p>\n\n<p class="wp-block-paragraph">Pour la quatrième ou peut-être la cinquième fois de la journée, <a href="https://www.humanite.fr/monde/donbass/le-sang-a-assez-coule-apres-trois-ans-de-guerre-les-ukrainiens-aspirent-a-la-paix">les sirènes hurlent dans Kharki</a>, au nord-est de l&#8217;Ukraine. En ce début d’hiver, les attaques aériennes se multiplient sur la deuxième ville d’Ukraine. Elles visent en priorité <a href="https://www.humanite.fr/monde/adhesion-union-europeenne/les-attaques-a-kiev-visent-directement-ce-qui-permet-a-la-societe-de-fonctionner-en-ukraine-lintensification-de-la-guerre-aerienne-provoque-une-vague-de-deplac">les infrastructures critiques</a>, l’électricité, le chauffage et l’eau. Le quartier de Novobavarsky, à l’ouest, a été touché à plusieurs reprises en décembre. La brigade de Sergeï Ivanovytch a garé son vieux camion-atelier GAZ-53 au fond d’une cour, derrière des khrouchtchevka, ces petits immeubles en brique rouge caractéristiques des années 1960.</p>\n\n<p class="wp-block-paragraph">L’équipe d&#8217;électriciens termine le remplacement d’un vieux transformateur soviétique par un équipement européen fourni par le fonds de soutien à l’énergie pour l’Ukraine. <em>«&nbsp;Cette fois-ci, nous avons installé du matériel neuf. Le plus souvent, nous devons faire appel à la débrouillardise des électriciens pour trouver de vieilles pièces de rechange et comprendre des plans vieux de plus de cinquante ans&nbsp;»</em>, explique-t-il.</p>\n<!-- … corps tronqué … -->',
        full_content: [
          {
            type: 'block:related_article',
            attrs: {
              post_id: 3486818,
              title: 'Après quatre ans de guerre en Ukraine, la jeunesse de Kharkiv entre le front et l’exil',
              url: 'https://www.humanite.fr/monde/guerre-en-ukraine/apres-quatre-ans-de-guerre-en-ukraine-la-jeunesse-de-kharkiv-entre-le-front-et-lexil',
              slug: 'apres-quatre-ans-de-guerre-en-ukraine-la-jeunesse-de-kharkiv-entre-le-front-et-lexil',
              section: {
                slug: 'monde',
                title: 'Monde',
              },
              cover: {
                alt: '',
                credit: '© Nicolas Cleuet / Le Pictorium',
                legend:
                  'Entre deux rires, on échange des nouvelles des amis partis au front, on discute des <em>«&nbsp;lieux cool&nbsp;»</em> encore ouverts, et on planifie l’avenir comme si la ligne de front n’était pas à 20&nbsp;kilomètres.',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/02/p2-3-photo3_MAR.jpg',
                width: 1500,
                height: 1001,
                focal_point: null,
              },
            },
          },
          {
            type: 'block:related_article',
            attrs: {
              post_id: 2649184,
              title:
                '« Avec cette réforme, les Ukrainiens seront transformés en esclaves » : en pleine guerre, le gouvernement détruit le Code du travail',
              url: 'https://www.humanite.fr/monde/droit-du-travail/avec-cette-reforme-les-ukrainiens-seront-transformes-en-esclaves-en-pleine-guerre-le-gouvernement-detruit-le-code-du-travail',
              slug: 'avec-cette-reforme-les-ukrainiens-seront-transformes-en-esclaves-en-pleine-guerre-le-gouvernement-detruit-le-code-du-travail',
              section: {
                slug: 'monde',
                title: 'Monde',
              },
              cover: {
                alt: '',
                credit: '© Anatolii STEPANOV / AFP',
                legend:
                  "Une mine de charbon dans l'oblast de Dnipropetrovsk. La réforme du Code du travail  ne respecte ni la Constitution de l'Ukraine, ni les directives de l'UE.",
                source_url: 'https://www.humanite.fr/wp-content/uploads/2025/02/ukraine-itv-trav.jpg',
                width: 1500,
                height: 1015,
                focal_point: null,
              },
            },
          },
          {
            type: 'block:related_article',
            attrs: {
              post_id: 4038976,
              title:
                '« Les attaques à Kiev visent directement ce qui permet à la société de fonctionner » : en Ukraine, l’intensification de la guerre aérienne provoque une vague de déplacements',
              url: 'https://www.humanite.fr/monde/adhesion-union-europeenne/les-attaques-a-kiev-visent-directement-ce-qui-permet-a-la-societe-de-fonctionner-en-ukraine-lintensification-de-la-guerre-aerienne-provoque-une-vague-de-deplac',
              slug: 'les-attaques-a-kiev-visent-directement-ce-qui-permet-a-la-societe-de-fonctionner-en-ukraine-lintensification-de-la-guerre-aerienne-provoque-une-vague-de-deplac',
              section: {
                slug: 'monde',
                title: 'Monde',
              },
              cover: {
                alt: '',
                credit: '© Serhii DILIN / AFP',
                legend:
                  'Une personne blessée reçoit des soins après une attaque aérienne russe sur Kiev, le 2&nbsp;décembre 2026.',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/Ukraine-attaques-Kiev.jpg',
                width: 1500,
                height: 1000,
                focal_point: null,
              },
            },
          },
        ],
        paywalled: false,
      },
    },
    'classic/open/related_article': {
      path: '/wp/posts/4045301',
      query: '',
      answer: {
        id: 4045301,
        type: 'post',
        slug: 'cyberattaques-la-presse-et-les-journalistes-dans-le-viseur-des-pirates',
        title: 'Cyberattaques : la presse et les journalistes dans le viseur',
        web_title: 'Cyberattaques : la presse et les journalistes dans le viseur des pirates',
        surtitle: {
          id: 250632,
          slug: 'decryptage',
          title: 'Décryptage',
          url: 'https://www.humanite.fr/surtitre/decryptage',
        },
        chronic: null,
        channel: null,
        excerpt:
          'L’annonce, lundi 21 décembre, du piratage de la Commission de la carte d’identité des journalistes professionnels, chargée de délivrer les cartes de presse en France, a fait l’effet d’une bombe. Des centaines de milliers de données sensibles sont dans la nature. Cette intrusion intervient dans un contexte de recrudescence des cyberattaques visant les médias.',
        [STANDFIRST]:
          'L’annonce, lundi 21 décembre, du piratage de la Commission de la carte d’identité des journalistes professionnels, chargée de délivrer les cartes de presse en France, a fait l’effet d’une bombe. Des centaines de milliers de données sensibles sont dans la nature. Cette intrusion intervient dans un contexte de recrudescence des cyberattaques visant les médias.',
        published_at: '2026-12-22T17:12:23+00:00',
        updated_at: null,
        canonical_url:
          'https://www.humanite.fr/societe/cyberattaque/cyberattaques-la-presse-et-les-journalistes-dans-le-viseur-des-pirates',
        article_format: 'classic',
        opinion_type: null,
        orientation: null,
        workflow_mode: 'actu',
        direct_flux: null,
        is_premium: false,
        sections: [
          {
            id: 19567,
            slug: 'societe',
            title: 'Société',
          },
        ],
        signature: [
          {
            id: 908187,
            name: 'Simon Guichard',
            url: 'https://www.humanite.fr/auteur/simon-guichard',
            role: null,
            image: null,
          },
        ],
        reading_time_minutes: 4,
        cover: {
          alt: '',
          credit: '© Lionel BONAVENTURE / AFP',
          legend:
            "Plusieurs médias, ainsi que la CCIJP, ont été visés par des cyberattaques au cours des derniers jours (photo d'illustration). ",
          source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/p3-vvijp_MER.jpg',
          width: 1500,
          height: 1001,
          focal_point: null,
        },
        audio: {
          duration_seconds: 220,
        },
        main_video: null,
        visible_content_html:
          '\n<p class="wp-block-paragraph">Quatre-vingts ans d’archives composées de photos d’identité, de fiches de paie, d’adresses ou encore de numéros de téléphone publiées gratuitement en ligne. Ce qui pourrait être le rêve des historiens est en train de devenir le cauchemar des journalistes.</p>\n\n<p class="wp-block-paragraph">Après la publication, ce lundi 21&nbsp;décembre, d’une base de données contenant plus d’une centaine de milliers de données personnelles <a href="https://www.humanite.fr/medias/cyberattaque/cyberattaque-contre-la-commission-de-la-carte-de-presse-les-donnees-de-dizaines-de-milliers-de-journalistes-dans-la-nature" data-type="post" data-id="4043176">volées sur le site de la Commission de la carte d’identité des journalistes professionnels</a> (CCIJP), l’organisme chargé de délivrer les cartes de presse, le parquet de Paris a annoncé l’ouverture d’une enquête «&nbsp;des chefs d’atteintes à un système de traitement automatisé de données&nbsp;» confiée à la brigade de lutte contre la cybercriminalité. <em>«&nbsp;Au regard de la particularité de la profession concernée <em>»</em></em>, le parquet de Paris affirme qu’il apportera&nbsp;<em><em>«&nbsp;</em>sa vigilance à toute situation sensible portée à sa connaissance&nbsp;»</em>.</p>\n\n<p class="wp-block-paragraph">De son côté, l’ONG <a href="https://www.humanite.fr/medias/journalisme/35-journalistes-tues-en-2026-selon-rsf-une-baisse-en-trompe-loeil-consequence-du-massacre-de-la-presse-palestinienne-par-israel-les-annees-precedentes">Reporters sans frontières</a> (RSF) entend <em>« saisir la justice pour vol de données personnelles et doxxing (la divulgation malveillante de données personnelles en ligne – NDLR) »</em>. Pour son directeur, <a href="https://www.humanite.fr/medias/cnews/thibaut-bruttin-directeur-general-de-reporters-sans-frontieres-le-regard-que-je-porte-sur-le-journalisme-est-celui-dun-citoyen">Thibaut Bruttin</a>, <em>« l’ampleur de cette fuite est vertigineuse. Des centaines de milliers d’informations personnelles concernant des journalistes, accumulées depuis plusieurs dizaines d’années, sont désormais compromises ».</em></p>\n\n<h2 class="wp-block-heading">Des centaines d&#8217;attaques visant des médias en décembre</h2>\n\n<p class="wp-block-paragraph">Derrière cette fuite massive, les conditions et les durées de stockage d’informations dans une seule et unique base de données interrogent. Idem pour les pseudonymes – une garantie de sécurité pour de nombreux reporteurs – révélés dans le leak.</p>\n\n<p class="wp-block-paragraph">Ironie de l’histoire, la CCIJP a récemment annoncé une hausse des tarifs de la carte de presse en 2027, passant de 48,80&nbsp;euros à 52&nbsp;euros, afin de <em>«&nbsp;financer le maintien du système d’information en ligne et les exigences de sécurité liées aux données traitées&nbsp;».</em></p>\n<figure data-lh-block="0"></figure>\n<p class="wp-block-paragraph">La fuite de données de la CCIJP s’inscrit dans une série d’attaques visant les médias. Fin novembre, c’est l’incontournable plateforme AFP Forum, regroupant les dépêches et les photos de l’Agence France-Presse utilisées par les rédactions, qui a été ciblée. Sa réouverture est prévue début janvier.</p>\n\n<p class="wp-block-paragraph">Et le 18&nbsp;décembre, <a href="https://www.humanite.fr/politique/antisemitisme/6-elus-rn-dont-3-deputes-membres-dun-groupe-facebook-raciste-et-islamophobe-revele-les-jours">le média d’investigation en ligne les Jours</a> a été la cible d’une cyberattaque malveillante.<em> «&nbsp;Ça a été ultra rapide, très sophistiqué, et assisté par IA, </em>détaille sa présidente, Isabelle Roberts.<em> Très vite nous avons reçu des mails de lecteurs qui nous disaient recevoir des messages bizarres sur des adresses mails qu’ils n’utilisaient que pour leur abonnement, c’est comme ça que l’on s’en est rendu compte.</em>&nbsp;» Pour la journaliste, la dimension politique de cette attaque ne fait guère de doute. <em>«&nbsp;Il y a eu une attaque depuis notre serveur vers d’autres sites identifiés à gauche.&nbsp;»</em> Les Jours vont porter plainte contre X dans les prochains jours.</p>\n\n<p class="wp-block-paragraph">Le même jour, une centaine de journaux – <a href="https://www.humanite.fr/medias/cyberattaque/lhumanite-confrontee-a-une-cyberattaque" data-type="post" data-id="4044102">dont <em>l’Humanité</em></a> – ont été victimes d’une fuite de données, via le piratage d’Opper, un prestataire informatique spécialisé dans la gestion des abonnements de presse. Les identités des abonnés, les coordonnées personnelles, les mots de passe et les informations de facturation figurent parmi les données potentiellement compromises.</p>\n',
        preview_is_full: false,
        footnotes: [],
        visible_content: [
          {
            type: 'block:related_article',
            attrs: {
              post_id: 4043176,
              title:
                'Cyberattaque contre la commission de la carte de presse : les données de dizaines de milliers de journalistes dans la nature',
              url: 'https://www.humanite.fr/medias/cyberattaque/cyberattaque-contre-la-commission-de-la-carte-de-presse-les-donnees-de-dizaines-de-milliers-de-journalistes-dans-la-nature',
              slug: 'cyberattaque-contre-la-commission-de-la-carte-de-presse-les-donnees-de-dizaines-de-milliers-de-journalistes-dans-la-nature',
              section: {
                slug: 'medias',
                title: 'Médias',
              },
              cover: {
                alt: '',
                credit: '©LODI FRANCK/SIPA',
                legend:
                  'La Commission de la Carte d’Identité des Journalistes Professionnels est visée par une fuite de données qui pourrait mettre en danger des centaines de milliers de journalistes.',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/SIPA_00741567_000008.jpg',
                width: 1500,
                height: 1020,
                focal_point: null,
              },
            },
          },
        ],
        content_version: 1,
        paywalled: false,
      },
    },
    'classic/withheld': {
      path: '/wp/posts/4046943',
      query: '',
      answer: {
        id: 4046943,
        type: 'post',
        slug: 'clint-eastwood-geant-de-hollywood-est-mort-a-96-ans',
        title: 'Clint Eastwood, géant de Hollywood, est mort à 96 ans',
        web_title: 'Clint Eastwood, légende d’Hollywood, est mort à 96 ans',
        surtitle: {
          id: 895180,
          slug: 'disparition',
          title: 'Disparition',
          url: 'https://www.humanite.fr/surtitre/disparition',
        },
        chronic: null,
        channel: null,
        excerpt:
          'Considéré comme le géant immortel du cinéma états-unien, Clint Eastwood a finalement fini par déposer les armes. L’acteur et cinéaste, connu pour ses rôles de cow-boy, de flic brutal ou de vieillard faussement misanthrope, est mort mardi 22 décembre à l’âge de 96 ans, a annoncé une agente de sa famille.',
        [STANDFIRST]:
          'Considéré comme le géant immortel du cinéma états-unien, Clint Eastwood a finalement fini par déposer les armes. L’acteur et cinéaste, connu pour ses rôles de cow-boy, de flic brutal ou de vieillard faussement misanthrope, est mort mardi 22 décembre à l’âge de 96 ans, a annoncé une agente de sa famille.',
        published_at: '2026-12-23T06:33:35+00:00',
        updated_at: '2026-12-23T08:42:01+00:00',
        canonical_url:
          'https://www.humanite.fr/culture-et-savoir/cinema/clint-eastwood-geant-de-hollywood-est-mort-a-96-ans',
        article_format: 'classic',
        opinion_type: null,
        orientation: null,
        workflow_mode: 'actu',
        direct_flux: null,
        is_premium: true,
        sections: [
          {
            id: 19569,
            slug: 'culture-et-savoir',
            title: 'Culture et savoir',
          },
        ],
        signature: [
          {
            id: 2798616,
            name: 'La rédaction',
            url: 'https://www.humanite.fr/auteur/la-redaction-2',
            role: null,
            image: {
              alt: '',
            },
          },
        ],
        reading_time_minutes: 7,
        cover: {
          alt: '',
          credit: '© Benkey / AFF/ABACAPRESS.COM ',
          legend:
            'L’acteur et cinéaste états-unien Clint Eastwood, un grand d’Hollywood connu pour ses rôles de cow-boy, de flic brutal ou de vieillard faussement misanthrope, est mort mardi à l’âge de 96 ans.',
          source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/WhatsApp-Image-2026-12-23-at-07.23.04.jpeg',
          width: 1600,
          height: 1175,
          focal_point: null,
        },
        audio: {
          duration_seconds: 180,
        },
        main_video: null,
        visible_content_html:
          '<p class="wp-block-paragraph"><br>Interrogé un jour sur l’influence qu’ont eue les réalisateurs Howard Hawks et John Ford sur son travail, Clint Eastwood a simplement estimé qu’ils <em>« racontaient tous des histoires »</em>. Des plaines de l’Ouest états-unien aux rues de Détroit, en passant par les îles du Pacifique,<a href="https://www.humanite.fr/culture-et-savoir/clint-eastwood/cinema-papy-clint-fait-de-la-resistance"> Clint Eastwood aura passé sa vie à raconter des <em>« histoires »</em></a> crues, sombres, cruelles et fabuleuses. Près de cinq décennies en tant que cinéaste et nombre d’années en tant que comédien, il a marqué de son empreinte l’imaginaire hollywoodien.</p><p class="wp-block-paragraph"><em>« Ceux qui étaient sceptiques à son égard il y a quarante ans (j’en faisais partie) ont depuis longtemps capitulé, pris leur retraite ou disparu</em>, <a href="https://www.newyorker.com/magazine/2010/03/08/out-of-the-west-6">en rigole le journaliste David Denby, du <em>New Yorker</em></a>. <em>Il a survécu à tous. »</em> Considéré comme le géant immortel du cinéma états-unien, Clint Eastwood a finalement fini par déposer les armes.</p><p class="wp-block-paragraph">« C’est avec une immense tristesse que nous annonçons aujourd’hui le décès de Clint Eastwood, mort de causes naturelles à l’âge de 96 ans, a fait savoir au monde dans un communiqué de...</p>',
        preview_is_full: false,
        footnotes: [],
        visible_content: [],
        content_version: 1,
        paywalled: true,
      },
    },
    'critique/withheld/media_text': {
      path: '/wp/posts/3989813',
      query: '',
      answer: {
        id: 3989813,
        type: 'post',
        slug: 'linterpretation-dyvon-quiniou-lappel-du-vivant-de-patrick-le-hyaric-lhospitalite-de-s',
        title: 'Yvon Quiniou, Patrick Le Hyaric, Souleymane Bachir Diagne : les trois essayistes à lire cette semaine',
        web_title:
          '« L’Interprétation » d’Yvon Quiniou, « L’Appel du vivant » de Patrick Le Hyaric, « L’Hospitalité » de Souleymane Bachir Diagne : les trois essais à lire cette semaine',
        surtitle: {
          id: 945992,
          slug: 'essais',
          title: 'Essais',
          url: 'https://www.humanite.fr/surtitre/essais',
        },
        chronic: null,
        channel: null,
        excerpt:
          'La sélection de « L’Humanité » des essais à ne pas manquer : le dernier ouvrage du philosophe Yvon Quiniou autour de sa discipline comme interprétation, une série de chroniques écologiques signées Patrick Le Hyaric et une réflexion du philosophe Souleymane Bachir Diagne sur un devoir d’hospitalité de plus en plus bafoué à travers le monde.',
        [STANDFIRST]:
          'La sélection de « L’Humanité » des essais à ne pas manquer : le dernier ouvrage du philosophe Yvon Quiniou autour de sa discipline comme interprétation, une série de chroniques écologiques signées Patrick Le Hyaric et une réflexion du philosophe Souleymane Bachir Diagne sur un devoir d’hospitalité de plus en plus bafoué à travers le monde.',
        published_at: '2026-12-08T12:55:47+00:00',
        updated_at: null,
        canonical_url:
          'https://www.humanite.fr/en-debat/karl-marx/linterpretation-dyvon-quiniou-lappel-du-vivant-de-patrick-le-hyaric-lhospitalite-de-s',
        article_format: 'critique',
        opinion_type: null,
        orientation: null,
        workflow_mode: 'grand-format',
        direct_flux: null,
        is_premium: true,
        sections: [
          {
            id: 19575,
            slug: 'en-debat',
            title: 'En débat',
          },
        ],
        signature: [
          {
            id: 198316,
            name: 'Clément Garcia',
            url: 'https://www.humanite.fr/auteur/clement-garcia',
            role: null,
            image: null,
          },
          {
            id: 197911,
            name: 'Pierre-Henri Lab',
            url: 'https://www.humanite.fr/auteur/pierre-henri-lab-2',
            role: null,
            image: {
              alt: '',
            },
          },
          {
            id: 197776,
            name: 'Latifa Madani',
            url: 'https://www.humanite.fr/auteur/latifa-madani',
            role: null,
            image: {
              alt: '',
            },
          },
        ],
        reading_time_minutes: 4,
        cover: {
          alt: '',
          credit: '',
          legend: '',
          source_url: 'https://www.humanite.fr/wp-content/uploads/2024/01/ESSAIS.jpg',
          width: 1000,
          height: 688,
          focal_point: null,
        },
        audio: {
          duration_seconds: 202,
        },
        main_video: null,
        visible_content_html:
          '<h2 class="wp-block-heading">« Sauver la philosophie » avec Yvon Quiniou</h2><figure data-lh-block="0"></figure><p class="wp-block-paragraph">En convoquant Spinoza puis Hume, il poursuit ainsi une critique de la religion comme interprétation du réel restée au seuil de la connaissance, puis souligne la centralité de l’apport marxiste, armé de sa critique de l’idéologie.</p><p class="wp-block-paragraph">Sans oublier Nietzsche, chez qui l’interprétation permet de dissiper toute transcendance avant qu’il ne se dédise cruellement...</p>',
        preview_is_full: false,
        footnotes: [],
        visible_content: [
          {
            type: 'block:media_text',
            attrs: {
              media_type: 'image',
              image: {
                id: 4004653,
                url: 'https://www.humanite.fr/wp-content/uploads/2026/12/9782336636689_1_75_HD2Autr_13cbdb.jpg',
                alt: '',
                legend: '',
              },
              video: null,
              media_position: 'left',
              media_width: 23,
              vertical_alignment: null,
              is_stacked_on_mobile: true,
              image_fill: false,
              focal_point: null,
              media_href: null,
              content_html:
                '<p class="wp-block-paragraph">On connaît la célèbre 11<sup>e</sup> thèse sur Feuerbach formulée par Marx en 1845&nbsp;: <em>«&nbsp;Les philosophes n’ont fait qu’interpréter le monde de différentes manières&nbsp;; ce qui importe, c’est de le transformer</em>.&nbsp;» Le commentaire critique qu’en fait le philosophe <a href="https://www.humanite.fr/culture-et-savoir/existentialisme/sartre-et-le-marxisme-mieux-comprendre-le-debat">Yvon Quiniou</a> pourrait être la clé de voûte de l’ouvrage, aussi court que dense, qu’il consacre à l’épineuse notion d’interprétation.</p>\n\n<p class="wp-block-paragraph">S’il commence par débroussailler ses multiples usages et les longs développements que lui a consacrés Paul Ricœur à la fin des années 1960, circonscrits à l’herméneutique – à savoir «<em>&nbsp;une science de l’interprétation des textes</em>&nbsp;» –, Quiniou veut voir plus loin et rattacher l’effort interprétatif au réel lui-même.</p>',
              content: [
                {
                  type: 'p',
                  attributes: {
                    class: 'wp-block-paragraph',
                  },
                  children: [
                    {
                      type: '#text',
                      value: 'On connaît la célèbre 11',
                    },
                    {
                      type: 'sup',
                      children: [
                        {
                          type: '#text',
                          value: 'e',
                        },
                      ],
                    },
                    {
                      type: '#text',
                      value: ' thèse sur Feuerbach formulée par Marx en 1845 : ',
                    },
                    {
                      type: 'em',
                      children: [
                        {
                          type: '#text',
                          value:
                            '« Les philosophes n’ont fait qu’interpréter le monde de différentes manières ; ce qui importe, c’est de le transformer',
                        },
                      ],
                    },
                    {
                      type: '#text',
                      value: '. » Le commentaire critique qu’en fait le philosophe ',
                    },
                    {
                      type: 'a',
                      attributes: {
                        href: 'https://www.humanite.fr/culture-et-savoir/existentialisme/sartre-et-le-marxisme-mieux-comprendre-le-debat',
                      },
                      children: [
                        {
                          type: '#text',
                          value: 'Yvon Quiniou',
                        },
                      ],
                    },
                    {
                      type: '#text',
                      value:
                        ' pourrait être la clé de voûte de l’ouvrage, aussi court que dense, qu’il consacre à l’épineuse notion d’interprétation.',
                    },
                  ],
                },
                {
                  type: 'p',
                  attributes: {
                    class: 'wp-block-paragraph',
                  },
                  children: [
                    {
                      type: '#text',
                      value:
                        'S’il commence par débroussailler ses multiples usages et les longs développements que lui a consacrés Paul Ricœur à la fin des années 1960, circonscrits à l’herméneutique – à savoir «',
                    },
                    {
                      type: 'em',
                      children: [
                        {
                          type: '#text',
                          value: ' une science de l’interprétation des textes',
                        },
                      ],
                    },
                    {
                      type: '#text',
                      value: ' » –, Quiniou veut voir plus loin et rattacher l’effort interprétatif au réel lui-même.',
                    },
                  ],
                },
              ],
            },
          },
        ],
        content_version: 1,
        paywalled: true,
      },
    },
    'opinion/open/debater/footnote_ref/related_article': {
      path: '/wp/posts/4022793',
      query: '',
      answer: {
        id: 4022793,
        type: 'post',
        slug: 'livreurs-des-plateformes-la-justice-a-tranche-letat-doit-suivre',
        title: "Livreurs des plateformes : la justice a tranché, l'État doit suivre ",
        web_title: 'Livreurs des plateformes : la justice a tranché, l’État doit suivre',
        surtitle: {
          id: 250629,
          slug: 'chronique',
          title: 'Chronique',
          url: 'https://www.humanite.fr/surtitre/chronique',
        },
        chronic: {
          id: 365958,
          slug: 'la-chronique-juridique',
          title: 'La chronique juridique',
          url: 'https://www.humanite.fr/chronique/la-chronique-juridique',
          image: {
            alt: '',
            credit: '',
            legend: '',
            source_url: 'https://www.humanite.fr/wp-content/uploads/2024/02/Vignette_2024_chronique_71fddd.png',
            width: 1681,
            height: 927,
            focal_point: null,
          },
        },
        channel: null,
        excerpt: null,
        [STANDFIRST]: '',
        published_at: '2026-12-15T14:36:14+00:00',
        updated_at: null,
        canonical_url:
          'https://www.humanite.fr/en-debat/chronique-juridique/livreurs-des-plateformes-la-justice-a-tranche-letat-doit-suivre',
        article_format: 'opinion',
        opinion_type: 'chronique',
        orientation: null,
        workflow_mode: 'grand-format',
        direct_flux: null,
        is_premium: false,
        sections: [
          {
            id: 19575,
            slug: 'en-debat',
            title: 'En débat',
          },
        ],
        signature: [
          {
            id: 2415198,
            name: 'Meriem Ghenim',
            url: 'https://www.humanite.fr/auteur/meriem-ghenim',
            role: null,
            image: null,
          },
        ],
        reading_time_minutes: 2,
        cover: {
          alt: '',
          credit: '',
          legend: '',
          source_url: 'https://www.humanite.fr/wp-content/uploads/2025/11/Vignette-chroniqueur-juridique.jpg',
          width: 1500,
          height: 828,
          focal_point: null,
        },
        audio: {
          duration_seconds: 157,
        },
        main_video: null,
        visible_content_html:
          '<figure data-lh-block="0"></figure>\n<p class="wp-block-paragraph">Le 6&nbsp;octobre 2026, la Cour de cassation a rendu définitive la condamnation pour travail dissimulé de trois dirigeants de Deliveroo France<sup data-lh-footnote-ref="1">1</sup>. De 2015 à 2017, des centaines de livreurs ont travaillé sous de prétendus contrats de «&nbsp;prestation de services&nbsp;». La Cour balaie l’argument de la modernité de cette <a href="https://www.humanite.fr/social-et-economie/chauffeurs-livreurs/menaces-par-des-guet-apens-de-lextreme-droite-les-livreurs-contraints-de-sorganiser-pour-se-proteger-des-agressions-racistes">nouvelle forme de relation de travail</a> et indique que le fait d’être une plateforme numérique ne permet pas aux employeurs de déroger au droit du travail.</p>\n\n<p class="wp-block-paragraph">En effet, tarifs fixés unilatéralement, créneaux imposés, géolocalisation, pénalisation en cas de refus de commande, retenues et résiliations en guise de sanctions fondent un faisceau d’indices suffisant pour déterminer une relation de travail. Par ailleurs il y avait bel et bien un <em>« lien de subordination juridique permanent ».</em></p>\n\n<p class="wp-block-paragraph">Les prévenus plaidaient l’imprévisibilité juridique en indiquant que l’arrêt Take Eat Easy de 2018 était postérieur aux faits et qu’ils ne connaissaient donc pas les règles. Mais la Cour de cassation répond que cette décision n’a fait qu’appliquer des principes constants et existant depuis 1996.</p>\n\n<p class="wp-block-paragraph">Il est clair que ces dirigeants savaient parfaitement ce qu’ils faisaient en exploitant la misère humaine. <a href="https://www.humanite.fr/social-et-economie/chauffeurs-vtc/uberisation-le-gouvernement-renvoie-aux-calendes-grecques-la-transcription-de-la-directive-europeenne-protegeant-les-travailleurs-des-plateformes">L’ubérisation </a>n’est pas une innovation juridique, mais un choix délibéré de contourner le Code du travail. Le prétendu <em>« vide juridique »</em> invoqué depuis dix ans par les plateformes n’existe pas.</p>\n<figure data-lh-block="1"></figure>\n<p class="wp-block-paragraph">Sur le terrain, pourtant, rien n’a changé. L’étude récente de <a href="https://www.humanite.fr/social-et-economie/barbara-gomes/vous-les-faites-venir-et-vous-les-faites-disparaitre-apres-les-menaces-racistes-contre-des-livreurs-la-mairie-de-paris-sonne-lalerte">la Mairie de Paris</a> publiée le 30&nbsp;novembre 2026 recense 4&nbsp;490 autoentrepreneurs du secteur à Paris, dont le revenu déclaré a chuté de 23&nbsp;% entre 2019 et 2024&nbsp;; près d’un sur deux cumule plusieurs emplois. L’enquête évoque environ 750&nbsp;euros net par mois pour près de 62&nbsp;heures hebdomadaires, et 69&nbsp;% de livreurs déjà accidentés.</p>\n\n<p class="wp-block-paragraph">Il convient maintenant d’interpeller l’État&nbsp;: la directive européenne de 2024, qui prévoit une présomption de salariat, devait être transposée avant le 2&nbsp;décembre 2026. L’échéance est passée, et le ministre du Travail admet que le texte n’est pas prêt. Les juges ont dit le droit, mais il reste au gouvernement à faire cesser cette situation illégale sur le plan juridique.</p>\n\n<p class="wp-block-paragraph">Une présomption de salariat pleine et entière, l’accès aux protections sociales et la régularisation des travailleurs sans papiers qui font tourner ces applications&nbsp;: voilà ce que doit contenir la loi de transposition.</p>\n<figure data-lh-block="2"></figure>',
        preview_is_full: false,
        footnotes: [
          {
            number: 1,
            content_html: 'Cass. crim., 6 octobre 2026 (n° 24-86.715)',
          },
        ],
        visible_content: [
          {
            type: 'block:debater',
            attrs: {
              name: 'Par Meriem Ghenim',
              function: 'avocate',
              image_url: null,
              genre: 'F',
            },
          },
          {
            type: 'p',
            children: [
              {
                type: 'block:footnote_ref',
                attrs: {
                  number: 1,
                },
              },
            ],
          },
          {
            type: 'block:related_article',
            attrs: {
              post_id: 3947286,
              title:
                'Menacés par des guets-apens de l’extrême droite, les livreurs contraints de s’organiser pour se protéger des agressions racistes',
              url: 'https://www.humanite.fr/social-et-economie/chauffeurs-livreurs/menaces-par-des-guet-apens-de-lextreme-droite-les-livreurs-contraints-de-sorganiser-pour-se-proteger-des-agressions-racistes',
              slug: 'menaces-par-des-guet-apens-de-lextreme-droite-les-livreurs-contraints-de-sorganiser-pour-se-proteger-des-agressions-racistes',
              section: {
                slug: 'social-et-economie',
                title: 'Social et Économie',
              },
              cover: {
                alt: '',
                credit: '© Lageat Perroteau/Hans Lucas via AFP',
                legend:
                  'Deux tiers des livreurs ont déjà subi des violences et agressions dans le cadre de leur travail de la part de clients, restaurateurs, mais aussi, pour 14&nbsp;% d’entre eux, de la police.',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/11/P10-Livreurs-Racisme-_LUN.jpg',
                width: 1500,
                height: 1001,
                focal_point: null,
              },
            },
          },
          {
            type: 'block:related_article',
            attrs: {
              post_id: 3839984,
              title:
                '« 95 % des livreurs parisiens n’avaient pas de papiers » : la plateforme Frichti au pénal pour travail dissimulé et recours à des travailleurs en situation irrégulière',
              url: 'https://www.humanite.fr/social-et-economie/livreurs-a-velo/95-des-livreurs-parisiens-navaient-pas-de-papiers-la-plateforme-frichti-au-penal-pour-travail-dissimule-et-recours-a-des-travailleurs-en-situation-irregul',
              slug: '95-des-livreurs-parisiens-navaient-pas-de-papiers-la-plateforme-frichti-au-penal-pour-travail-dissimule-et-recours-a-des-travailleurs-en-situation-irregul',
              section: {
                slug: 'social-et-economie',
                title: 'Social et Économie',
              },
              cover: {
                alt: '',
                credit: '©Denis ALLARD/Leextra via opale.photo',
                legend:
                  'En 2020, en pleine pandémie, une mobilisation de plusieurs dizaines d’entre eux a mis en lumière cette situation. ',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/09/p11-frichti_JEU.jpg',
                width: 1500,
                height: 1001,
                focal_point: null,
              },
            },
          },
        ],
        content_version: 1,
        paywalled: false,
      },
    },
    'opinion/open/encadre/footnote_ref/related_article': {
      path: '/wp/posts/4014916',
      query: '',
      answer: {
        id: 4014916,
        type: 'post',
        slug: 'scop-le-modele-cooperatif-une-solution-et-des-valeurs-plebiscitees-par-les-francais',
        title: 'Scop : our sortir de la crise, les Français misent sur la coopération',
        web_title: 'Scop : le modèle coopératif, une solution et des valeurs plébiscitées par les Français',
        surtitle: {
          id: 250671,
          slug: 'tribune',
          title: 'Tribune',
          url: 'https://www.humanite.fr/surtitre/tribune',
        },
        chronic: null,
        channel: null,
        excerpt:
          'L’envie de coopérer est majoritaire dans la population, et ce dans toutes les générations. Trois Français sur quatre voient dans le modèle coopératif une solution pour sortir le pays de la crise, révèle l’étude « Les Français et la coopération » publiée le 1er décembre. Pour Marc Buisson, dirigeant du groupe Upcoop, Amélia Tiscornia, vice-présidente de la Confédération générale des Scop, et le politologue Mathieu Souquière, décider et agir ensemble est la réponse la plus concrète aux fractures économiques et sociales.',
        [STANDFIRST]:
          'L’envie de coopérer est majoritaire dans la population, et ce dans toutes les générations. Trois Français sur quatre voient dans le modèle coopératif une solution pour sortir le pays de la crise, révèle l’étude « Les Français et la coopération » publiée le 1<sup>er</sup> décembre. Pour Marc Buisson, dirigeant du groupe Upcoop, Amélia Tiscornia, vice-présidente de la Confédération générale des Scop, et le politologue Mathieu Souquière, décider et agir ensemble est la réponse la plus concrète aux fractures économiques et sociales.',
        published_at: '2026-12-09T15:25:14+00:00',
        updated_at: null,
        canonical_url:
          'https://www.humanite.fr/en-debat/cooperation/scop-le-modele-cooperatif-une-solution-et-des-valeurs-plebiscitees-par-les-francais',
        article_format: 'opinion',
        opinion_type: 'tribune',
        orientation: null,
        workflow_mode: 'grand-format',
        direct_flux: null,
        is_premium: false,
        sections: [
          {
            id: 19575,
            slug: 'en-debat',
            title: 'En débat',
          },
        ],
        signature: [
          {
            id: 198345,
            name: 'Tribunes',
            url: 'https://www.humanite.fr/auteur/tribunes',
            role: null,
            image: {
              alt: '',
            },
          },
        ],
        reading_time_minutes: 4,
        cover: {
          alt: '',
          credit: '',
          legend: '',
          source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/Vignette_2024_tribune_97bbf4_0ba667.webp',
          width: 1023,
          height: 564,
          focal_point: null,
        },
        audio: {
          duration_seconds: 257,
        },
        main_video: null,
        visible_content_html:
          '\n<p class="wp-block-paragraph">La France entre en campagne <a href="https://www.humanite.fr/politique/election-presidentielle/presidentielle-2027-huit-candidats-passent-leur-grand-oral-devant-la-presse">présidentielle</a> en colère. Pour la première fois, près d’un Français sur deux se reconnaît dans un pays «&nbsp;en colère et très contestataire&nbsp;» plutôt que simplement mécontent. Cet automne, la rue l’a démontré, des cortèges lycéens aux samedis contre la vie chère. Et sept Français sur dix jugent que ce qui nous divise est plus fort que ce qui nous rassemble<sup data-lh-footnote-ref="1">1</sup>.</p>\n\n<p class="wp-block-paragraph">Les candidats vont devoir aborder les enjeux de <a href="https://www.humanite.fr/social-et-economie/coleres/17-octobre-le-pouvoir-dachat-point-de-convergence-des-coleres">pouvoir d’achat</a>, de croissance et d’emploi. Dans ce contexte, quelle place accorderont-ils aux solutions issues de la coopération&nbsp;?</p>\n\n<p class="wp-block-paragraph">On ne répond pas à une colère par un point de croissance. La colère naît du sentiment d’être seul, de ne plus compter pour personne, de ne plus pouvoir compter sur les autres, de subir plutôt que de choisir.</p>\n\n<p class="wp-block-paragraph">Et sous la colère, se niche une attente. L’étude «&nbsp;Les Français et la coopération&nbsp;» la mesure sans ambiguïté. Près de neuf Français sur dix ont le sentiment de vivre dans une société de compétition&nbsp;; plus des trois quarts voudraient <a href="https://www.humanite.fr/politique/associations/lobjectif-de-lextreme-droite-cest-de-detruire-tout-ce-qui-peut-faire-lien-face-aux-municipalites-rn-la-resistance-des-associations-et-syndic">une société de coopération et d’entraide</a>. Ce souhait traverse tous les électorats, de la gauche radicale (89&nbsp;%) à la droite (65&nbsp;%), extrême droite comprise (68&nbsp;%).</p>\n\n<h2 class="wp-block-heading">Besoin de liens et refus de la compétition permanente</h2>\n\n<p class="wp-block-paragraph">Quand on demande aux Français où la coopération manque le plus, ils ne visent pas d’abord leurs dirigeants&nbsp;: ils pointent une société devenue plus individualiste. Près d’un sur deux cite le manque de coopération entre citoyens, un sur trois seulement celui avec les responsables politiques.</p>\n\n<p class="wp-block-paragraph">La fracture ne se situe donc pas seulement entre le peuple et ses élites. C’est d’abord cette défiance entre citoyens qui nourrit le repli et le vote de colère. Elle grandit partout où les liens du quotidien disparaissent&nbsp;: <a href="https://www.humanite.fr/politique/budget/grand-oral-de-france-info-sur-les-services-publics-labsence-calculee-de-marine-le-pen">le guichet remplacé par un formulaire</a> en ligne, le café qui ferme, le travail en perte de sens, vécu comme une compétition permanente.</p>\n<figure data-lh-block="0"></figure>\n<p class="wp-block-paragraph">Les dirigeants ne sont pas épargnés pour autant&nbsp;: deux Français sur trois pensent que partis et responsables politiques servent d’abord leurs propres intérêts. Mais la confiance n’a pas disparu&nbsp;: elle a déménagé. Pour servir l’intérêt général, les Français comptent sur les <a href="https://www.humanite.fr/politique/budget/stop-a-letranglement-des-collectivites">collectivités locales</a> (73&nbsp;%), les <a href="https://www.humanite.fr/politique/associations/lobjectif-est-de-museler-les-contre-pouvoirs-derriere-les-menaces-aux-associations-le-projet-autoritaire-de-marine-le-pen">associations</a> (71&nbsp;%) et les entreprises coopératives (64&nbsp;%), là où l’on coopère concrètement, dans les territoires.</p>\n\n<p class="wp-block-paragraph">Cela vaut d’abord pour l’entreprise, où des millions de femmes et d’hommes font chaque jour l’expérience de la vie collective. Près de neuf Français sur dix la voudraient plus démocratique et seraient prêts à travailler dans une coopérative. Pas par idéalisme&nbsp;: 76&nbsp;% jugent les coopératives au moins aussi compétitives que les autres entreprises.</p>\n\n<p class="wp-block-paragraph"><a href="http://Scop : « Les entreprises reprises par leurs salariés ont de meilleurs taux de pérennité que les reprises classiques »">Les faits leur donnent raison</a>&nbsp;: près de huit Scop et Scic sur dix, de l’industrie à la restauration, sont toujours en activité cinq ans après leur création. Là où l’on décide ensemble, on apprend à écouter celui qui ne pense pas comme soi et à construire des compromis. Une entreprise plus démocratique est donc un laboratoire de confiance et de cohésion sociales.</p>\n\n<h2 class="wp-block-heading">9 Français sur 10 pour valoriser la transmission d’entreprises aux salariés</h2>\n\n<p class="wp-block-paragraph">Les solutions existent et les Français les plébiscitent&nbsp;: 90&nbsp;% souhaitent que soit valorisée afin de la privilégier, la transmission d’entreprises aux salariés. Cela suppose d’informer, d’impliquer les salariés tôt et de <a href="https://www.humanite.fr/social-et-economie/bpi/la-cooperative-est-un-modele-vertueux-et-plus-democratique-une-proposition-de-loi-deposee-pour-faciliter-la-reprise-dentreprises-par-les-salaries">les aider à réunir des fonds propres</a>.</p>\n<figure data-lh-block="1"></figure>\n<p class="wp-block-paragraph">Ensuite, ouvrir la gouvernance et le partage de la valeur dans toutes les entreprises. Puis, dès l’école, développer une culture économique qui valorise <a href="https://www.humanite.fr/social-et-economie/cout-du-travail/sous-financee-meprisee-penalisee-less-un-modele-dutilite-publique-sabote">l’utilité sociale</a>, pas seulement le profit. Enfin, aider les territoires à faire vivre commerces et services de proximité en associant habitants, salariés et collectivités, comme le permettent les Scic.</p>\n\n<p class="wp-block-paragraph">La présidentielle peut se jouer sur l’exploitation de la colère ou sur la consolidation du lien. Aux candidats, nous posons donc une question simple&nbsp;: quelle place ferez-vous à la coopération dans votre projet pour le pays&nbsp;? Les Français ont déjà répondu. À vous de dire si vous les avez entendus.</p>\n<figure data-lh-block="2"></figure>',
        preview_is_full: false,
        footnotes: [
          {
            number: 1,
            content_html:
              'Enquête Fractures françaises 2026, Ipsos bva-CESI pour Le Monde, la Fondation Jean-Jaurès, le Cevipof et l’Institut Montaigne, novembre 2026.',
          },
        ],
        visible_content: [
          {
            type: 'p',
            children: [
              {
                type: 'block:footnote_ref',
                attrs: {
                  number: 1,
                },
              },
            ],
          },
          {
            type: 'block:related_article',
            attrs: {
              post_id: 3990532,
              title:
                '« L’objectif de l’extrême droite, c’est de détruire tout ce qui peut faire lien » : face aux municipalités RN, la résistance des associations et syndicats',
              url: 'https://www.humanite.fr/politique/associations/lobjectif-de-lextreme-droite-cest-de-detruire-tout-ce-qui-peut-faire-lien-face-aux-municipalites-rn-la-resistance-des-associations-et-syndic',
              slug: 'lobjectif-de-lextreme-droite-cest-de-detruire-tout-ce-qui-peut-faire-lien-face-aux-municipalites-rn-la-resistance-des-associations-et-syndic',
              section: {
                slug: 'politique',
                title: 'Politique',
              },
              cover: {
                alt: '',
                credit: '© Ed JONES/AFP',
                legend:
                  'À Carcassonne, des syndicats délogés de locaux municipaux, se sont rassemblés devant la Bourse du travail de la ville pour protester contre le maire RN, le 13 mai 2026.',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/11/p5-carcassonne_JEU.jpg',
                width: 1500,
                height: 1001,
                focal_point: null,
              },
            },
          },
          {
            type: 'block:related_article',
            attrs: {
              post_id: 3614451,
              title:
                'Scop : « Les entreprises reprises par leurs salariés ont de meilleurs taux de pérennité que les reprises classiques »',
              url: 'https://www.humanite.fr/social-et-economie/bpi/scop-les-entreprises-reprises-par-leurs-salaries-ont-de-meilleurs-taux-de-perennite-que-les-reprises-classiques',
              slug: 'scop-les-entreprises-reprises-par-leurs-salaries-ont-de-meilleurs-taux-de-perennite-que-les-reprises-classiques',
              section: {
                slug: 'social-et-economie',
                title: 'Social et Économie',
              },
              cover: {
                alt: '',
                credit: '© © Patrick Gherdoussi / divergence',
                legend:
                  'L’usine de Scop-TI (ex-Fralib) incarne la réussite des entreprises reprises par leurs salariés.',
                source_url: 'https://www.humanite.fr/wp-content/uploads/2026/04/P12-SCOP-TI_HD1Fran.jpg',
                width: 1500,
                height: 1002,
                focal_point: null,
              },
            },
          },
          {
            type: 'block:encadre',
            attrs: {
              title: 'Les signataires',
              subtitle: null,
              content_html:
                '<p>Marc Buisson, président-directeur général du Groupe Upcoop</p>\n<p>Amélia Tiscornia, vice-présidente de la Confédération générale des Scop et des Scic (CG Scop)</p>\n<p>Mathieu Souquière, essayiste, expert associé à Terra Nova, auteur de Casser la vague (Éditions de l’Aube, 2026)</p>\n',
            },
          },
        ],
        content_version: 1,
        paywalled: false,
      },
    },
    'video/open': {
      path: '/wp/posts/4047337',
      query: '',
      answer: {
        id: 4047337,
        type: 'post',
        slug: 'corruption-en-france-81-dinfractions-et-120-milliards-perdus-dans-le-silence',
        title: 'Corruption en France : +81 % d’infractions et 120 milliards perdus dans le silence',
        web_title: 'Corruption en France : +81 % d’infractions et 120 milliards perdus dans le silence',
        surtitle: {
          id: 1107911,
          slug: 'video',
          title: 'Vidéo',
          url: 'https://www.humanite.fr/surtitre/video',
        },
        chronic: null,
        channel: {
          id: 355513,
          slug: 'entretiens',
          title: 'Entretiens',
          url: 'https://www.humanite.fr/chaine/entretiens',
          app_title: 'Entretiens',
        },
        excerpt:
          'Dans son livre « Droit de corrompre », la déléguée générale de l’association Anticor pointe l’explosion des atteintes à la probité depuis dix ans et fustige le manque de volonté politique pour les combattre. Face à ce fléau, elle appelle à une convergence des luttes écologistes, féministes et anticorruption.',
        [STANDFIRST]:
          'Dans son livre « Droit de corrompre », la déléguée générale de l’association Anticor pointe l’explosion des atteintes à la probité depuis dix ans et fustige le manque de volonté politique pour les combattre. Face à ce fléau, elle appelle à une convergence des luttes écologistes, féministes et anticorruption.',
        published_at: '2026-12-23T10:03:11+00:00',
        updated_at: null,
        canonical_url:
          'https://www.humanite.fr/politique/anticor/corruption-en-france-81-dinfractions-et-120-milliards-perdus-dans-le-silence',
        article_format: 'video',
        opinion_type: null,
        orientation: 'landscape',
        workflow_mode: 'grand-format',
        direct_flux: null,
        is_premium: false,
        sections: [
          {
            id: 19565,
            slug: 'politique',
            title: 'Politique',
          },
        ],
        signature: [
          {
            id: 197844,
            name: 'Alexandre Fache',
            url: 'https://www.humanite.fr/auteur/alexandre-fache',
            role: null,
            image: {
              alt: '',
            },
          },
        ],
        reading_time_minutes: 1,
        cover: {
          alt: '',
          credit: '',
          legend: '',
          source_url: 'https://www.humanite.fr/wp-content/uploads/2026/12/anticor.webp',
          width: 1280,
          height: 720,
          focal_point: null,
        },
        audio_url: null,
        audio: null,
        main_video: {
          source: 'own',
          video_article: null,
          provider: 'dailymotion',
          provider_id: 'xbzizmm',
          source_url: 'https://dai.ly/xbzizmm',
          embed_url: 'https://geo.dailymotion.com/player/xvz1u.html?video=xbzizmm',
          video_origin: 'video_url',
          fallback: null,
          orientation: 'landscape',
          duration_iso8601: 'PT33M42S',
          related_article: null,
        },
        visible_content_html: '',
        preview_is_full: false,
        footnotes: [],
        visible_content: [],
        content_version: 1,
        paywalled: false,
      },
    },
  },
} as const;
