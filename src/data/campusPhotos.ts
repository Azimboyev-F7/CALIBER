// Campus photos from Wikimedia Commons, resized to 1400px wide. Credits are shown in the landing footer.
import mit from '../assets/universities/mit.jpg';
import harvard from '../assets/universities/harvard.jpg';
import stanford from '../assets/universities/stanford.jpg';
import yale from '../assets/universities/yale.jpg';
import princeton from '../assets/universities/princeton.jpg';
import columbia from '../assets/universities/columbia.jpg';
import cornell from '../assets/universities/cornell.jpg';
import berkeley from '../assets/universities/berkeley.jpg';
import ucla from '../assets/universities/ucla.jpg';
import caltech from '../assets/universities/caltech.jpg';
import michigan from '../assets/universities/michigan.jpg';
import cmu from '../assets/universities/cmu.jpg';
import gatech from '../assets/universities/gatech.jpg';
import purdue from '../assets/universities/purdue.jpg';
import northwestern from '../assets/universities/northwestern.jpg';
import duke from '../assets/universities/duke.jpg';
import oxford from '../assets/universities/oxford.jpg';
import cambridge from '../assets/universities/cambridge.jpg';
import toronto from '../assets/universities/toronto.jpg';

export interface CampusPhoto {
  id: string;
  label: string;
  src: string;
  match: RegExp;
  /** Absent only for the MIT photo that predates this list. */
  credit?: { author: string; license: string; source: string };
}

export const CAMPUS_PHOTOS: CampusPhoto[] = [
  { id: 'mit', label: "MIT", src: mit, match: /\bMIT\b|Massachusetts Institute of Technology/ },
  { id: 'harvard', label: "Harvard", src: harvard, match: /Harvard/, credit: { author: "Kenneth C. Zirkel", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Widener_Library,_Harvard_University.jpg" } },
  { id: 'stanford', label: "Stanford", src: stanford, match: /Stanford/, credit: { author: "Frank Schulenburg", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Stanford_Memorial_Church_(2025)-L1007381.jpg" } },
  { id: 'yale', label: "Yale", src: yale, match: /\bYale\b/, credit: { author: "ajay_suresh", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Harkness_Tower_-_Yale_University_(54106458290).jpg" } },
  { id: 'princeton', label: "Princeton", src: princeton, match: /Princeton/, credit: { author: "Smallbones", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Nassau_Hall_Princeton.JPG" } },
  { id: 'columbia', label: "Columbia", src: columbia, match: /^Columbia University/, credit: { author: "King of Hearts", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Columbia_University_New_York_November_2016_002.jpg" } },
  { id: 'cornell', label: "Cornell", src: cornell, match: /Cornell/, credit: { author: "Kenneth C. Zirkel", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Cornell_University_Arts_Quad_from_McGraw_Tower.jpg" } },
  { id: 'berkeley', label: "UC Berkeley", src: berkeley, match: /Berkeley/, credit: { author: "Firstcultural", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:UC-Berkeley-001-campanile-way-view-west-from-bottom-of-Sather-Tower.jpg" } },
  { id: 'ucla', label: "UCLA", src: ucla, match: /\bUCLA\b/, credit: { author: "Beyond My Ken", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:2019_UCLA_Royce_Hall_2.jpg" } },
  { id: 'caltech', label: "Caltech", src: caltech, match: /Caltech|California Institute of Technology/, credit: { author: "Antony-22", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Caltech_Hall_2022b.jpg" } },
  { id: 'michigan', label: "Michigan", src: michigan, match: /University of Michigan/, credit: { author: "w_lemay", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:Law_Quadrangle,_University_of_Michigan,_University_Avenue_and_State_Street,_Ann_Arbor,_MI_-_54381558390.jpg" } },
  { id: 'cmu', label: "Carnegie Mellon", src: cmu, match: /Carnegie Mellon/, credit: { author: "Dllu", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Carnegie_Mellon_Hamerschlag_Hall_and_Scott_Hall.jpg" } },
  { id: 'gatech', label: "Georgia Tech", src: gatech, match: /Georgia (Tech|Institute of Technology)/, credit: { author: "Mistercontributer", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Tech_Tower_Building_-_5.jpg" } },
  { id: 'purdue', label: "Purdue", src: purdue, match: /Purdue/, credit: { author: "Tstuddud at English Wikipedia", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:EngineeringMall.jpg" } },
  { id: 'northwestern', label: "Northwestern", src: northwestern, match: /Northwestern/, credit: { author: "Madcoverboy at English Wikipedia", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Deering_Library_Northwestern.jpg" } },
  { id: 'duke', label: "Duke", src: duke, match: /\bDuke\b/, credit: { author: "Sdkb", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Duke_University_Chapel_side_in_July_2025.jpg" } },
  { id: 'oxford', label: "Oxford", src: oxford, match: /University of Oxford/, credit: { author: "Mike Peel (www.mikepeel.net)", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Radcliffe_Camera,_Oxford.jpg" } },
  { id: 'cambridge', label: "Cambridge", src: cambridge, match: /University of Cambridge/, credit: { author: "Dmitry Tonkonog", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:20130808_Kings_College_Chapel_01.jpg" } },
  { id: 'toronto', label: "Toronto", src: toronto, match: /University of Toronto/, credit: { author: "GoginkLobabi", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Toronto_University_College_1.jpg" } },
];

/** The photo for a university name, or undefined: a wrong campus is worse than none. */
export function campusPhotoFor(name: string): CampusPhoto | undefined {
  return CAMPUS_PHOTOS.find((photo) => photo.match.test(name));
}
