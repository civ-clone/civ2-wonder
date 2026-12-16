"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.temporaryEmbassies = exports.embassyWonders = exports.UNITED_NATIONS_PROVIDER = exports.MARCO_POLOS_EMBASSY_PROVIDER = exports.MANHATTAN_PROJECT_REPUTATION = exports.EIFFEL_TOWER_ATTITUDE = void 0;
const Wonders_1 = require("../Wonders");
const RuleIds_1 = require("../RuleIds");
const InteractionRegistry_1 = require("@civ-clone/core-diplomacy/InteractionRegistry");
const core_pending_effect_1 = require("@civ-clone/core-pending-effect");
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RequirementRegistry_1 = require("@civ-clone/core-requirement/RequirementRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Turn_1 = require("@civ-clone/core-turn-based-game/Turn");
const WonderRegistry_1 = require("@civ-clone/core-wonder/WonderRegistry");
const relations_1 = require("@civ-clone/civ2-diplomacy/lib/relations");
const hasWonder_1 = require("@civ-clone/base-wonder/lib/hasWonder");
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const Contact_1 = require("@civ-clone/base-diplomacy-interaction-contact/Contact");
const Created_1 = require("@civ-clone/core-diplomacy/Rules/Interaction/Created");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const obsolete_1 = require("@civ-clone/base-wonder/lib/obsolete");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const Obsolete_1 = require("@civ-clone/core-wonder/Rules/Obsolete");
const TemporaryEmbassy_1 = require("@civ-clone/base-diplomacy/TemporaryEmbassy");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
/** How much every other player's attitude to the Eiffel Tower's owner improves (falls) when its effect is applied. */
exports.EIFFEL_TOWER_ATTITUDE = 25;
/** The worst a reputation can be after the Manhattan Project is built (lower is better). */
exports.MANHATTAN_PROJECT_REPUTATION = 6;
/** What names Marco Polo's Embassy as the provider of a `TemporaryEmbassy`. */
exports.MARCO_POLOS_EMBASSY_PROVIDER = 'civ2-wonder:marco-polos-embassy';
/** What names the United Nations as the provider of a `TemporaryEmbassy`. */
exports.UNITED_NATIONS_PROVIDER = 'civ2-wonder:united-nations';
/** The wonders that act as an embassy with every other player, for their owner: each with its provider and rule id. */
exports.embassyWonders = [
    [
        Wonders_1.MarcoPolosEmbassy,
        exports.MARCO_POLOS_EMBASSY_PROVIDER,
        RuleIds_1.MARCO_POLOS_EMBASSY_EMBASSY_RULE,
    ],
    [Wonders_1.UnitedNations, exports.UNITED_NATIONS_PROVIDER, RuleIds_1.UNITED_NATIONS_EMBASSY_RULE],
];
/**
 * Marco Polo's Embassy and the United Nations act as an embassy with everyone (civ-clone/web-renderer#2050): for each
 *  it owns, `player` holds a base-diplomacy `TemporaryEmbassy` with every other player but the barbarians, naming the
 *  wonder as its provider, and only while it owns it (base-wonder's `playerOwnsWonder`, which knows when a wonder is
 *  obsolete or its city gone). This makes the ones missing and removes the ones that no longer hold, so it may be
 *  called at any time. `built` is a wonder `player` has just built, which counts as owned unless it's obsolete already,
 *  whether or not it's registered yet. A `TemporaryEmbassy` isn't an `Embassy`: it makes no contact, and it doesn't
 *  stop a Diplomat establishing one of the player's own, which outlasts it.
 */
const temporaryEmbassies = ({ interactionRegistry = InteractionRegistry_1.instance, playerRegistry = PlayerRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, requirementRegistry = RequirementRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, turn = Turn_1.instance, wonderRegistry = WonderRegistry_1.instance, } = {}) => (player, built = null) => {
    const held = interactionRegistry
        .entries()
        .filter((interaction) => interaction instanceof TemporaryEmbassy_1.default &&
        interaction.holder() === player);
    exports.embassyWonders.forEach(([WonderType, provider]) => {
        const owns = !(0, isBarbarian_1.default)(player) &&
            (built === WonderType
                ? !(0, obsolete_1.default)(WonderType, playerResearchRegistry, requirementRegistry)
                : (0, hasWonder_1.playerOwnsWonder)(player, WonderType, wonderRegistry, playerResearchRegistry, requirementRegistry)), others = owns
            ? playerRegistry
                .entries()
                .filter((other) => other !== player && !(0, isBarbarian_1.default)(other))
            : [], ofProvider = held.filter((embassy) => embassy.provider() === provider);
        ofProvider
            .filter((embassy) => !others.includes(embassy.host()))
            .forEach((embassy) => interactionRegistry.unregister(embassy));
        others
            .filter((other) => !ofProvider.some((embassy) => embassy.host() === other))
            .forEach((other) => interactionRegistry.register(new TemporaryEmbassy_1.default(player, other, provider, ruleRegistry, turn)));
    });
};
exports.temporaryEmbassies = temporaryEmbassies;
/**
 * The diplomatic parts of Civilization II's wonders that aren't in civ2-diplomacy's own formulas (OpenCiv2,
 *  richardpenman/civ2@e39fe7b). civ2-diplomacy reads who owns Marco Polo's, the Great Wall, the United Nations, the
 *  Eiffel Tower and Magellan's Expedition itself, for the talks, the Senate, patience, reputation's recovery and share
 *  maps. Expired wonders count as absent (base-wonder's `playerOwnsWonder`, with civ2-wonder's expiries in the
 *  requirements).
 * - **Marco Polo's Embassy and the United Nations** act as an embassy with every other player for their owner, only
 *   while it owns one (`temporaryEmbassies`: a `TemporaryEmbassy`, not an `Embassy`, as the original sets no flag).
 *   They make no contact.
 * - **The Eiffel Tower** (`civ_apply_eiffel_tower`, `civ.cpp:6794-6812`), once for each player, when it is built or
 *   captured: its owner's reputation is halved (rounded down), every other player's attitude to it falls by 25, and
 *   every vendetta held against it ends. That it was applied is kept as a `PendingEffect` (`EIFFEL_TOWER_APPLIED`) on
 *   the player, which is never discharged, as the original's `CIVF_EIFFEL_APPLIED`. The original lowers every
 *   civilization's attitude, met or not; here an attitude is seeded when a pair meets (civ2-diplomacy), so a player
 *   that meets the owner later has its seeded attitude to it lowered by 25 then (`EIFFEL_TOWER_CONTACT_RULE`, after
 *   the seeding).
 * - **The Manhattan Project** (`city_production.cpp:2435-2438`), when it is built: every player's reputation becomes
 *   (reputation + 1) / 2, rounded down, at most 6.
 *
 * Barbarians take no part.
 */
const getRules = ({ interactionRegistry = InteractionRegistry_1.instance, pendingEffectRegistry = core_pending_effect_1.instance, playerRegistry = PlayerRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance, requirementRegistry = RequirementRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, turn = Turn_1.instance, wonderRegistry = WonderRegistry_1.instance, } = {}) => {
    const relations = { interactionRegistry, ruleRegistry, turn }, others = (player) => playerRegistry
        .entries()
        .filter((other) => other !== player && !(0, isBarbarian_1.default)(other)), applied = (player) => pendingEffectRegistry
        .getByTarget(player)
        .some((pendingEffect) => pendingEffect.handler() === RuleIds_1.EIFFEL_TOWER_APPLIED), applyEiffelTower = (player) => {
        if ((0, isBarbarian_1.default)(player) || applied(player)) {
            return;
        }
        pendingEffectRegistry.register(new core_pending_effect_1.PendingEffect(RuleIds_1.EIFFEL_TOWER_APPLIED, player));
        const reputations = (0, relations_1.reputation)(relations), attitudes = (0, relations_1.attitude)(relations);
        reputations.set(player, Math.floor(reputations.get(player) / 2), 'eiffel-tower');
        others(player).forEach((other) => {
            // An attitude is seeded when a pair meets (civ2-diplomacy), so only those that have met have one to change.
            if (attitudes.get(other, player) !== undefined) {
                attitudes.adjust(other, player, -exports.EIFFEL_TOWER_ATTITUDE, 'eiffel-tower');
            }
        });
        (0, relations_1.clearVendettasAgainst)(player, interactionRegistry);
    }, built = (WonderType) => (cityBuild, item) => item instanceof WonderType, holds = (WonderType) => (0, hasWonder_1.cityHasWonder)(WonderType, wonderRegistry, playerResearchRegistry, requirementRegistry);
    const embassies = (0, exports.temporaryEmbassies)({
        interactionRegistry,
        playerRegistry,
        playerResearchRegistry,
        requirementRegistry,
        ruleRegistry,
        turn,
        wonderRegistry,
    });
    return [
        // Its owner has an embassy with everyone the moment it's built, unless it's obsolete already (it owns it now,
        //  whether or not it's registered yet).
        ...exports.embassyWonders.map(([WonderType, , id]) => new BulidingComplete_1.default(id, new Criterion_1.default(built(WonderType)), new Effect_1.default((cityBuild) => embassies(cityBuild.city().player(), WonderType)), new Description_1.default({ type: 'embassy_with_all', subject: WonderType }))),
        // Which it loses with the city, captured or destroyed, as its captor gains them; `Lost` comes after the city has
        //  changed hands, and after its wonders have gone with it.
        new Lost_1.default(RuleIds_1.TEMPORARY_EMBASSY_LOST_RULE, new Effect_1.default((city, loser, taker) => {
            embassies(loser);
            if (taker !== null) {
                embassies(taker);
            }
        })),
        new Transferred_1.default(RuleIds_1.TEMPORARY_EMBASSY_TRANSFERRED_RULE, 
        // Every owner, not only the two: a civil war's rebels appear as they are given their cities, and one of the
        //  others may own the United Nations (civ-clone/web-renderer#2053).
        new Effect_1.default((city, player, from) => new Set([from, player, ...playerRegistry.entries()]).forEach((owner) => embassies(owner)))),
        // And when it goes obsolete (Marco Polo's, with Communism discovered by anyone).
        new Obsolete_1.default(RuleIds_1.TEMPORARY_EMBASSY_OBSOLETE_RULE, new Effect_1.default((wonder, city) => embassies(city.player()))),
        // And at each turn's start, which also covers a player that appears later, and a game from before these rules.
        new TurnStart_1.default(RuleIds_1.TEMPORARY_EMBASSY_TURN_START_RULE, new Effect_1.default((player) => embassies(player))),
        new BulidingComplete_1.default(RuleIds_1.EIFFEL_TOWER_COMPLETE_RULE, new Criterion_1.default(built(Wonders_1.EiffelTower)), new Effect_1.default((cityBuild) => applyEiffelTower(cityBuild.city().player())), new Description_1.default(
        // The same as its owner captures it (`EIFFEL_TOWER_CAPTURED_RULE`), and the attitude too as a player meets it
        //  later (`EIFFEL_TOWER_CONTACT_RULE`).
        { type: 'reputation_halved', subject: Wonders_1.EiffelTower }, {
            type: 'attitude_improved',
            subject: Wonders_1.EiffelTower,
            value: exports.EIFFEL_TOWER_ATTITUDE,
        }, { type: 'vendettas_end', subject: Wonders_1.EiffelTower })),
        // A pair meeting after the Eiffel Tower's effect was applied to one of them: the other likes it 25 better, as it
        //  would have had their attitudes been kept before they met. `Low`, so after civ2-diplomacy seeds them.
        new Created_1.default(RuleIds_1.EIFFEL_TOWER_CONTACT_RULE, new Low_1.default(), new Criterion_1.default((interaction) => interaction instanceof Contact_1.default), new Effect_1.default((interaction) => {
            const [player, other] = interaction.players();
            if (player === undefined || other === undefined || player === other) {
                return;
            }
            const attitudes = (0, relations_1.attitude)(relations);
            [
                [player, other],
                [other, player],
            ].forEach(([holder, toward]) => {
                if (applied(toward) &&
                    !(0, isBarbarian_1.default)(holder) &&
                    attitudes.get(holder, toward) !== undefined) {
                    attitudes.adjust(holder, toward, -exports.EIFFEL_TOWER_ATTITUDE, 'eiffel-tower');
                }
            });
        })),
        // `city_capture_aftermath` (`city.cpp:4919-4921`): the captor of the Eiffel Tower's city gets its effect, once.
        new Captured_1.default(RuleIds_1.EIFFEL_TOWER_CAPTURED_RULE, holds(Wonders_1.EiffelTower), new Effect_1.default((city, captor) => applyEiffelTower(captor))),
        new BulidingComplete_1.default(RuleIds_1.MANHATTAN_PROJECT_COMPLETE_RULE, new Criterion_1.default(built(Wonders_1.ManhattanProject)), new Effect_1.default(() => {
            const reputations = (0, relations_1.reputation)(relations);
            playerRegistry
                .entries()
                .filter((player) => !(0, isBarbarian_1.default)(player))
                .forEach((player) => {
                reputations.set(player, Math.min(exports.MANHATTAN_PROJECT_REPUTATION, Math.max(0, Math.floor((reputations.get(player) + 1) / 2))), 'manhattan-project');
            });
        }), new Description_1.default({
            type: 'reputation_recovers',
            subject: Wonders_1.ManhattanProject,
            value: exports.MANHATTAN_PROJECT_REPUTATION,
            scope: 'world',
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=diplomacy.js.map