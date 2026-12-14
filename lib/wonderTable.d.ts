import { WonderRow } from '../data/wonders';
import Advance from '@civ-clone/core-science/Advance';
import Wonder from '@civ-clone/core-wonder/Wonder';
/**
 * The Wonders in RULES.TXT's order (`data/wonders`' rows; OpenCiv2's `WONDER_*` indices), which is also the order of
 *  the Wonders of the World report.
 */
export declare const wonderTypes: (typeof Wonder)[];
/** The advance at a @CIVILIZE index, or `null` for `nil`. */
export declare const advanceType: (index: number) => typeof Advance | null;
/** Each Wonder with its row. */
export declare const wonderRows: [typeof Wonder, WonderRow][];
/**
 * The Wonders a plugin provides in a Civ2 game rather than this package: Leonardo's Workshop, from
 *  @civ-clone/leonardos-workshop, which the civ2 sets load. They keep their place in RULES.TXT's order (`wonderTypes`,
 *  `wonderOrder`) and their rows, which the plugin's numbers are checked against, but nothing here builds them.
 */
export declare const pluginWonderTypes: (typeof Wonder)[];
/** The Wonders this package builds: `wonderTypes` but those a plugin provides. */
export declare const ownWonderTypes: (typeof Wonder)[];
/** Each of this package's Wonders with its row. */
export declare const ownWonderRows: [typeof Wonder, WonderRow][];
export default wonderTypes;
