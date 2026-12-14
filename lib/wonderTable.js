"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ownWonderRows = exports.ownWonderTypes = exports.pluginWonderTypes = exports.wonderRows = exports.advanceType = exports.wonderTypes = void 0;
const Wonders_1 = require("../Wonders");
const wonders_1 = require("../data/wonders");
const advanceIndex_1 = require("@civ-clone/civ2-science/lib/advanceIndex");
/**
 * The Wonders in RULES.TXT's order (`data/wonders`' rows; OpenCiv2's `WONDER_*` indices), which is also the order of
 *  the Wonders of the World report.
 */
exports.wonderTypes = [
    Wonders_1.Pyramids,
    Wonders_1.HangingGardens,
    Wonders_1.Colossus,
    Wonders_1.Lighthouse,
    Wonders_1.GreatLibrary,
    Wonders_1.Oracle,
    Wonders_1.GreatWall,
    Wonders_1.SunTzusWarAcademy,
    Wonders_1.KingRichardsCrusade,
    Wonders_1.MarcoPolosEmbassy,
    Wonders_1.MichelangelosChapel,
    Wonders_1.CopernicusObservatory,
    Wonders_1.MagellansExpedition,
    Wonders_1.ShakespearesTheatre,
    Wonders_1.LeonardosWorkshop,
    Wonders_1.JsBachsCathedral,
    Wonders_1.IsaacNewtonsCollege,
    Wonders_1.AdamSmithsTradingCompany,
    Wonders_1.DarwinsVoyage,
    Wonders_1.StatueOfLiberty,
    Wonders_1.EiffelTower,
    Wonders_1.WomensSuffrage,
    Wonders_1.HooverDam,
    Wonders_1.ManhattanProject,
    Wonders_1.UnitedNations,
    Wonders_1.ApolloProgram,
    Wonders_1.SetiProgram,
    Wonders_1.CureForCancer,
];
/** The advance at a @CIVILIZE index, or `null` for `nil`. */
const advanceType = (index) => index === wonders_1.NONE ? null : (0, advanceIndex_1.advanceAt)(index);
exports.advanceType = advanceType;
/** Each Wonder with its row. */
exports.wonderRows = exports.wonderTypes.map((WonderType, index) => [
    WonderType,
    wonders_1.wonders[index],
]);
/**
 * The Wonders a plugin provides in a Civ2 game rather than this package: Leonardo's Workshop, from
 *  @civ-clone/leonardos-workshop, which the civ2 sets load. They keep their place in RULES.TXT's order (`wonderTypes`,
 *  `wonderOrder`) and their rows, which the plugin's numbers are checked against, but nothing here builds them.
 */
exports.pluginWonderTypes = [Wonders_1.LeonardosWorkshop];
/** The Wonders this package builds: `wonderTypes` but those a plugin provides. */
exports.ownWonderTypes = exports.wonderTypes.filter((WonderType) => !exports.pluginWonderTypes.includes(WonderType));
/** Each of this package's Wonders with its row. */
exports.ownWonderRows = exports.wonderRows.filter(([WonderType]) => exports.ownWonderTypes.includes(WonderType));
exports.default = exports.wonderTypes;
//# sourceMappingURL=wonderTable.js.map