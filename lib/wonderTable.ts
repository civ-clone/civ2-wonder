import {
  AdamSmithsTradingCompany,
  ApolloProgram,
  Colossus,
  CopernicusObservatory,
  CureForCancer,
  DarwinsVoyage,
  EiffelTower,
  GreatLibrary,
  GreatWall,
  HangingGardens,
  HooverDam,
  IsaacNewtonsCollege,
  JsBachsCathedral,
  KingRichardsCrusade,
  LeonardosWorkshop,
  Lighthouse,
  MagellansExpedition,
  ManhattanProject,
  MarcoPolosEmbassy,
  MichelangelosChapel,
  Oracle,
  Pyramids,
  SetiProgram,
  ShakespearesTheatre,
  StatueOfLiberty,
  SunTzusWarAcademy,
  UnitedNations,
  WomensSuffrage,
} from '../Wonders';
import { NONE, WonderRow, wonders } from '../data/wonders';
import Advance from '@civ-clone/core-science/Advance';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { advanceAt } from '@civ-clone/civ2-science/lib/advanceIndex';

/**
 * The Wonders in RULES.TXT's order (`data/wonders`' rows; OpenCiv2's `WONDER_*` indices), which is also the order of
 *  the Wonders of the World report.
 */
export const wonderTypes: (typeof Wonder)[] = [
  Pyramids,
  HangingGardens,
  Colossus,
  Lighthouse,
  GreatLibrary,
  Oracle,
  GreatWall,
  SunTzusWarAcademy,
  KingRichardsCrusade,
  MarcoPolosEmbassy,
  MichelangelosChapel,
  CopernicusObservatory,
  MagellansExpedition,
  ShakespearesTheatre,
  LeonardosWorkshop,
  JsBachsCathedral,
  IsaacNewtonsCollege,
  AdamSmithsTradingCompany,
  DarwinsVoyage,
  StatueOfLiberty,
  EiffelTower,
  WomensSuffrage,
  HooverDam,
  ManhattanProject,
  UnitedNations,
  ApolloProgram,
  SetiProgram,
  CureForCancer,
];

/** The advance at a @CIVILIZE index, or `null` for `nil`. */
export const advanceType = (index: number): typeof Advance | null =>
  index === NONE ? null : advanceAt(index);

/** Each Wonder with its row. */
export const wonderRows: [typeof Wonder, WonderRow][] = wonderTypes.map(
  (WonderType: typeof Wonder, index: number): [typeof Wonder, WonderRow] => [
    WonderType,
    wonders[index],
  ]
);

/**
 * The Wonders a plugin provides in a Civ2 game rather than this package: Leonardo's Workshop, from
 *  @civ-clone/leonardos-workshop, which the civ2 sets load. They keep their place in RULES.TXT's order (`wonderTypes`,
 *  `wonderOrder`) and their rows, which the plugin's numbers are checked against, but nothing here builds them.
 */
export const pluginWonderTypes: (typeof Wonder)[] = [LeonardosWorkshop];

/** The Wonders this package builds: `wonderTypes` but those a plugin provides. */
export const ownWonderTypes: (typeof Wonder)[] = wonderTypes.filter(
  (WonderType: typeof Wonder): boolean =>
    !pluginWonderTypes.includes(WonderType)
);

/** Each of this package's Wonders with its row. */
export const ownWonderRows: [typeof Wonder, WonderRow][] = wonderRows.filter(
  ([WonderType]: [typeof Wonder, WonderRow]): boolean =>
    ownWonderTypes.includes(WonderType)
);

export default wonderTypes;
