import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RequirementRegistry } from '@civ-clone/core-requirement/RequirementRegistry';
import { WonderRegistry } from '@civ-clone/core-wonder/WonderRegistry';
import Complete from '@civ-clone/core-science/Rules/Complete';
/**
 * The Great Library gives its owner an advance once 2 civilizations have it (OpenCiv2 `civ_give_advance`,
 *  richardpenman/civ2@49f26ec, counts civilizations 1 to 7: never the barbarians).
 */
export declare const GREAT_LIBRARY_HOLDERS = 2;
/** The Great Library's rule's id, which a plugin can place its own rule against (core-rule's `Before`, `After`). */
export declare const GREAT_LIBRARY_RULE =
  'civ2-wonder:player/research-complete/great-library';
/**
 * The Great Library's rule. Leonardo's Workshop, which a plugin provides (@civ-clone/leonardos-workshop), places its
 *  own straight before it, as OpenCiv2 `civ_give_advance` calls `civ_leonardo_upgrade` just ahead of its Great Library
 *  check.
 */
export declare const getRules: (
  playerResearchRegistry?: PlayerResearchRegistry,
  wonderRegistry?: WonderRegistry,
  requirementRegistry?: RequirementRegistry
) => Complete[];
export default getRules;
