import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RequirementRegistry,
  instance as requirementRegistryInstance,
} from '@civ-clone/core-requirement/RequirementRegistry';
import {
  WonderRegistry,
  instance as wonderRegistryInstance,
} from '@civ-clone/core-wonder/WonderRegistry';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Description from '@civ-clone/core-rule/Description';
import { GreatLibrary } from '../../Wonders';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { describedRule } from '../../lib/describedRule';
import { greatLibraryRules } from '@civ-clone/base-wonder/lib/greatLibraryRules';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/**
 * The Great Library gives its owner an advance once 2 civilizations have it (OpenCiv2 `civ_give_advance`,
 *  richardpenman/civ2@49f26ec, counts civilizations 1 to 7: never the barbarians).
 */
export const GREAT_LIBRARY_HOLDERS = 2;

/** The Great Library's rule's id, which a plugin can place its own rule against (core-rule's `Before`, `After`). */
export const GREAT_LIBRARY_RULE =
  'civ2-wonder:player/research-complete/great-library';

/**
 * The Great Library's rule. Leonardo's Workshop, which a plugin provides (@civ-clone/leonardos-workshop), places its
 *  own straight before it, as OpenCiv2 `civ_give_advance` calls `civ_leonardo_upgrade` just ahead of its Great Library
 *  check.
 */
export const getRules = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  wonderRegistry: WonderRegistry = wonderRegistryInstance,
  requirementRegistry: RequirementRegistry = requirementRegistryInstance
): Complete[] => [
  // base-wonder's rule, saying what it does (civ-clone/web-renderer#1196).
  ...greatLibraryRules(
    {
      GreatLibrary,
      holders: GREAT_LIBRARY_HOLDERS,
      id: GREAT_LIBRARY_RULE,
      counts: (playerResearch: PlayerResearch): boolean =>
        !isBarbarian(playerResearch.player()),
    },
    playerResearchRegistry,
    wonderRegistry,
    requirementRegistry
  ).map(
    (rule: Complete): Complete =>
      describedRule(
        rule,
        new Description({
          type: 'shared_advances',
          subject: GreatLibrary,
          value: GREAT_LIBRARY_HOLDERS,
        })
      )
  ),
];

export default getRules;
