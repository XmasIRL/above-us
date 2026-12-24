
import { VECTOR2_ZERO, Vector2Builder, Vector2Utils, VECTOR3_ZERO, Vector3Builder, Vector3Utils } from "@minecraft/math";
import * as mc from "@minecraft/server"
import * as mc_graphics from "@minecraft/server-graphics"
import { MinecraftDimensionTypes } from "@minecraft/vanilla-data";
import { DynamicProperties, PlayerEyeHeight } from "constants";

export type Maybe<T> = T | undefined;
export type RequireAtLeastOneKey<K extends PropertyKey> = { [P in K]-?: Record<P, unknown> & Partial<Record<Exclude<K, P>, unknown>>; }[K];
export type DynamicPropertyValueTypes = string|number|boolean|mc.Vector3|undefined

export class Bounds {
  constructor(
    public from: mc.Vector3,
    public to  : mc.Vector3,
  ){}
  getMin()                  { return Vector3Utils.min(this.from,this.to) }
  getMax()                  { return Vector3Utils.max(this.from,this.to) }
  getSpan()                 { return Vector3Utils.subtract(this.getMax(),this.getMin())}
  getCentre()               { return { x: this.getMin().x + this.getSpan().x/2, y: this.getMin().y + this.getSpan().y/2, z: this.getMin().z + this.getSpan().z/2, } }
  toJSON()                  { return {from:this.from,to:this.to} }
  static fromJSON(data:any) { return new Bounds(data.from,data.to); }
}

export class BoundsDimension extends Bounds {
  constructor(
    public from: mc.Vector3,
    public to  : mc.Vector3,
    public dimension  : mc.Dimension,
  )
  { super(from,to); }
  toJSON()                  { return { ...super.toJSON(), dimension: this.dimension.id }}
  static fromJSON(data:any) { return new BoundsDimension( data.from, data.to, (data.dimension instanceof mc.Dimension) ? data.dimension : (typeof data.dimension === 'string') ?  mc.world.getDimension(data.dimension) : getOverworld())}

}

export function* range(start: number, end?: number, step = 1): Generator<number> {
  if (end === undefined) { end = start; start = 0; }
  for (let i = start; step > 0 ? i < end : i > end; i += step) { yield i; }
}

export function objectMap(obj:any,mapFn:(k:any,v:any) => any){ return Object.fromEntries(Object.entries(obj).map(mapFn)) }

export function toJSON(obj:any):any{
  return (obj === undefined || obj === null) 
    ? obj 
    : (Array.isArray(obj))  
      ? obj.map(v => toJSON(v))
      : (typeof obj === 'object') 
        ? Object.fromEntries(                                                                           // recompile to filtered JSON object   
            Object.entries(obj)
            .map(([k,v]) => [k, (v && typeof v === 'object') ? ((v as any).toJSON?.() ?? v) : v])       // if object, try its custom toJSON(), else keep as is
            .filter(([k,v]) => Object.prototype.hasOwnProperty.call(v, k))                              // strip un-original properties
            .map(([k,v]) => [k,toJSON(v)])                                                              // recurse on children
          )                                                                                                                                                        
        : obj;                                                                                          // primitives, other types (keep as is)
}

export function save(propertyID: string, data:DynamicPropertyValueTypes, entity?: mc.Entity){
  (entity ?? mc.world).setDynamicProperty(propertyID, data)
}

export function saveJSONString(propertyID: string, data:any, entity?: mc.Entity){
  try { save(propertyID, JSON.stringify(toJSON(data)), entity) } catch {}
}

export function load(propertyID: string, entity?: mc.Entity){
  return (entity ?? mc.world).getDynamicProperty(propertyID)
}

export function loadString(propertyID: string, entity?: mc.Entity): string|undefined {
  const data = load(propertyID,entity);
  if (typeof data === 'string')                               return data;
  if (typeof data === 'number' && Number.isFinite(data))      return `${data}`;
  if (typeof data === 'boolean')                              return `${data}`;
  if (isVector3(data))                                        return JSON.stringify(data);
  return undefined;
}

export function loadJSON(propertyID: string, entity?: mc.Entity){
  const data = loadString(propertyID, entity)
  return data === undefined ? data : JSON.parse(data); 
}

export function clear(propertyID?: string, entity?: mc.Entity){
  if (propertyID) (entity ?? mc.world).setDynamicProperty(propertyID)
}

