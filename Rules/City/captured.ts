import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import leonardoUpgrade, {
  LeonardoRegistries,
  leonardoWait,
} from '../../lib/leonardo';
import Captured from '@civ-clone/core-city/Rules/Captured';
import { LeonardosWorkshop } from '../../Wonders';
import { capturedUpgradeRule } from '@civ-clone/base-unit-upgrade/lib/wonderUpgradeRules';

/** civ2-science's rule that takes an advance from a captured city, whose captor's client chooses it. */
export const STEAL_ADVANCE_RULE = 'civ2-science:city/captured/steal-advance';

// OpenCiv2 `city_capture_aftermath` (`src/auto/city.cpp`, richardpenman/civ2@49f26ec): the city is already the captor's
//  (line 4991); `civ_steal_advance` (5525) gives the captor an advance through `civ_give_advance`, which runs
//  `civ_leonardo_upgrade` once; then, when the city is Leonardo's Workshop's (`wonder_get_city`, so not once it has
//  expired), it runs again for the captor (5542). Here the steal waits for the captor's client to choose
//  (civ2-science's rule awaits `takeAdvance`), so the advance arrives after every `Captured` rule has run. When the
//  steal will happen, this pass waits for that advance and runs straight after its own pass
//  (`Rules/Player/research-complete`), so a unit can still go two steps, as in the original.
export const getRules = (
  registries: LeonardoRegistries = {},
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Captured[] => [
  capturedUpgradeRule(
    'civ2-wonder:city/captured/leonardos-workshop',
    LeonardosWorkshop,
    leonardoUpgrade(registries),
    {
      playerResearchRegistry: registries.playerResearchRegistry,
      requirementRegistry: registries.requirementRegistry,
      wonderRegistry: registries.wonderRegistry,
      waitFor: { ruleId: STEAL_ADVANCE_RULE, wait: leonardoWait, ruleRegistry },
    }
  ),
];

export default getRules;
