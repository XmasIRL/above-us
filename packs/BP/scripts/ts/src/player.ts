import { VECTOR2_ZERO, Vector2Utils, VECTOR3_DOWN, VECTOR3_ONE, VECTOR3_UP, VECTOR3_ZERO, Vector3Builder, Vector3Utils } from '@minecraft/math'
import * as mc from '@minecraft/server'
import { MinecraftEffectTypes } from '@minecraft/vanilla-data'
import { CameraPresets, DynamicProperties, EntityEvents, EntityProperties, EntityFamilyTypes, EntityTypes, MaxEffectAmplifier, MaxEffectTicks, PlayerCursorOffset, PlayerEyeHeight, MinecraftParticleTypes, PlayerFOV } from 'constants'
import * as game from 'game'
import * as stars from 'stars'
import { degToRad, isPointBetweenReferencePointAndPlane, printActionBar, range, run, runInterval, save, toPlayerEyeHeight, V } from 'utils'

export class PlayerData {
  
  constructor(
    public entity?: mc.Player,
    public selectedEntity?: mc.Entity
  ){}

  static fromJSON(data: any) { return new PlayerData( 
    data.entity?.name ? mc.world.getPlayers({name: data.entity.name})[0] 
                      : data.name ? mc.world.getPlayers({name: data.name})[0] 
                      : undefined,
    data.selectedEntity
  )}

  toJSON() { return { ...this, 
    entity: {name: this.entity?.name} 
  }}
}

export function savePlayerEffectsBeforeSession(playerData:PlayerData){
  const data = JSON.stringify(playerData.entity?.getEffects() ?? [])
  save(DynamicProperties.playerEffectsBeforeSession,data,playerData.entity)
}


export function onPlayerSpawnAfter(event: mc.PlayerSpawnAfterEvent) {
  if (event.initialSpawn) {
    game.loadSessions();
    Object.values(globalThis.sessions).forEach(session => {
      if (session.players.some(player => (player.entity?.name === event.player.name))) {
        event.player.triggerEvent(EntityEvents.inGame)
      }  
    })
    event.player.setDynamicProperty(DynamicProperties.isInMoveCamera)
  }
}


export function onSessionTick(playerData: PlayerData){
  
  const player = playerData.entity;
  if (!player?.isValid) return;

  const playerLocation = new V(player.location);   
  // game.loadBiomesAtLocation(playerLocation,player.dimension);

  player.addEffect(MinecraftEffectTypes.Weakness,MaxEffectTicks,{
    amplifier: MaxEffectAmplifier,
    showParticles: false
  })
  
  // player.addEffect(MinecraftEffectTypes.Invisibility,MaxEffectTicks,{
  //   amplifier: MaxEffectAmplifier,
  //   showParticles: false
  // })

  // player.addEffect(MinecraftEffectTypes.SlowFalling,MaxEffectTicks,{
  //   amplifier: MaxEffectAmplifier,
  //   showParticles: false
  // })

  player.camera.setFov({fov: PlayerFOV, easeOptions: {easeTime: 1, easeType: mc.EasingType.InCubic}})
  
  if(player.isFlying) {
    if (!player.getDynamicProperty(DynamicProperties.isInMoveCamera)) {
      stars.stopDarkMode(player)
      startMoveCamera(player)
    }
    showCursor(player)
  } 
  else {
    if (player.getDynamicProperty(DynamicProperties.isInMoveCamera)) {
      stopMoveCamera(player)
      stars.startDarkMode(player)
    }    
    stars.darkMode(player)
    player.clearVelocity()
    hideCursor(player)
  }

}


