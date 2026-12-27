// A ready-to-play quiz, so a first game needs no preparation. Photos and clips are from Wikimedia Commons.
import type { Answer, Media, Quiz } from "./types";

const a = (...texts: string[]): Answer[] => texts.map(text => ({ text }));
const commons = (path: string): Media => ({ kind: "image", src: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${path}`, credit: "Foto: Wikimedia Commons" });
const photo = (text: string, path: string): Answer => ({ text, media: commons(path) });
const link = (text: string, ...tiles: string[]): Answer => ({ text, tiles });

export const SAMPLE_QUIZ: Quiz = {
  id: "voorbeeld",
  title: "Voorbeeldquiz",
  startSeconds: 60,
  rounds: [
    {
      id: "r-reeks",
      kind: "series",
      title: "Opwarmer",
      questions: [
        { id: "s1", prompt: "Wat is de hoofdstad van Canada?", answers: a("Ottawa") },
        { id: "s2", prompt: "Hoeveel poten heeft een spin?", answers: a("Acht") },
        { id: "s3", prompt: "Welk chemisch element heeft het symbool Fe?", answers: a("IJzer") },
        { id: "s4", prompt: "In welk land ligt de stad Marrakesh?", answers: a("Marokko") },
        { id: "s5", prompt: "Wie schilderde 'De Sterrennacht'?", answers: a("Vincent van Gogh") },
        { id: "s6", prompt: "Hoeveel minuten duurt een rugbywedstrijd (zonder verlengingen)?", answers: a("80 minuten") },
        { id: "s7", prompt: "Welke planeet staat het dichtst bij de zon?", answers: a("Mercurius") },
        { id: "s8", prompt: "Wat is het grootste orgaan van het menselijk lichaam?", answers: a("De huid") },
        { id: "s9", prompt: "In welk jaar viel de Berlijnse Muur?", answers: a("1989") },
        { id: "s10", prompt: "Hoe heet de munteenheid van Japan?", answers: a("Yen") },
        { id: "s11", prompt: "Welke Belgische stripfiguur heeft een hondje dat Bobbie heet?", answers: a("Kuifje") },
        { id: "s12", prompt: "Wat is de langste rivier van Europa?", answers: a("De Wolga") }
      ]
    },
    {
      id: "r-sleutel",
      kind: "keys",
      title: "Sleutelwoorden",
      questions: [
        { id: "k1", prompt: "Wat weet je over Leonardo da Vinci?", answers: a("Mona Lisa", "Het Laatste Avondmaal", "Renaissance", "Uitvinder / vliegmachine") },
        { id: "k2", prompt: "Wat weet je over de planeet Mars?", answers: a("Rode planeet", "Twee manen", "Vierde planeet", "Olympus Mons") },
        { id: "k3", prompt: "Wat weet je over de Titanic?", answers: a("IJsberg", "1912", "Eerste reis / maidentrip", "New York") }
      ]
    },
    {
      id: "r-verbanden",
      kind: "puzzle",
      title: "Verbanden",
      questions: [
        {
          id: "p1",
          prompt: "Zoek de drie verbanden.",
          answers: [
            link("Planeten", "Mars", "Venus", "Jupiter", "Saturnus"),
            link("Chocoladerepen", "Twix", "Bounty", "Snickers", "Leo"),
            link("Hoofdsteden", "Rome", "Parijs", "Madrid", "Lissabon")
          ]
        },
        {
          id: "p2",
          prompt: "Zoek de drie verbanden.",
          answers: [
            link("Kazen", "Gouda", "Brie", "Feta", "Edam"),
            link("Nederlandse steden", "Delft", "Utrecht", "Leiden", "Haarlem"),
            link("Schilders", "Rembrandt", "Vermeer", "Rubens", "Magritte")
          ]
        },
        {
          id: "p3",
          prompt: "Zoek de drie verbanden.",
          answers: [
            link("Kleuren", "Oranje", "Indigo", "Magenta", "Turkoois"),
            link("Fruit", "Kiwi", "Mango", "Citroen", "Banaan"),
            link("Vogels", "Mus", "Merel", "Specht", "Uil")
          ]
        }
      ]
    },
    {
      id: "r-foto",
      kind: "gallery",
      title: "Fotoronde",
      questions: [
        {
          id: "g1",
          prompt: "Bezienswaardigheden in België",
          answers: [
            photo("Atomium", "0/08/Laeken_Atomium_06.jpg/1280px-Laeken_Atomium_06.jpg"),
            photo("Manneken Pis", "c/c4/Bruxelles_Manneken_Pis_cropped.jpg/1280px-Bruxelles_Manneken_Pis_cropped.jpg"),
            photo("Belfort van Brugge", "3/37/Brugge_Belfort_HDR.jpg/1280px-Brugge_Belfort_HDR.jpg"),
            photo("Grote Markt van Brussel", "3/31/Grand-Place%2C_Brussels_-_panorama%2C_June_2018_%28cropped%29.jpg/1280px-Grand-Place%2C_Brussels_-_panorama%2C_June_2018_%28cropped%29.jpg"),
            photo("Gravensteen (Gent)", "f/fd/Gent_Gravensteen_R01.jpg/1280px-Gent_Gravensteen_R01.jpg"),
            photo("Onze-Lieve-Vrouwekathedraal (Antwerpen)", "c/c3/Exterior_of_Onze-Lieve-Vrouwekathedraal_%28Antwerp%29-.jpg/1280px-Exterior_of_Onze-Lieve-Vrouwekathedraal_%28Antwerp%29-.jpg")
          ]
        },
        {
          id: "g2",
          prompt: "Dieren",
          answers: [
            photo("Reuzenpanda", "8/80/Ailuropoda_melanoleuca_Schoenbrunn_07-2008.jpg/1280px-Ailuropoda_melanoleuca_Schoenbrunn_07-2008.jpg"),
            photo("Rode panda", "e/e6/Red_Panda_%2824986761703%29.jpg/1280px-Red_Panda_%2824986761703%29.jpg"),
            photo("Vogelbekdier", "1/1a/Duck-billed_platypus_%28Ornithorhynchus_anatinus%29_Scottsdale.jpg/1280px-Duck-billed_platypus_%28Ornithorhynchus_anatinus%29_Scottsdale.jpg"),
            photo("Axolotl", "0/00/Axolotl_ganz.jpg/1280px-Axolotl_ganz.jpg"),
            photo("Toekan", "5/5a/006_Toco_toucan_in_Encontro_das_%C3%81guas_State_Park_Photo_by_Giles_Laurent_%28cropped%29.jpg/1280px-006_Toco_toucan_in_Encontro_das_%C3%81guas_State_Park_Photo_by_Giles_Laurent_%28cropped%29.jpg"),
            photo("Sneeuwluipaard", "a/a5/Irbis4.JPG/1280px-Irbis4.JPG")
          ]
        },
        {
          id: "g3",
          prompt: "Wereldwonderen en monumenten",
          answers: [
            photo("Taj Mahal", "b/bd/Taj_Mahal%2C_Agra%2C_India_edit3.jpg/1280px-Taj_Mahal%2C_Agra%2C_India_edit3.jpg"),
            photo("Colosseum", "d/de/Colosseo_2020.jpg/1280px-Colosseo_2020.jpg"),
            photo("Machu Picchu", "b/bb/Machu_Picchu%2C_2023_%28012%29.jpg/1280px-Machu_Picchu%2C_2023_%28012%29.jpg"),
            photo("Chinese Muur", "2/23/The_Great_Wall_of_China_at_Jinshanling-edit.jpg/1280px-The_Great_Wall_of_China_at_Jinshanling-edit.jpg"),
            photo("Mont-Saint-Michel", "7/78/Mont-Saint-Michel_vu_du_ciel.jpg/1280px-Mont-Saint-Michel_vu_du_ciel.jpg"),
            photo("Christus de Verlosser (Rio)", "4/4f/Christ_the_Redeemer_-_Cristo_Redentor.jpg/1280px-Christ_the_Redeemer_-_Cristo_Redentor.jpg")
          ]
        }
      ]
    },
    {
      id: "r-video",
      kind: "memory",
      title: "Videoronde",
      questions: [
        {
          id: "m1",
          prompt: "Waarover ging dit fragment?",
          media: {
            kind: "video",
            src: "https://upload.wikimedia.org/wikipedia/commons/8/88/Jack_King%27s_Apollo_11_Launch_Commentary_o4OBKOlgmfo.webm",
            credit: "Video: NASA, via Wikimedia Commons"
          },
          answers: a("Apollo 11", "Lancering", "Saturn V", "1969", "Neil Armstrong")
        },
        {
          id: "m2",
          prompt: "Waarover ging dit fragment?",
          media: {
            kind: "video",
            src: "https://upload.wikimedia.org/wikipedia/commons/1/1b/NASA-MarsIngenuityHelicopter-FirstFlightVideo-20210419.webm",
            credit: "Video: NASA/JPL-Caltech, via Wikimedia Commons"
          },
          answers: a("Mars", "Helikopter", "Ingenuity", "NASA", "2021")
        },
        {
          id: "m3",
          prompt: "Waarover gaat deze foto?",
          media: commons("a/a8/Tour_Eiffel_Wikimedia_Commons.jpg/1280px-Tour_Eiffel_Wikimedia_Commons.jpg"),
          answers: a("Eiffeltoren", "Parijs", "Wereldtentoonstelling", "1889", "Gustave Eiffel")
        }
      ]
    },
    {
      id: "r-finale",
      kind: "final",
      title: "Finale",
      questions: [
        { id: "f1", prompt: "Noem de kleuren van de Olympische ringen.", answers: a("Blauw", "Geel", "Zwart", "Groen", "Rood") },
        { id: "f2", prompt: "Noem de vijf Vlaamse provincies.", answers: a("Antwerpen", "Limburg", "Oost-Vlaanderen", "West-Vlaanderen", "Vlaams-Brabant") },
        { id: "f3", prompt: "Noem de vijf zintuigen.", answers: a("Zicht", "Gehoor", "Reuk", "Smaak", "Tast") },
        { id: "f4", prompt: "Noem de vijf oceanen.", answers: a("Atlantische Oceaan", "Stille Oceaan", "Indische Oceaan", "Noordelijke IJszee", "Zuidelijke Oceaan") },
        { id: "f5", prompt: "Noem de vijf oorspronkelijke Nobelprijzen.", answers: a("Natuurkunde", "Scheikunde", "Geneeskunde", "Literatuur", "Vrede") },
        { id: "f6", prompt: "Noem de vijf vingers van een hand.", answers: a("Duim", "Wijsvinger", "Middelvinger", "Ringvinger", "Pink") },
        { id: "f7", prompt: "Noem de vijf Grote Meren in Noord-Amerika.", answers: a("Superior", "Michigan", "Huron", "Erie", "Ontario") },
        { id: "f8", prompt: "Noem de vijf landen met de meeste inwoners.", answers: a("India", "China", "Verenigde Staten", "Indonesië", "Pakistan") }
      ]
    }
  ]
};
