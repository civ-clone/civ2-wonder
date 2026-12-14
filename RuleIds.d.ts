/** The handler that Darwin's Voyage's owed research completions are saved under. */
export declare const DARWINS_VOYAGE = 'civ2-wonder:darwins-voyage';
/** Any government, for the Statue of Liberty's owner. */
export declare const STATUE_OF_LIBERTY_AVAILABILITY_RULE =
  'civ2-wonder:governments/availability/statue-of-liberty';
/** Anarchy ends at the next turn's start, for the Statue of Liberty's owner. */
export declare const STATUE_OF_LIBERTY_ANARCHY_RULE =
  'civ2-wonder:player/anarchy-duration/statue-of-liberty';
/**
 * Marco Polo's Embassy and the United Nations act as an embassy with every other player for their owner: a
 *  base-diplomacy `TemporaryEmbassy` with each, which their provider (`MARCO_POLOS_EMBASSY_PROVIDER`,
 *  `UNITED_NATIONS_PROVIDER`) names, given when either is built (civ-clone/web-renderer#2050).
 */
export declare const MARCO_POLOS_EMBASSY_EMBASSY_RULE =
  'civ2-wonder:city/building-complete/marco-polos-embassy';
export declare const UNITED_NATIONS_EMBASSY_RULE =
  'civ2-wonder:city/building-complete/united-nations';
/**
 * And given or taken away as either changes hands (a city lost, captured, destroyed, or given away), goes obsolete, and
 *  at the start of each player's turn, which also covers a player that appears later.
 */
export declare const TEMPORARY_EMBASSY_LOST_RULE =
  'civ2-wonder:city/lost/temporary-embassy';
export declare const TEMPORARY_EMBASSY_TRANSFERRED_RULE =
  'civ2-wonder:city/transferred/temporary-embassy';
export declare const TEMPORARY_EMBASSY_OBSOLETE_RULE =
  'civ2-wonder:obsolete/temporary-embassy';
export declare const TEMPORARY_EMBASSY_TURN_START_RULE =
  'civ2-wonder:player/turn-start/temporary-embassy';
/** The Eiffel Tower's effect on its builder's reputation, the others' attitudes and their vendettas. */
export declare const EIFFEL_TOWER_COMPLETE_RULE =
  'civ2-wonder:city/building-complete/eiffel-tower';
/** The same for its captor, once for each player. */
export declare const EIFFEL_TOWER_CAPTURED_RULE =
  'civ2-wonder:city/captured/eiffel-tower';
/** A player that meets the Eiffel Tower's owner after its effect was applied likes it 25 better. */
export declare const EIFFEL_TOWER_CONTACT_RULE =
  'civ2-wonder:interaction/created/eiffel-tower';
/** The `PendingEffect` handler key that marks a player the Eiffel Tower's effect has been applied to (never discharged). */
export declare const EIFFEL_TOWER_APPLIED = 'civ2-wonder:eiffel-tower-applied';
/** The Manhattan Project's effect on every player's reputation. */
export declare const MANHATTAN_PROJECT_COMPLETE_RULE =
  'civ2-wonder:city/building-complete/manhattan-project';