export function showCursor(player: mc.Player) {
  
  const playerOrigin = toPlayerEyeHeight(player.location)
  const cursorOrigin = Vector3Utils.subtract(playerOrigin, {y: 1064})  
  
  const pointerEntityID = player.getDynamicProperty(DynamicProperties.pointerEntity) as string
  let pointerEntity = pointerEntityID ? mc.world.getEntity(pointerEntityID) : undefined

  const cursorEntityID = player.getDynamicProperty(DynamicProperties.cursorEntity) as string
  let cursorEntity = cursorEntityID ? mc.world.getEntity(cursorEntityID) : undefined
  
  let cursorLocation:mc.Vector3|undefined;
  let cursorBounds = VECTOR3_ONE;

  let cursorTarget;
  let cursorTargetDistance;
  let cursorTargetBlock;

  let cursorRotation;
  
  
  const cursorTargetCastSpan = 0.6

  let left  = Vector3Utils.cross(player.getViewDirection(),VECTOR3_DOWN)
  let right = Vector3Utils.cross(player.getViewDirection(),VECTOR3_UP)
  let up    = Vector3Utils.cross(player.getViewDirection(),left)
  let down  = Vector3Utils.cross(player.getViewDirection(),right)
  left  = Vector3Utils.add(cursorOrigin, Vector3Utils.scale(left,cursorTargetCastSpan/2))
  right = Vector3Utils.add(cursorOrigin, Vector3Utils.scale(right,cursorTargetCastSpan/2))
  up    = Vector3Utils.add(cursorOrigin, Vector3Utils.scale(up,cursorTargetCastSpan/2))
  down  = Vector3Utils.add(cursorOrigin, Vector3Utils.scale(down,cursorTargetCastSpan/2))

  const cursorTargetCast = [
    ...player.dimension.getEntitiesFromRay(cursorOrigin , player.getViewDirection()),
    ...player.dimension.getEntitiesFromRay(left         , player.getViewDirection()),
    ...player.dimension.getEntitiesFromRay(right        , player.getViewDirection()),
    ...player.dimension.getEntitiesFromRay(up           , player.getViewDirection()),
    ...player.dimension.getEntitiesFromRay(down         , player.getViewDirection()),
  ]
  .filter(entityCast => entityCast.entity.getComponent(mc.EntityComponentTypes.TypeFamily)?.getTypeFamilies().some(family => ((family == EntityFamilyTypes.mob) || (family == EntityFamilyTypes.inanimate)) ))
  .sort((entityCastA, entityCastB) => entityCastA.distance - entityCastB.distance)
  [0]

  if (cursorTargetCast) {
    cursorTargetDistance = cursorTargetCast.distance
    cursorTarget = cursorTargetCast.entity
    cursorBounds = Vector3Utils.scale(cursorTarget.getAABB().extent,2.5)    
    cursorRotation = cursorTarget.getRotation();
    cursorLocation = cursorTarget.location
    player.setDynamicProperty(DynamicProperties.cursorTarget,cursorTarget.id)    
  }
  else {
    cursorTargetBlock = player.dimension.getBlockFromRay(cursorOrigin,player.getViewDirection())?.block         
    if (cursorTargetBlock) cursorLocation = cursorTargetBlock.bottomCenter()
    
    if (cursorTargetBlock && cursorLocation ) {
      // cursorTarget = player.dimension.getEntities({
      //   location: cursorLocation, maxDistance: Vector3Utils.distance(cursorOrigin, cursorLocation)
      // })
      // .filter(mob => 
      //   mob.getComponent(mc.EntityComponentTypes.TypeFamily)?.getTypeFamilies().some(family => ((family == EntityFamilyTypes.mob) || (family == EntityFamilyTypes.inanimate)) )
      //   && cursorLocation
      //   && isPointBetweenReferencePointAndPlane(mob.location,cursorOrigin,player.getViewDirection(),cursorLocation)
      // )
      // .sort((mobA, mobB) => Vector3Utils.distance(cursorOrigin,mobA.location) - Vector3Utils.distance(cursorOrigin,mobB.location))
      // [0];
      // printActionBar(`${Vector3Utils.toString(cursorTarget?.location ?? VECTOR3_ZERO)}`)
      // if (cursorTarget) {
      //   cursorTargetDistance = Vector3Utils.distance(cursorOrigin,cursorTarget.location)
      //   cursorBounds = Vector3Utils.scale(cursorTarget.getAABB().extent,2.5)  
      //   cursorRotation = cursorTarget.getRotation();
      //   cursorLocation = cursorTarget.location  
      //   player.setDynamicProperty(DynamicProperties.cursorTarget,cursorTarget.id)        
      // }
      // else 
        player.setDynamicProperty(DynamicProperties.cursorTarget)
    } 

    else {
      const lastTargetID = player?.getDynamicProperty(DynamicProperties.cursorTarget) as string;
      const lastTarget = lastTargetID ? mc.world.getEntity(lastTargetID) : undefined    
      if (lastTarget){
        cursorTarget = lastTarget 
        cursorBounds = Vector3Utils.scale(lastTarget.getAABB().extent,2.5)
        cursorRotation = lastTarget.getRotation()
        cursorLocation = lastTarget.location
      }
    }
  }

  if (cursorLocation) {
   
  }



















  const cursorLocationOffset = cursorLocation ? Vector3Utils.add(cursorLocation,{y: PlayerCursorOffset}) : undefined    
  if (
    cursorLocationOffset 
    && player.dimension.isChunkLoaded(cursorLocationOffset) 
    && (!cursorEntity || (cursorEntity && (Vector3Utils.distance(cursorEntity.location,cursorLocationOffset) > 0.5) )) 
  ) {    
    cursorEntity?.remove()
    cursorEntity = player.dimension.spawnEntity(EntityTypes.cursor,cursorLocationOffset)  
    if (cursorRotation) cursorEntity.setRotation(cursorRotation);
    const cursorTargetRideComponent = cursorTarget?.getComponent(mc.EntityComponentTypes.Rideable)
    if (cursorTargetRideComponent?.getFamilyTypes().includes(EntityFamilyTypes.cursor)){
      cursorTargetRideComponent.addRider(cursorEntity)
    }
    cursorEntity.setProperty(EntityProperties.size_x,cursorBounds.x)
    cursorEntity.setProperty(EntityProperties.size_y,cursorBounds.y)
    cursorEntity.setProperty(EntityProperties.size_z,cursorBounds.z)    
    player.setDynamicProperty(DynamicProperties.cursorEntity,cursorEntity.id);
  }
  
  let pointerLocation = cursorTarget ? cursorTarget.getAABB().center : cursorLocation
  // if (pointerLocation) pointerLocation = 
  //   Vector3Utils.add( cursorOrigin, new Vector3Builder(pointerLocation)
  //     .subtract(cursorOrigin)
  //     .normalize()
  //     .scale(12)
  //   )

  // printActionBar(`${Vector3Utils.toString(cursorEntityLocation ?? VECTOR3_ZERO)}`)

  const pointerLocationOffset = pointerLocation ? Vector3Utils.add(pointerLocation,{y: PlayerCursorOffset}) : undefined
  if (
    pointerLocationOffset 
    && player.dimension.isChunkLoaded(pointerLocationOffset) 
    && (!pointerEntity || (pointerEntity && !Vector3Utils.equals(pointerEntity?.location,pointerLocationOffset))) 
  ) {    
    if (pointerEntity) pointerEntity.teleport(pointerLocationOffset)
    else pointerEntity = player.dimension.spawnEntity(EntityTypes.pointer,pointerLocationOffset)  
    player.setDynamicProperty(DynamicProperties.pointerEntity,pointerEntity.id);
  }

}

