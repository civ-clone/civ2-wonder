import { instance as availableCityBuildItemsRegistryInstance } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import { ownWonderTypes } from './lib/wonderTable';

availableCityBuildItemsRegistryInstance.register(...ownWonderTypes);
