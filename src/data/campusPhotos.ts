// Campus photos from Wikimedia Commons, resized to 1200-1400px wide. Credits are shown in the landing footer.
// Only photos that clearly show the right campus belong here: a wrong campus is worse than none.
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
import american from '../assets/universities/american.jpg';
import asu from '../assets/universities/asu.jpg';
import bu from '../assets/universities/bu.jpg';
import carleton from '../assets/universities/carleton.jpg';
import dartmouth from '../assets/universities/dartmouth.jpg';
import drexel from '../assets/universities/drexel.jpg';
import fudan from '../assets/universities/fudan.jpg';
import gwu from '../assets/universities/gwu.jpg';
import georgetown from '../assets/universities/georgetown.jpg';
import kaist from '../assets/universities/kaist.jpg';
import kit from '../assets/universities/kit.jpg';
import lehigh from '../assets/universities/lehigh.jpg';
import lmu from '../assets/universities/lmu.jpg';
import msu from '../assets/universities/msu.jpg';
import pennstate from '../assets/universities/pennstate.jpg';
import rwth from '../assets/universities/rwth.jpg';
import rice from '../assets/universities/rice.jpg';
import sjtu from '../assets/universities/sjtu.jpg';
import skku from '../assets/universities/skku.jpg';
import tum from '../assets/universities/tum.jpg';
import tsinghua from '../assets/universities/tsinghua.jpg';
import tufts from '../assets/universities/tufts.jpg';
import tulane from '../assets/universities/tulane.jpg';
import ucsb from '../assets/universities/ucsb.jpg';
import cuboulder from '../assets/universities/cuboulder.jpg';
import florida from '../assets/universities/florida.jpg';
import uiuc from '../assets/universities/uiuc.jpg';
import unc from '../assets/universities/unc.jpg';
import upenn from '../assets/universities/upenn.jpg';
import pitt from '../assets/universities/pitt.jpg';
import rochester from '../assets/universities/rochester.jpg';
import ustc from '../assets/universities/ustc.jpg';
import sheffield from '../assets/universities/sheffield.jpg';
import utaustin from '../assets/universities/utaustin.jpg';
import uvic from '../assets/universities/uvic.jpg';
import uwmadison from '../assets/universities/uwmadison.jpg';
import villanova from '../assets/universities/villanova.jpg';
import vt from '../assets/universities/vt.jpg';
import zju from '../assets/universities/zju.jpg';
import cwru from '../assets/universities/cwru.jpg';
import emory from '../assets/universities/emory.jpg';
import heidelberg from '../assets/universities/heidelberg.jpg';
import indiana from '../assets/universities/indiana.jpg';
import northeastern from '../assets/universities/northeastern.jpg';
import rutgers from '../assets/universities/rutgers.jpg';
import stonybrook from '../assets/universities/stonybrook.jpg';
import temple from '../assets/universities/temple.jpg';
import ucsd from '../assets/universities/ucsd.jpg';
import notredame from '../assets/universities/notredame.jpg';
import usc from '../assets/universities/usc.jpg';
import uva from '../assets/universities/uva.jpg';
import yonsei from '../assets/universities/yonsei.jpg';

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
  { id: "american", label: "American University", src: american, match: /^American University$/, credit: { author: "Samschoe", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:American_University_Glover_Gate.jpg" } },
  { id: "asu", label: "Arizona State", src: asu, match: /Arizona State/, credit: { author: "Beyond My Ken", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:2021_Arizona_State_University,_Tempe_Campus,_Old_Main.jpg" } },
  { id: "bu", label: "Boston University", src: bu, match: /^Boston University/, credit: { author: "Pacamah", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Aerial_Boston_University.jpg" } },
  { id: "carleton", label: "Carleton", src: carleton, match: /Carleton University/, credit: { author: "Harleyd613", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:CarletonUniversity2022.jpg" } },
  { id: "dartmouth", label: "Dartmouth", src: dartmouth, match: /Dartmouth/, credit: { author: "Kane5187", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Dartmouth_College_campus_2007-06-23_Lord_Hall.JPG" } },
  { id: "drexel", label: "Drexel", src: drexel, match: /Drexel/, credit: { author: "Daderot", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Bossone_Research_Enterprese_Center_-_Drexel_University_-_IMG_7528.JPG" } },
  { id: "fudan", label: "Fudan", src: fudan, match: /Fudan/, credit: { author: "No machine-readable author provided. Whw assumed (based on copyright claims).", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Fudan-xianghuitang.jpg" } },
  { id: "gwu", label: "George Washington", src: gwu, match: /George Washington University/, credit: { author: "Pjn1990", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:George_Washington_University_Law_School_Buildings.JPG" } },
  { id: "georgetown", label: "Georgetown", src: georgetown, match: /Georgetown/, credit: { author: "Patrickneil", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Georgetown_Riverview.jpg" } },
  { id: "kaist", label: "KAIST", src: kaist, match: /KAIST|Korea Advanced Institute/, credit: { author: "AhmadElq", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:KAIST_fountains_view.jpg" } },
  { id: "kit", label: "Karlsruhe (KIT)", src: kit, match: /Karlsruhe/, credit: { author: "Coaster J", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Elektrotechnisches_Institut_KIT_01.jpg" } },
  { id: "lehigh", label: "Lehigh", src: lehigh, match: /Lehigh/, credit: { author: "Kenneth C. Zirkel", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Alumni_Memorial_Building_Lehigh_University.jpg" } },
  { id: "lmu", label: "LMU Munich", src: lmu, match: /Ludwig Maximilian|LMU/, credit: { author: "Seeott", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Entrance_to_LMU_Munich_main_building.jpg" } },
  { id: "msu", label: "Michigan State", src: msu, match: /Michigan State/, credit: { author: "Andrew Martin", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:Berkey_Hall_-_panoramio.jpg" } },
  { id: "pennstate", label: "Penn State", src: pennstate, match: /Penn(sylvania)? State/, credit: { author: "StateLionPro", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Beaver_Stadium_Whiteout_2018_Pregame.jpg" } },
  { id: "rwth", label: "RWTH Aachen", src: rwth, match: /RWTH/, credit: { author: "Euku:⇄", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:SuperC_-_bei_Nacht.jpg" } },
  { id: "rice", label: "Rice", src: rice, match: /^Rice University/, credit: { author: "Tendenci Software", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Duncan_Hall_at_Rice_University.jpg" } },
  { id: "sjtu", label: "Shanghai Jiao Tong", src: sjtu, match: /Shanghai Jiao Tong|SJTU/, credit: { author: "Nrwt1999", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Old_library_of_Shanghai_Jiao_Tong_University.jpg" } },
  { id: "skku", label: "Sungkyunkwan", src: skku, match: /Sungkyunkwan|SKKU/, credit: { author: "Christian Bolz", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:600_Anniversary_Hall_(3).JPG" } },
  { id: "tum", label: "TU Munich", src: tum, match: /Technical University of Munich|TUM|Technische Universit.t M/, credit: { author: "Graf-flugplatz", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:110716031-TUM.JPG" } },
  { id: "tsinghua", label: "Tsinghua", src: tsinghua, match: /Tsinghua/, credit: { author: "caitriana", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:CampusTsinghuaUniversity9.jpg" } },
  { id: "tufts", label: "Tufts", src: tufts, match: /Tufts/, credit: { author: "Akin558", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Aidekman_Arts_Center,_Tufts_University.jpg" } },
  { id: "tulane", label: "Tulane", src: tulane, match: /Tulane/, credit: { author: "EEJCC", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Gibson_Hall,_2019.jpg" } },
  { id: "ucsb", label: "UC Santa Barbara", src: ucsb, match: /Santa Barbara|UCSB/, credit: { author: "Ryosuke Yagi", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:UCSB_Henley_Gate.jpg" } },
  { id: "cuboulder", label: "CU Boulder", src: cuboulder, match: /Colorado Boulder|CU Boulder/, credit: { author: "No machine-readable author provided. Laurascudder assumed (based on copyright claims).", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:CU_boulder_campus.jpg" } },
  { id: "florida", label: "Florida", src: florida, match: /University of Florida/, credit: { author: "Ebyabe", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Gville_UF_Library_East06.jpg" } },
  { id: "uiuc", label: "Illinois Urbana-Champaign", src: uiuc, match: /Urbana|UIUC/, credit: { author: "Mahir256", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Activities_and_Recreation_Center_(ARC),_University_of_Illinois_Urbana-Champaign.jpg" } },
  { id: "unc", label: "UNC Chapel Hill", src: unc, match: /Chapel Hill/, credit: { author: "Ildar Sagdejev (Specious)", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:2008-07-21_Lenoir_Hall.jpg" } },
  { id: "upenn", label: "Penn", src: upenn, match: /University of Pennsylvania|UPenn/, credit: { author: "Michel Alexandre Salim", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:College_Hall,_University_of_Pennsylvania.jpg" } },
  { id: "pitt", label: "Pittsburgh", src: pitt, match: /University of Pittsburgh|Pitt/, credit: { author: "Dllu", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Art_gallery_at_the_Frick_Fine_Arts_Building_2.jpg" } },
  { id: "rochester", label: "Rochester", src: rochester, match: /University of Rochester/, credit: { author: "Daderot", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Eastman_School_of_Music_-_general_view.jpg" } },
  { id: "ustc", label: "USTC", src: ustc, match: /University of Science and Technology of China|USTC/, credit: { author: "Ryanli", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Gate_of_USTC.JPG" } },
  { id: "sheffield", label: "Sheffield", src: sheffield, match: /University of Sheffield/, credit: { author: "Rossi101", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Firth_Court,_The_University_of_Sheffield.jpg" } },
  { id: "utaustin", label: "UT Austin", src: utaustin, match: /Texas at Austin|UT Austin/, credit: { author: "Larry D. Moore", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Battle_hall_2014.jpg" } },
  { id: "uvic", label: "Victoria", src: uvic, match: /University of Victoria/, credit: { author: "John Newcomb", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:Bob_Wright_Centre_for_Ocean_Earth_and_Atmosphere_Sciences._READ_INFO_IN_PANORAMIO-COMMENTS_-_panoramio.jpg" } },
  { id: "uwmadison", label: "Wisconsin-Madison", src: uwmadison, match: /Wisconsin.Madison/, credit: { author: "James Steakley", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Agriculture_Hall_Madison.jpg" } },
  { id: "villanova", label: "Villanova", src: villanova, match: /Villanova/, credit: { author: "abbike18", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Corr_Hall.jpg" } },
  { id: "vt", label: "Virginia Tech", src: vt, match: /Virginia Tech|Virginia Polytechnic/, credit: { author: "Smash the Iron Cage", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Bishop-Favrao_Hall.jpg" } },
  { id: "zju", label: "Zhejiang", src: zju, match: /Zhejiang/, credit: { author: "PaintWoodSt", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Qiushi_Auditorium_at_Haining_Campus,_ZJU.jpg" } },
  { id: "cwru", label: "Case Western", src: cwru, match: /Case Western/, credit: { author: "Daderot", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Adelbert_Hall_-_Case_Western_Reserve_University.jpg" } },
  { id: "emory", label: "Emory", src: emory, match: /Emory/, credit: { author: "Daniel Mayer", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Emory_University_-_Administration_Building.JPG" } },
  { id: "heidelberg", label: "Heidelberg", src: heidelberg, match: /Heidelberg/, credit: { author: "Hermann Luyken", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:2013.10.01.111339_Alte_Br%C3%BCcke_Heiliggeistkirche_View_City_Heidelberg.jpg" } },
  { id: "indiana", label: "Indiana", src: indiana, match: /Indiana University/, credit: { author: "Mrcardon", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Franklin-hall-wideshot.jpg" } },
  { id: "northeastern", label: "Northeastern", src: northeastern, match: /Northeastern University/, credit: { author: "myself (User:Piotrus)", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Behrakis_Health_Sciences_Center_02,_Northeastern_University.jpg" } },
  { id: "rutgers", label: "Rutgers", src: rutgers, match: /Rutgers/, credit: { author: "Metallurgist", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Demarest_Hall_front.JPG" } },
  { id: "stonybrook", label: "Stony Brook", src: stonybrook, match: /Stony Brook/, credit: { author: "Kenneth C. Zirkel", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Administration_Building,_Stony_Brook_University.jpg" } },
  { id: "temple", label: "Temple", src: temple, match: /Temple University/, credit: { author: "ImagineerJC", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Beury_Beach,_Bell_Tower,_Paley_Library.jpg" } },
  { id: "ucsd", label: "UC San Diego", src: ucsd, match: /San Diego|UCSD/, credit: { author: "TritonsRising", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Altman_Clinical_and_Translational_Research_Institute_building.jpg" } },
  { id: "notredame", label: "Notre Dame", src: notredame, match: /Notre Dame/, credit: { author: "Ssantera", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Bond_Hall-_University_of_Notre_Dame-_School_of_Architecture.JPG" } },
  { id: "usc", label: "USC", src: usc, match: /University of Southern California|USC/, credit: { author: "Bobak Ha'Eri", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:052607-014-DohenyLibrary-USC.jpg" } },
  { id: "uva", label: "Virginia", src: uva, match: /University of Virginia|UVA/, credit: { author: "Packer1028", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Shannon_Library,_UVA.jpg" } },
  { id: "yonsei", label: "Yonsei", src: yonsei, match: /Yonsei/, credit: { author: "Thinkinglex", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Main_Library_at_Yonsei_University.jpg" } },
];

/** The photo for a university name, or undefined: a wrong campus is worse than none. */
export function campusPhotoFor(name: string): CampusPhoto | undefined {
  return CAMPUS_PHOTOS.find((photo) => photo.match.test(name));
}