export function hideCursor(player: mc.Player) {
  
  const cursorEntityID = player.getDynamicProperty(DynamicProperties.cursorEntity) as string
  let cursorEntity = cursorEntityID ? mc.world.getEntity(cursorEntityID) : undefined
  cursorEntity?.remove();
  player.setDynamicProperty(DynamicProperties.cursorEntity);
  
  const pointerEntityID = player.getDynamicProperty(DynamicProperties.pointerEntity) as string
  let pointerEntity = pointerEntityID ? mc.world.getEntity(pointerEntityID) : undefined
  pointerEntity?.remove();
  player.setDynamicProperty(DynamicProperties.pointerEntity);
}


export function startMoveCamera(player: mc.Player) {
  const moveCamera = player.dimension.spawnEntity(EntityTypes.moveCamera,player.location)
  const moveCameraRide = player.dimension.spawnEntity(EntityTypes.moveCameraRide,player.location)
  player.getComponent(mc.EntityComponentTypes.Rideable)?.addRider(moveCameraRide)
  moveCameraRide.getComponent(mc.EntityComponentTypes.Rideable)?.addRider(moveCamera)
  player.camera.setCamera(CameraPresets.move);
  player.camera.attachToEntity({entity: moveCamera,locator: mc.EntityAttachPoint.Eyes});
  player.teleport({...player.location, y:player.location.y + 1064});
  player.inputPermissions.setPermissionCategory(mc.InputPermissionCategory.LateralMovement,true)
  player.inputPermissions.setPermissionCategory(mc.InputPermissionCategory.Mount,true)
  player.inputPermissions.setPermissionCategory(mc.InputPermissionCategory.Sneak,true)  
  player.setProperty(EntityProperties.isInMoveCamera,true)
  player.setDynamicProperty(DynamicProperties.isInMoveCamera,true)
}

export function stopMoveCamera(player: mc.Player) {
  player.teleport({...player.location, y:player.location.y - 1064},{keepVelocity: false});
  const platform = player.dimension.spawnEntity(EntityTypes.platform,player.location)
  player.inputPermissions.setPermissionCategory(mc.InputPermissionCategory.LateralMovement,false)
  player.inputPermissions.setPermissionCategory(mc.InputPermissionCategory.Mount,false)
  player.inputPermissions.setPermissionCategory(mc.InputPermissionCategory.Sneak,false)
  player.getComponent(mc.EntityComponentTypes.Rideable)?.getRiders().forEach(rider => (rider.getComponent(mc.EntityComponentTypes.TypeFamily)?.hasTypeFamily(EntityFamilyTypes.moveCamera) ? rider.remove() : null))
  player.camera.clear();
  player.setProperty(EntityProperties.isInMoveCamera,false)
  player.setDynamicProperty(DynamicProperties.isInMoveCamera)
}
