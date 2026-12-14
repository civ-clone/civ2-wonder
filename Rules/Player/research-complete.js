"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.GREAT_LIBRARY_RULE = exports.GREAT_LIBRARY_HOLDERS = void 0;
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RequirementRegistry_1 = require("@civ-clone/core-requirement/RequirementRegistry");
const WonderRegistry_1 = require("@civ-clone/core-wonder/WonderRegistry");
const Description_1 = require("@civ-clone/core-rule/Description");
const Wonders_1 = require("../../Wonders");
const describedRule_1 = require("../../lib/describedRule");
const greatLibraryRules_1 = require("@civ-clone/base-wonder/lib/greatLibraryRules");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/**
 * The Great Library gives its owner an advance once 2 civilizations have it (OpenCiv2 `civ_give_advance`,
 *  richardpenman/civ2@49f26ec, counts civilizations 1 to 7: never the barbarians).
 */
exports.GREAT_LIBRARY_HOLDERS = 2;
/** The Great Library's rule's id, which a plugin can place its own rule against (core-rule's `Before`, `After`). */
exports.GREAT_LIBRARY_RULE = 'civ2-wonder:player/research-complete/great-library';
/**
 * The Great Library's rule. Leonardo's Workshop, which a plugin provides (@civ-clone/leonardos-workshop), places its
 *  own straight before it, as OpenCiv2 `civ_give_advance` calls `civ_leonardo_upgrade` just ahead of its Great Library
 *  check.
 */
const getRules = (playerResearchRegistry = PlayerResearchRegistry_1.instance, wonderRegistry = WonderRegistry_1.instance, requirementRegistry = RequirementRegistry_1.instance) => [
    // base-wonder's rule, saying what it does (civ-clone/web-renderer#1196).
    ...(0, greatLibraryRules_1.greatLibraryRules)({
        GreatLibrary: Wonders_1.GreatLibrary,
        holders: exports.GREAT_LIBRARY_HOLDERS,
        id: exports.GREAT_LIBRARY_RULE,
        counts: (playerResearch) => !(0, isBarbarian_1.default)(playerResearch.player()),
    }, playerResearchRegistry, wonderRegistry, requirementRegistry).map((rule) => (0, describedRule_1.describedRule)(rule, new Description_1.default({
        type: 'shared_advances',
        subject: Wonders_1.GreatLibrary,
        value: exports.GREAT_LIBRARY_HOLDERS,
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=research-complete.js.map