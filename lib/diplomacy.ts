import {
  EiffelTower,
  ManhattanProject,
  MarcoPolosEmbassy,
  UnitedNations,
} from '../Wonders';
import {
  EIFFEL_TOWER_APPLIED,
  EIFFEL_TOWER_CAPTURED_RULE,
  EIFFEL_TOWER_COMPLETE_RULE,
  EIFFEL_TOWER_CONTACT_RULE,
  MANHATTAN_PROJECT_COMPLETE_RULE,
  MARCO_POLOS_EMBASSY_EMBASSY_RULE,
  TEMPORARY_EMBASSY_LOST_RULE,
  TEMPORARY_EMBASSY_OBSOLETE_RULE,
  TEMPORARY_EMBASSY_TRANSFERRED_RULE,
  TEMPORARY_EMBASSY_TURN_START_RULE,
  UNITED_NATIONS_EMBASSY_RULE,
} from '../RuleIds';
import {
  InteractionRegistry,
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  PendingEffect,
  PendingEffectRegistry,
  instance as pendingEffectRegistryInstance,
} from '@civ-clone/core-pending-effect';
import {
  PlayerRegistry,
  instance as playerRegistryInstance,
} from '@civ-clone/core-player/PlayerRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RequirementRegistry,
  instance as requirementRegistryInstance,
} from '@civ-clone/core-requirement/RequirementRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  Turn,
  instance as turnInstance,
} from '@civ-clone/core-turn-based-game/Turn';
import {
  WonderRegistry,
  instance as wonderRegistryInstance,
} from '@civ-clone/core-wonder/WonderRegistry';
import {
  attitude,
  clearVendettasAgainst,
  reputation,
} from '@civ-clone/civ2-diplomacy/lib/relations';
import {
  cityHasWonder,
  playerOwnsWonder,
} from '@civ-clone/base-wonder/lib/hasWonder';
import { BuildableInstance } from '@civ-clone/core-city-build/Buildable';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Wonder from '@civ-clone/core-wonder/Wonder';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import Low from '@civ-clone/core-rule/Priorities/Low';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import isObsolete from '@civ-clone/base-wonder/lib/obsolete';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Obsolete from '@civ-clone/core-wonder/Rules/Obsolete';
import TemporaryEmbassy from '@civ-clone/base-diplomacy/TemporaryEmbassy';
import Transferred from '@civ-clone/core-city/Rules/Transferred';

export interface DiplomacyRegistries {
  interactionRegistry?: InteractionRegistry;
  pendingEffectRegistry?: PendingEffectRegistry;
  playerRegistry?: PlayerRegistry;
  playerResearchRegistry?: PlayerResearchRegistry;
  requirementRegistry?: RequirementRegistry;
  ruleRegistry?: RuleRegistry;
  turn?: Turn;
  wonderRegistry?: WonderRegistry;
}

/** How much every other player's attitude to the Eiffel Tower's owner improves (falls) when its effect is applied. */
export const EIFFEL_TOWER_ATTITUDE = 25;

/** The worst a reputation can be after the Manhattan Project is built (lower is better). */
export const MANHATTAN_PROJECT_REPUTATION = 6;

/** What names Marco Polo's Embassy as the provider of a `TemporaryEmbassy`. */
export const MARCO_POLOS_EMBASSY_PROVIDER = 'civ2-wonder:marco-polos-embassy';

/** What names the United Nations as the provider of a `TemporaryEmbassy`. */
export const UNITED_NATIONS_PROVIDER = 'civ2-wonder:united-nations';

