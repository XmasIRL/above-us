
import { Vector3Builder } from '@minecraft/math';
import * as mc from '@minecraft/server';
import * as events from 'events';
import * as game from 'game';
import { print, Bounds, clearChat, printDynamicProperties, runInterval, run } from 'utils';

export const TEST_VILLAGE_COORDS = {x:213 , y:80, z:-197}
export const TEST_VILLAGE_BOUNDS = new Bounds(
  new Vector3Builder(150, 0, -120),
  new Vector3Builder(250, 100, -280)
)

export function init(){
  events.subscribeToEvents();
  game.setupWorld(); 
}

export function main(){
  game.runSessions();
}

init();
runInterval(main);

