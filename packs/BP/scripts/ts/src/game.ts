// handle game start, end, restart, cleanup, setup, onboarding, pause/resume

import { VECTOR3_ZERO } from "@minecraft/math";
import * as mc from "@minecraft/server";
import { MinecraftDimensionTypes } from "@minecraft/vanilla-data";
import { DynamicProperties, EntityEvents } from "constants";
import { EntityData } from "entity";
import { Move } from "move";
import * as player from "player";
import { BoundsDimension, generateUUID, run, save, load, getPlayer, V, range, getOverworld } from "utils";


export class Session {
  constructor(
    public players  : player.PlayerData[] = [],
    public entities : EntityData[] = [],
    public moves    : Move[]       = [],
    public playArea?: BoundsDimension,
    public isPaused : boolean = false, 
  ){}
  public static fromJSON(data:any){return new Session(
    data?.players  && Array.isArray(data.players)  ? Array.from(data.players , value => player.PlayerData.fromJSON(value)) : [],
    data?.entities && Array.isArray(data.entities) ? Array.from(data.entities, value => EntityData.fromJSON(value)) : [],
    data?.moves    && Array.isArray(data.moves)    ? Array.from(data.moves   , value => Move.fromJSON(value))       : [],
    data?.playArea && data.playArea                ? BoundsDimension.fromJSON(data.playArea)                        : undefined
  )}
  public toJSON(){ return {
    players  : Array.from(this.players  ?? [],value => value.toJSON()),
    entities : Array.from(this.entities ?? [],value => value.toJSON()),
    moves    : Array.from(this.moves    ?? [],value => value.toJSON()),
    playArea : this.playArea?.toJSON()
  }}
}

export function setupWorld() {  
  run (() => {
    loadDimensions();
    globalThis.biomes = {};
    loadSessions();
  })
}

export function loadDimensions() {
  globalThis.dimensions = {};
  globalThis.dimensions.overworld = mc.world.getDimension(MinecraftDimensionTypes.Overworld);
  globalThis.dimensions.nether    = mc.world.getDimension(MinecraftDimensionTypes.Nether);
  globalThis.dimensions.theEnd    = mc.world.getDimension(MinecraftDimensionTypes.TheEnd);
}
 
export function loadBiomesAtLocation(location: mc.Vector3, dimension?: mc.Dimension) {
  [ V.FORWARD, V.BACK, V.LEFT, V.RIGHT ].forEach( direction => {
    for (const i of range(0, 40, 5)) {
      try {
        const _dimension = dimension ?? getOverworld();
        const _location = new V(location).add(direction.scale(i))
        const biome = _dimension.getBiome(_location);
        if (!Object.keys(globalThis.biomes).includes(biome.id)) {
          globalThis.biomes[biome.id] = biome;
        }
      } catch {}
    }
  })
}

export function getSession(id:string) { 
  return globalThis.sessions[id] ; 
}

export function createSession(data:any, id:string = generateUUID()) { 
  globalThis.sessions[id] = Session.fromJSON(data);
  saveSessions(); 
  return id; 
}

export function loadSessions() { 
  globalThis.sessions = globalThis.sessions ?? {}
  const data = load(DynamicProperties.sessions);
  if (typeof data !== 'string') return;
  globalThis.sessions = Object.assign({}, ...Object.entries(JSON.parse(data)).map(([k,v]) => ({
    [k]: Session.fromJSON(v)
  })))
}

export function saveSessions() { 
  const data:{[key:string]:any} = {};
  Object.keys(globalThis.sessions).forEach( (key) => { data[key] = globalThis.sessions[key].toJSON() })
  save(DynamicProperties.sessions,JSON.stringify(data)); 
}

export function startSession(id:string) {
  const session = getSession(id);
  session.players.forEach(player => {
    
    // const activeEffects = player.entity?.getEffects()    
    player.entity?.setDynamicProperty(DynamicProperties.sessionID,id)
    
    run(() => { 
      if (session.playArea){
        player.entity?.teleport(
          { ...session.playArea.getCentre(), y: (session.playArea.getMax().y ?? 0) + 100 },
          { 
            dimension: session.playArea.dimension, 
            facingLocation: session.playArea.getCentre() 
          }
        )
      }
    });
  })
}

export function stopSession(id:string) {
  const session = getSession(id);
  session.entities.forEach(entityData => {
    if (entityData.removeAfterSession) entityData.entity?.remove();
  })
  session.players.forEach( player => {
    player.entity?.triggerEvent(EntityEvents.notInGame)
  })
}




export function runSessions() {
  for (const session of Object.values(globalThis.sessions)) {
    if (!session.isPaused) {
      session.players.forEach(player.onSessionTick)
    }
  }
}
