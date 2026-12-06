import type { Photo } from "@/lib/types";

/**
 * Photography from Wikimedia Commons, with explicit provenance.
 * Replace the files and metadata with your own work whenever you like.
 */
export const photos: Photo[] = [
  {
    src: "/images/photos/aurora.webp",
    alt: "Green aurora borealis above a ship at night in Norway",
    caption: "A green curtain, briefly",
    location: "Northern Norway",
    year: "2021",
    credit: "Commander U.S. Coast Guard Atlantic Area",
    license: "CC BY 2.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Healy_under_the_Aurora_Borealis_(51524404335).jpg",
    width: 1600,
    height: 1067,
  },
  {
    src: "/images/photos/stars.webp",
    alt: "The Milky Way over dark rocks in the Atacama Desert",
    caption: "The part of the map we cannot fold",
    location: "Atacama Desert",
    year: "2010",
    credit: "G. Hüdepohl (atacamaphoto.com) / ESO",
    license: "CC BY 4.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:The_Milky_Way_seen_from_the_Atacama_Desert_(gerd_huedepohl_3).jpg",
    width: 1600,
    height: 1067,
  },
  {
    src: "/images/photos/moon.webp",
    alt: "A full moon over a dark fjord and a bare tree",
    caption: "A slow clock",
    location: "Gullmarn, Sweden",
    year: "2017",
    credit: "W.carter",
    license: "CC BY-SA 4.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Full_moon_over_Gullmarn_fjord_at_Holma_Marina_2.jpg",
    width: 1600,
    height: 1067,
  },
  {
    src: "/images/photos/sea.webp",
    alt: "Dusk over the Atlantic from a wide beach",
    caption: "Low tide, low light",
    location: "Outer Banks, North Carolina",
    year: "2014",
    credit: "Ken Lund",
    license: "CC BY-SA 2.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Dusk,_Atlantic_Ocean,_Nags_Head,_Outer_Banks,_North_Carolina_(14261729728).jpg",
    width: 1600,
    height: 1067,
  },
  {
    src: "/images/photos/mountain.webp",
    alt: "Snow-covered mountains and red cabins in Lofoten",
    caption: "The long way around",
    location: "Sakrisøy, Lofoten",
    year: "2016",
    credit: "Smtunli",
    license: "CC BY-SA 4.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Sakris%C3%B8y_village_and_mountains_Lofoten_Norway.jpg",
    width: 1600,
    height: 1067,
  },
  {
    src: "/images/photos/snow.webp",
    alt: "Snow-covered trees in blue winter light in Lapland",
    caption: "Quiet, with a little static",
    location: "Pallas-Yllästunturi, Lapland",
    year: "2019",
    credit: "Ximonic (Simo Räsänen)",
    license: "CC BY-SA 4.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Wintry_forest_on_north_side_of_Lommoltunturi_in_Pallas-Yll%C3%A4stunturi_National_Park,_Lapland,_Finland,_2019_January.jpg",
    width: 1600,
    height: 1067,
  },
];