/** The wonders that act as an embassy with every other player, for their owner: each with its provider and rule id. */
export const embassyWonders: [typeof Wonder, string, string][] = [
  [
    MarcoPolosEmbassy,
    MARCO_POLOS_EMBASSY_PROVIDER,
    MARCO_POLOS_EMBASSY_EMBASSY_RULE,
  ],
  [UnitedNations, UNITED_NATIONS_PROVIDER, UNITED_NATIONS_EMBASSY_RULE],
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
export const temporaryEmbassies =
  ({
    interactionRegistry = interactionRegistryInstance,
    playerRegistry = playerRegistryInstance,
    playerResearchRegistry = playerResearchRegistryInstance,
    requirementRegistry = requirementRegistryInstance,
    ruleRegistry = ruleRegistryInstance,
    turn = turnInstance,
    wonderRegistry = wonderRegistryInstance,
  }: DiplomacyRegistries = {}) =>
  (player: Player, built: typeof Wonder | null = null): void => {
    const held = interactionRegistry
      .entries()
      .filter(
        (interaction): interaction is TemporaryEmbassy =>
          interaction instanceof TemporaryEmbassy &&
          interaction.holder() === player
      );

    embassyWonders.forEach(
      ([WonderType, provider]: [typeof Wonder, string, string]): void => {
        const owns =
            !isBarbarian(player) &&
            (built === WonderType
              ? !isObsolete(
                  WonderType,
                  playerResearchRegistry,
                  requirementRegistry
                )
              : playerOwnsWonder(
                  player,
                  WonderType,
                  wonderRegistry,
                  playerResearchRegistry,
                  requirementRegistry
                )),
          others = owns
            ? playerRegistry
                .entries()
                .filter(
                  (other: Player): boolean =>
                    other !== player && !isBarbarian(other)
                )
            : [],
          ofProvider = held.filter(
            (embassy: TemporaryEmbassy): boolean =>
              embassy.provider() === provider
          );

        ofProvider
          .filter(
            (embassy: TemporaryEmbassy): boolean =>
              !others.includes(embassy.host())
          )
          .forEach((embassy: TemporaryEmbassy): void =>
            interactionRegistry.unregister(embassy)
          );

        others
          .filter(
            (other: Player): boolean =>
              !ofProvider.some(
                (embassy: TemporaryEmbassy): boolean => embassy.host() === other
              )
          )
          .forEach((other: Player): void =>
            interactionRegistry.register(
              new TemporaryEmbassy(player, other, provider, ruleRegistry, turn)
            )
          );
      }
    );
  };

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
export const getRules = ({
  interactionRegistry = interactionRegistryInstance,
  pendingEffectRegistry = pendingEffectRegistryInstance,
  playerRegistry = playerRegistryInstance,
  playerResearchRegistry = playerResearchRegistryInstance,
  requirementRegistry = requirementRegistryInstance,
  ruleRegistry = ruleRegistryInstance,
  turn = turnInstance,
  wonderRegistry = wonderRegistryInstance,
}: DiplomacyRegistries = {}): (
  | BuildingComplete
  | Captured
  | Created
  | Lost
  | Obsolete
  | Transferred
  | TurnStart
)[] => {
  const relations = { interactionRegistry, ruleRegistry, turn },
    others = (player: Player): Player[] =>
      playerRegistry
        .entries()
        .filter(
          (other: Player): boolean => other !== player && !isBarbarian(other)
        ),
    applied = (player: Player): boolean =>
      pendingEffectRegistry
        .getByTarget(player)
        .some(
          (pendingEffect: PendingEffect): boolean =>
            pendingEffect.handler() === EIFFEL_TOWER_APPLIED
        ),
    applyEiffelTower = (player: Player): void => {
      if (isBarbarian(player) || applied(player)) {
        return;
      }

      pendingEffectRegistry.register(
        new PendingEffect(EIFFEL_TOWER_APPLIED, player)
      );

      const reputations = reputation(relations),
        attitudes = attitude(relations);

      reputations.set(
        player,
        Math.floor(reputations.get(player) / 2),
        'eiffel-tower'
      );

      others(player).forEach((other: Player): void => {
        // An attitude is seeded when a pair meets (civ2-diplomacy), so only those that have met have one to change.
        if (attitudes.get(other, player) !== undefined) {
          attitudes.adjust(
            other,
            player,
            -EIFFEL_TOWER_ATTITUDE,
            'eiffel-tower'
          );
        }
      });

      clearVendettasAgainst(player, interactionRegistry);
    },
    built =
      (WonderType: typeof Wonder) =>
      (cityBuild: CityBuild, item: BuildableInstance): boolean =>
        item instanceof WonderType,
    holds = (WonderType: typeof Wonder) =>
      cityHasWonder(
        WonderType,
        wonderRegistry,
        playerResearchRegistry,
        requirementRegistry
      );

  const embassies = temporaryEmbassies({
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
    ...embassyWonders.map(
      ([WonderType, , id]: [typeof Wonder, string, string]): BuildingComplete =>
        new BuildingComplete(
          id,
          new Criterion(built(WonderType)),
          new Effect((cityBuild: CityBuild): void =>
            embassies(cityBuild.city().player(), WonderType)
          ),
          new Description({ type: 'embassy_with_all', subject: WonderType })
        )
    ),
    // Which it loses with the city, captured or destroyed, as its captor gains them; `Lost` comes after the city has
    //  changed hands, and after its wonders have gone with it.
    new Lost(
      TEMPORARY_EMBASSY_LOST_RULE,
      new Effect((city: City, loser: Player, taker: Player | null): void => {
        embassies(loser);

        if (taker !== null) {
          embassies(taker);
        }
      })
    ),
    new Transferred(
      TEMPORARY_EMBASSY_TRANSFERRED_RULE,
      // Every owner, not only the two: a civil war's rebels appear as they are given their cities, and one of the
      //  others may own the United Nations (civ-clone/web-renderer#2053).
      new Effect((city: City, player: Player, from: Player): void =>
        new Set([from, player, ...playerRegistry.entries()]).forEach(
          (owner: Player): void => embassies(owner)
        )
      )
    ),
    // And when it goes obsolete (Marco Polo's, with Communism discovered by anyone).
    new Obsolete(
      TEMPORARY_EMBASSY_OBSOLETE_RULE,
      new Effect((wonder: Wonder, city: City): void => embassies(city.player()))
    ),
    // And at each turn's start, which also covers a player that appears later, and a game from before these rules.
    new TurnStart(
      TEMPORARY_EMBASSY_TURN_START_RULE,
      new Effect((player: Player): void => embassies(player))
    ),

    new BuildingComplete(
      EIFFEL_TOWER_COMPLETE_RULE,
      new Criterion(built(EiffelTower)),
      new Effect((cityBuild: CityBuild): void =>
        applyEiffelTower(cityBuild.city().player())
      ),
      new Description(
        // The same as its owner captures it (`EIFFEL_TOWER_CAPTURED_RULE`), and the attitude too as a player meets it
        //  later (`EIFFEL_TOWER_CONTACT_RULE`).
        { type: 'reputation_halved', subject: EiffelTower },
        {
          type: 'attitude_improved',
          subject: EiffelTower,
          value: EIFFEL_TOWER_ATTITUDE,
        },
        { type: 'vendettas_end', subject: EiffelTower }
      )
    ),

    // A pair meeting after the Eiffel Tower's effect was applied to one of them: the other likes it 25 better, as it
    //  would have had their attitudes been kept before they met. `Low`, so after civ2-diplomacy seeds them.
    new Created(
      EIFFEL_TOWER_CONTACT_RULE,
      new Low(),
      new Criterion(
        (interaction: Interaction): boolean => interaction instanceof Contact
      ),
      new Effect((interaction: Interaction): void => {
        const [player, other] = interaction.players();

        if (player === undefined || other === undefined || player === other) {
          return;
        }

        const attitudes = attitude(relations);

        [
          [player, other],
          [other, player],
        ].forEach(([holder, toward]: Player[]): void => {
          if (
            applied(toward) &&
            !isBarbarian(holder) &&
            attitudes.get(holder, toward) !== undefined
          ) {
            attitudes.adjust(
              holder,
              toward,
              -EIFFEL_TOWER_ATTITUDE,
              'eiffel-tower'
            );
          }
        });
      })
    ),

    // `city_capture_aftermath` (`city.cpp:4919-4921`): the captor of the Eiffel Tower's city gets its effect, once.
    new Captured(
      EIFFEL_TOWER_CAPTURED_RULE,
      holds(EiffelTower),
      new Effect((city: City, captor: Player): void => applyEiffelTower(captor))
    ),

    new BuildingComplete(
      MANHATTAN_PROJECT_COMPLETE_RULE,
      new Criterion(built(ManhattanProject)),
      new Effect((): void => {
        const reputations = reputation(relations);

        playerRegistry
          .entries()
          .filter((player: Player): boolean => !isBarbarian(player))
          .forEach((player: Player): void => {
            reputations.set(
              player,
              Math.min(
                MANHATTAN_PROJECT_REPUTATION,
                Math.max(0, Math.floor((reputations.get(player) + 1) / 2))
              ),
              'manhattan-project'
            );
          });
      }),
      new Description({
        type: 'reputation_recovers',
        subject: ManhattanProject,
        value: MANHATTAN_PROJECT_REPUTATION,
        scope: 'world',
      })
    ),
  ];
};

export default getRules;