export function printDynamicProperties(entity?: mc.Entity){  
  run (() => print(Object.fromEntries( (entity ?? mc.world).getDynamicPropertyIds().map(id => {
    return [id,loadString(id,entity)]
  }) )))
}

export function tryCatch<T>( f: (...args: any[]) => T ) : () => T | undefined {
  return () => { 
    try { return f() } catch (e) { console.warn(e) }
  }
}

export function run ( f: () => void ) : number { return mc.system.run(tryCatch(f));}
export function runTimeout  ( f: () => void, tickDelay   ?: number ) : number { return mc.system.runTimeout (tryCatch(f), tickDelay   );}
export function runInterval ( f: () => void, tickInterval?: number ) : number { return mc.system.runInterval(tryCatch(f), tickInterval);}
export function runDuration ( f: () => void, tickDuration?: number ) : number {
  const run_id = mc.system.runInterval(tryCatch(f))
  mc.system.runTimeout(() => mc.system.clearRun(run_id),tickDuration)
  return run_id;
}
export function runUntil ( f: () => void, testFn?: () => boolean ) : number {
  const run_id = mc.system.runInterval(tryCatch(() => !testFn?.() ? f() : mc.system.clearRun(run_id)))  
  return run_id;
}
export function runWhen ( f: () => void, testFn?: () => boolean ) : number {
  const run_id = mc.system.runInterval(tryCatch(() => testFn?.() ? (f(), mc.system.clearRun(run_id)) : null ));  
  return run_id;
}

export function print          (...message:any[])                {return run(() => mc.world.sendMessage(message.map( data => typeof data === 'string' ? data : JSON.stringify(data,null,2)) ?? ''))};
export function printActionBar (...message:any[])                {return run(() => mc.world.getAllPlayers().forEach( player => player.onScreenDisplay.setActionBar(message.map( data => typeof data === 'string' ? data : JSON.stringify(data,null,2)) ?? '')))};
export function printTitle     (title:string, ...subtitle:any[]) {return run(() => mc.world.getAllPlayers().forEach( player => 
  player.onScreenDisplay.setTitle(title ?? '', {
    fadeInDuration  :1 * mc.TicksPerSecond,
    fadeOutDuration :1 * mc.TicksPerSecond,
    stayDuration    :5 * mc.TicksPerSecond,
    subtitle        :    subtitle.map( data => typeof data === 'string' ? data : JSON.stringify(data,null,2)) ?? ''
  }))
)};

export function clearChat () {return run(() => mc.world.sendMessage('\n'.repeat(100)))}

export function randomSpread( location: mc.Vector3, spreadDistance: number ): mc.Vector3 {
  return {
    x: location.x + (Math.random() - 0.5) * spreadDistance,
    y: location.y + (Math.random() - 0.5) * spreadDistance,
    z: location.z + (Math.random() - 0.5) * spreadDistance,
  }
}

export function isLocationLoaded ( location: mc.Vector3, dimension: mc.Dimension ) : boolean {
  return dimension.isChunkLoaded(location)
}

export function getPlayer(name?: string) : mc.Player | undefined {
  return name ? mc.world.getPlayers({name})[0] : mc.world.getPlayers()[0]
}

export function toPlayerEyeHeight(location: mc.Vector3){
  return {...location,y: location.y + PlayerEyeHeight}
}

export function generateUUID () {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  })
}

export function degToRad(deg:number) { return deg * Math.PI/180.0 }
export function radToDeg(rad:number) { return rad * 180.0/Math.PI }

export function vec2ToDeg(v:mc.Vector2) {return Math.atan2(v.y,v.x)}
export function vec3ToDeg(v:mc.Vector3) {return {
  x: Math.atan2(-v.y,Math.sqrt(v.x*v.x + v.z*v.z)) * 180.0/Math.PI,
  y: Math.atan2(v.x,v.z) * 180.0/Math.PI
}}

export function isVector3(data:any) {return (typeof data === 'object') && ('x' in data  && 'y' in data && 'z' in data)}
export function isVector2(data:any) {return (typeof data === 'object') && ('x' in data  && ('y' in data || 'z' in data))}


export type Vector = RequireAtLeastOneKey<'x'|'y'|'z'>

export class V implements mc.Vector3, mc.Vector2, mc.VectorXZ {
  
  public values: number[] = [];

