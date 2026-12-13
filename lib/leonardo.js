"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stolenAdvanceArrived = exports.afterStolenAdvance = exports.leonardoWait = exports.leonardoUpgrade = void 0;
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RequirementRegistry_1 = require("@civ-clone/core-requirement/RequirementRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const TransportRegistry_1 = require("@civ-clone/core-unit-transport/TransportRegistry");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const wonderUpgradeRules_1 = require("@civ-clone/base-unit-upgrade/lib/wonderUpgradeRules");
const WonderRegistry_1 = require("@civ-clone/core-wonder/WonderRegistry");
const Wonders_1 = require("../Wonders");
const upgrade_1 = require("@civ-clone/civ2-unit/lib/upgrade");
/**
 * OpenCiv2 `civ_leonardo_upgrade` (`src/auto/civ.cpp`, richardpenman/civ2@49f26ec): if `player` holds Leonardo's
 *  Workshop (`civ_has_wonder`, which goes through `wonder_get_city` and so answers no once the Wonder has expired, when
 *  any civilization knows Automobile), every one of their units that has an upgrade becomes it, all at once, one step
 *  each (civ2-unit's table, base-unit-upgrade's `wonderUpgrade`), with the cause
 *  `{ kind: 'wonder', Wonder: LeonardosWorkshop }`. Returns what was upgraded.
 *
 * The original calls it from `civ_give_advance` for the player given any advance (researched, stolen, traded, from a
 *  hut or the Great Library) after the advance is theirs, so the advance that expires the Wonder upgrades nothing; from
 *  `city_process_production_complete_improvement` when the Wonder is completed; and for the new owner when the
 *  Wonder's city changes hands (`city_capture`, and a city given in a treaty).
 */
const leonardoUpgrade = ({ playerResearchRegistry = PlayerResearchRegistry_1.instance, requirementRegistry = RequirementRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, transportRegistry = TransportRegistry_1.instance, unitRegistry = UnitRegistry_1.instance, wonderRegistry = WonderRegistry_1.instance, } = {}) => (0, wonderUpgradeRules_1.wonderUpgrade)(Wonders_1.LeonardosWorkshop, {
    ...(0, upgrade_1.upgradeOptions)({
        playerResearchRegistry,
        ruleRegistry,
        transportRegistry,
        unitRegistry,
    }),
    playerResearchRegistry,
    requirementRegistry,
    wonderRegistry,
});
exports.leonardoUpgrade = leonardoUpgrade;
/**
 * Captors whose capture pass waits for the advance they take from the city (see `Rules/City/captured`). Players are
 *  one game's own, so one serves every game; it isn't saved (a game saved while a captor chooses loses the pass).
 */
exports.leonardoWait = (0, wonderUpgradeRules_1.upgradeWait)();
/** The capture pass for `player` runs after the next advance they're given, the one they take from the city. */
const afterStolenAdvance = (player) => exports.leonardoWait.wait(player);
exports.afterStolenAdvance = afterStolenAdvance;
/** Whether `player`'s capture pass was waiting for this advance; it no longer waits. */
const stolenAdvanceArrived = (player) => exports.leonardoWait.arrived(player);
exports.stolenAdvanceArrived = stolenAdvanceArrived;
exports.default = exports.leonardoUpgrade;
//# sourceMappingURL=leonardo.js.map