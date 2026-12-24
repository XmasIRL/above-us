import { VECTOR2_ZERO, VECTOR3_BACK, Vector3Utils } from '@minecraft/math'
import * as mc from '@minecraft/server'
import * as mc_graphics from '@minecraft/server-graphics'
import { MinecraftBiomeTypes } from '@minecraft/vanilla-data'
import { DynamicProperties, EntityFamilyTypes, EntityProperties, EntityTypes, FogSettings, MinecraftParticleTypes, ParticleTypes, UITags } from 'constants'
import * as game from 'game'
import { printActionBar, resetAllBiomeGraphics, runTimeout, V } from 'utils'



export function startDarkMode(player: mc.Player){

  if (player.graphicsMode !== mc.GraphicsMode.Deferred) {    
    player.fogSettings.push("x:the_above",'nightSky')
  }
  
  game.loadBiomesAtLocation(player.location,player.dimension);
  Object.values(globalThis.biomes).forEach(biome => {
    if (!biome) return;
    mc_graphics.getPlayerLighting( biome, player ).setSunIlluminance(0)
    mc_graphics.getPlayerLighting( biome, player ).setAmbientIlluminance(0)
    mc_graphics.getPlayerLighting( biome, player ).setSkyIntensity(0.1)
    mc_graphics.getPlayerAtmospherics( biome, player ).setRayleighStrength(0)
  });
  // printActionBar(`${player.dimension.getBiome(player.location).id}`)

  const sessionID = player.getDynamicProperty(DynamicProperties.sessionID) as string;
  const session = sessionID ? game.getSession(sessionID) : Object.values(globalThis.sessions)[0]

  const playerLocation = new V(player.location);
  
  try {
    const location = playerLocation.add(V.UP.scale(30))
    printActionBar(`${playerLocation.toString()} | ${location.toString()}`)
    const nightSky = player.dimension.spawnEntity(EntityTypes.nightSky,location) 
    runTimeout(() => player.setPropertyOverrideForEntity(nightSky,EntityProperties.isVisible,true), 3)
    player.setDynamicProperty(DynamicProperties.nightSkyEntity, nightSky.id)
  } catch {}

    


  // const nightSky = 
  //   player.dimension.getEntities({type: EntityTypes.nightSky, closest: 1, location: session.playArea?.getCentre() ?? player.location})?.[0] 
  //   ?? player.dimension.spawnEntity(EntityTypes.nightSky,session.playArea?.getCentre() ?? player.location)

  // player.setPropertyOverrideForEntity(nightSky,EntityProperties.isVisible,true)
  // player.onScreenDisplay.setTitle(UITags.z + UITags.hud + UITags.nightSkyID + nightSky.id)
  // player.getComponent(mc.EntityComponentTypes.Rideable)?.addRider(nightSky)
}

export function stopDarkMode(player: mc.Player){
  player.fogSettings.remove('nightSky')
  Object.values(globalThis.biomes).forEach(biome => {
    if (!biome) return;
    resetAllBiomeGraphics(biome, player);
  });
  const nightSkyEntityID = player.getDynamicProperty(DynamicProperties.nightSkyEntity) as string;
  if (nightSkyEntityID) mc.world.getEntity(nightSkyEntityID)?.remove();
  player.setDynamicProperty(DynamicProperties.nightSkyEntity)


  // const nightSky = player.dimension.getEntities({type: EntityTypes.nightSky, closest: 1})?.[0] 
  // if (nightSky?.isValid) player.setPropertyOverrideForEntity(nightSky,EntityProperties.isVisible,false)

  // player.onScreenDisplay.setTitle(UITags.z + UITags.hud + "N/A")
  // printActionBar(`${player.dimension.getBiome(player.location).id}`)
  // player.getComponent(ms.EntityComponentTypes.Rideable)?.getRiders().forEach(rider => (rider.getComponent(ms.EntityComponentTypes.TypeFamily)?.hasTypeFamily(EntityFamilyTypes.nightSky) ? rider.remove() : null))
}

export function darkMode(player: mc.Player){
  if (mc.system.currentTick % 20 !== 0) {
    player.spawnParticle(MinecraftParticleTypes.blue_flame_particle, new V(player.getViewDirection()).scale(3).add(player.getHeadLocation()))
  }
}