  constructor( ...args: (number|Vector)[] ){ 
    for (const value of args) {
      if (typeof value === 'number') this.values.push(value as number)
      else {
        if (typeof value === 'object' && 'x' in value && typeof value.x === 'number') this.values.push(value.x)
        if (typeof value === 'object' && 'y' in value && typeof value.y === 'number') this.values.push(value.y)
        if (typeof value === 'object' && 'z' in value && typeof value.z === 'number') this.values.push(value.z)
      }
    } 
  }

  set x(value: number) {this.values[0] = value ?? 0}
  set y(value: number) {this.values[1] = value ?? 0}
  set z(value: number) {this.values[2] = value ?? 0}

  get x(): number {return this.values[0] ?? 0}
  get y(): number {return this.values[1] ?? 0}
  get z(): number {return this.values[2] ?? this.values[1] ?? 0}

  get xy(): V {return new V(this.x, this.y)}
  get yx(): V {return new V(this.y, this.x)}
  get xz(): V {return new V(this.x, this.z)}
  get zx(): V {return new V(this.z, this.x)}
  get yz(): V {return new V(this.y, this.z)}
  get zy(): V {return new V(this.z, this.y)}

  get xyz(): V {return new V(this.x, this.y, this.z)}
  get xzy(): V {return new V(this.x, this.z, this.y)}
  get yxz(): V {return new V(this.y, this.x, this.z)}
  get yzx(): V {return new V(this.y, this.z, this.x)}
  get zxy(): V {return new V(this.z, this.x, this.y)}
  get zyx(): V {return new V(this.z, this.y, this.x)}

  static equals     (...v:Vector[]) : boolean { return v.every((_v,i,arr) => Vector3Utils.equals(new V(_v),new V(arr[0])))  } 
  static add        (...v:Vector[]) : V { return new V(v.reduce((_acc,_v,i,arr) => Vector3Utils.add(new V(_acc),new V(_v))))  } 
  static subtract   (...v:Vector[]) : V { return new V(v.reduce((_acc,_v,i,arr) => Vector3Utils.subtract(new V(_acc),new V(_v))))  } 
  static scale      (v:Vector, scale:number) : V { return new V(Vector3Utils.scale(new V(v),scale)) } 
  static dot        (...v:Vector[]) : number { let result = 0; return v.reduce((_acc,_v,i,arr) => result + Vector3Utils.dot(new V(_acc),new V(_v)),result)  } 
  static cross      (...v:Vector[]) : V { return new V(v.reduce((_acc,_v,i,arr) => Vector3Utils.cross(new V(_acc),new V(_v))))  } 
  static magnitude  (v:Vector) : number { return Vector3Utils.magnitude(new V(v)) } 
  static distance   (...v:Vector[]) : number { let result = 0; return v.reduce((_acc,_v,i,arr) => result + Vector3Utils.distance(new V(_acc),new V(_v)),result)  } 
  static normalize  (v:Vector) : V { return new V(Vector3Utils.normalize(new V(v))) } 
  static floor      (v:Vector) : V { return new V(Vector3Utils.floor(new V(v))) } 
  static ceil       (v:Vector) : V { return new V(Vector3Utils.ceil(new V(v))) } 
  static min        (...v:Vector[]) : V { let index = 0; return new V(v[v.reduce((_acc,_v,i,arr) => {let _min = new V(Vector3Utils.min(new V(arr[index]),new V(_v))); return _min.equals(_v) ? i : index}, index)]) } 
  static max        (...v:Vector[]) : V { let index = 0; return new V(v[v.reduce((_acc,_v,i,arr) => {let _max = new V(Vector3Utils.max(new V(arr[index]),new V(_v))); return _max.equals(_v) ? i : index}, index)]) } 
  static clamp      (v:Vector, limits?: { min?: Partial<mc.Vector3>; max?: Partial<mc.Vector3>; }) : V { return new V(Vector3Utils.clamp(new V(v),limits)) } 
  static lerp       (v1:Vector, v2:Vector, t:number) : V { return new V(Vector3Utils.lerp(new V(v1),new V(v2), t)) } 
  static slerp      (v1:Vector, v2:Vector, t:number) : V { return new V(Vector3Utils.slerp(new V(v1),new V(v2), t)) } 
  static multiply   (...v:Vector[]) : V { return new V(v.reduce((_acc,_v,i,arr) => Vector3Utils.multiply(new V(_acc),new V(_v))))  } 
  static rotateX    (v:Vector, a:number) : V { return new V(Vector3Utils.rotateX(new V(v),a)) } 
  static rotateY    (v:Vector, a:number) : V { return new V(Vector3Utils.rotateY(new V(v),a)) } 
  static rotateZ    (v:Vector, a:number) : V { return new V(Vector3Utils.rotateZ(new V(v),a)) } 
  static toString   (v:Vector, options?: { decimals?: number; delimiter?: string; }) : string { return Vector3Utils.toString(new V(v),options) } 
  static fromString (str:string, delimiter?: string) : V|undefined { let result = Vector3Utils.fromString(str,delimiter); return result ? new V(result) : result } 

