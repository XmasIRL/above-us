import * as mc from "@minecraft/server"
import { Test } from "@minecraft/server-gametest";
import { Session } from "game";
import { EntityData } from "entity";
import { PlayerData } from "player";
import { Move } from "move";
import { BoundsDimension } from "utils";

declare global {
  var dimensions  : { [key: string]: mc.Dimension; }
  var biomes      : { [key: string]: mc.BiomeType|undefined; }
  var sessions    : { [key: string]: Session; }
  var players     : { [key: string]: PlayerData; }
  var entities    : { [key: string]: EntityData; }
  var moves       : { [key: string]: Partial<Move>; }
}

export {};