  static merge      (...v:Vector[]) : V {return v.map((_v) => new V(_v)).reduce((_acc,_v,i,arr) => new V(_v.x ?? _acc.x,_v.y ?? _acc.y,_v.z ?? _acc.z))  } 
  
  equals   (...v:Vector[])                                        : boolean { return V.equals   (this,...v)}
  add      (...v:Vector[])                                        : V       { return V.add      (this,...v)}
  subtract (...v:Vector[])                                        : V       { return V.subtract (this,...v)}
  scale    (scale:number)                                         : V       { return V.scale    (this,scale)}
  dot      (...v:Vector[])                                        : number  { return V.dot      (this,...v)}
  cross    (...v:Vector[])                                        : V       { return V.cross    (this,...v)}
  magnitude()                                                     : number  { return V.magnitude(this)}
  distance (...v:Vector[])                                        : number  { return V.distance (this,...v)}
  normalize()                                                     : V       { return V.normalize(this)}
  floor    ()                                                     : V       { return V.floor    (this)}
  ceil     ()                                                     : V       { return V.ceil     (this)}
  min      (...v:Vector[])                                        : V       { return V.min      (this,...v)}
  max      (...v:Vector[])                                        : V       { return V.max      (this,...v)}
  clamp    ()                                                     : V       { return V.clamp    (this)}
  lerp     (v2:Vector, t:number)                                  : V       { return V.lerp     (this,v2,t)}
  slerp    (v2:Vector, t:number)                                  : V       { return V.slerp    (this,v2,t)}
  multiply (...v:Vector[])                                        : V       { return V.multiply (this,...v)}
  rotateX  (a:number)                                             : V       { return V.rotateX  (this,a)}
  rotateY  (a:number)                                             : V       { return V.rotateY  (this,a)}
  rotateZ  (a:number)                                             : V       { return V.rotateZ  (this,a)}
  toString (options?: { decimals?: number; delimiter?: string; }) : string  { return V.toString (this,options)} 

  merge (...v:Vector[])                                           : V       { return V.merge    (this,...v)}
 

  static LEFT         = new V(- 1   ,  0   ,  0   )
  static RIGHT        = new V(  1   ,  0   ,  0   )
  static DOWN         = new V(  0   ,- 1   ,  0   )
  static UP           = new V(  0   ,  1   ,  0   )
  static BACK         = new V(  0   ,  0   ,- 1   )
  static FORWARD      = new V(  0   ,  0   ,  1   )
  static NORTH        = new V(  0   ,  0   , -1   )
  static EAST         = new V(  1   ,  0   ,  0   )
  static SOUTH        = new V(  0   ,  0   ,  1   )
  static WEST         = new V( -1   ,  0   ,  0   )
  static HALF         = new V(  0.5 ,  0.5 ,  0.5 )
  static ONE          = new V(  1   ,  1   ,  1   )
  static ZERO         = new V(  0   ,  0   ,  0   )
  static NEGATIVE_ONE = new V( -1   , -1   , -1   )
}


export function midPoint(v1:mc.Vector3,v2:mc.Vector3){
  return { x: v1.x + (v2.x - v1.x)/2, y: v1.y + (v2.y - v1.y)/2, z: v1.z + (v2.z - v1.z)/2 }
}

export function isPointBetweenReferencePointAndPlane(testPoint: mc.Vector3, referencePoint: mc.Vector3, planeNormal: mc.Vector3, planePoint: mc.Vector3){
  const scoreReference = Vector3Utils.dot(planeNormal,Vector3Utils.subtract(referencePoint,planePoint))
  const scoreTest = Vector3Utils.dot(planeNormal,Vector3Utils.subtract(testPoint,planePoint))
  return (
    Math.sign(scoreReference) === Math.sign(scoreTest) 
    && scoreTest >= scoreReference 
  )
}


export function aabbToBlockVolume(aabb: mc.AABB) {
  return new mc.BlockVolume(
    Vector3Utils.subtract(aabb.center,aabb.extent),
    Vector3Utils.add(aabb.center,aabb.extent)
  )
}

export function getOrSetDefaultDynamicProperty(entity:mc.Entity,propertyID:string,defaultValue?:string|number|boolean|mc.Vector3) {
  const property = entity.getDynamicProperty(propertyID);
  if (!property) entity.setDynamicProperty(propertyID,defaultValue)
  return property ?? defaultValue;
}

export function getAndSetDynamicProperty(entity:mc.Entity,propertyID:string,setValue?:string|number|boolean|mc.Vector3) {
  const property = entity.getDynamicProperty(propertyID);
  entity.setDynamicProperty(propertyID,setValue)
  return property ?? setValue;
}

export function stopFlying(player:mc.Player) {
  run(() => {
    const gameMode = player.getGameMode();
    player.setGameMode(mc.GameMode.Survival);
    runTimeout(() => player.setGameMode(gameMode));
  })
}

export function getRootVehicle(entity: mc.Entity): mc.Entity {
  const root = entity.getComponent(mc.EntityComponentTypes.Riding)?.entityRidingOn
  return !root ? entity : getRootVehicle(root)
}

export function getOverworld() { return globalThis.dimensions?.overworld ?? mc.world.getDimension(MinecraftDimensionTypes.Overworld)}
export function getNether()    { return globalThis.dimensions?.nether ?? mc.world.getDimension(MinecraftDimensionTypes.Nether)}
export function getTheEnd()    { return globalThis.dimensions?.theEnd ?? mc.world.getDimension(MinecraftDimensionTypes.TheEnd)}

export function resetAllBiomeGraphics(biome: mc.BiomeType, player?: mc.Player) {
    const pa = player ? mc_graphics.getPlayerAtmospherics(biome, player) : mc_graphics.getBiomeAtmospherics(biome)
    const pc = player ? mc_graphics.getPlayerColorGrading(biome, player) : mc_graphics.getBiomeColorGrading(biome)
    const pl = player ? mc_graphics.getPlayerLighting(biome, player)     : mc_graphics.getBiomeLighting(biome)    
    const pw = player ? mc_graphics.getPlayerWater(biome, player)        : mc_graphics.getBiomeWater(biome)       
    pa.resetHorizonBlendMax   (); pa.resetHorizonBlendMieStart(); pa.resetHorizonBlendMin     (); pa.resetMoonMieStrength(); pa.resetRayleighStrength       (); pa.resetSkyHorizonColor     (); pa.resetSkyZenithColor       (); pa.resetSunGlareShape       (); pa.resetSunMieStrength();
    pc.resetHighlightsContrast(); pc.resetHighlightsGain      (); pc.resetHighlightsGamma     (); pc.resetHighlightsMin  (); pc.resetHighlightsOffset       (); pc.resetHighlightsSaturation(); pc.resetMidtonesContrast     (); pc.resetMidtonesGain        (); pc.resetMidtonesGamma (); pc.resetMidtonesOffset(); pc.resetMidtonesSaturation(); pc.resetShadowsContrast(); pc.resetShadowsGain(); pc.resetShadowsGamma(); pc.resetShadowsMax(); pc.resetShadowsOffset(); pc.resetShadowsSaturation(); pc.resetTemperature();
    pl.resetAmbientColor      (); pl.resetAmbientIlluminance  (); pl.resetEmissiveDesaturation(); pl.resetFlashColor     (); pl.resetFlashIlluminance       (); pl.resetMoonColor           (); pl.resetMoonIlluminance      (); pl.resetOrbitalOffsetDegrees(); pl.resetSkyIntensity  (); pl.resetSunColor(); pl.resetSunIlluminance();
    pw.resetCDOM              (); pw.resetChlorophyll         (); pw.resetSuspendedSediment   (); pw.resetWavesDepth     (); pw.resetWavesDirectionIncrement(); pw.resetWavesFrequency      (); pw.resetWavesFrequencyScaling(); pw.resetWavesMix            (); pw.resetWavesOctaves  (); pw.resetWavesPull(); pw.resetWavesShape(); pw.resetWavesSpeed(); pw.resetWavesSpeedScaling();
}