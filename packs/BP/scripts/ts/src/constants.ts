
export const MaxEffectTicks = 20000000 - 1
export const MaxEffectAmplifier = 255

export const PlayerEyeHeight = 1.62
export const PlayerCursorOffset = 60 

export const PlayerFOV = 75
// export const CursorTargetEntitySnapDistance = 2


export const Defaults = {
  sessionID: "default"
}

export const DynamicProperties = {
  sessions: "x:sessions",
  sessionID: "x:session_id",
  selectedMob: "x:selected_mob",
  move: "x:move",
  playerEffectsBeforeSession: "x:player_effects_before_session",
  isInMoveCamera: "x:is_in_move_camera",
  cursorEntity: "x:cursor_entity",
  pointerEntity: "x:pointer_entity",
  nightSkyEntity: "x:night_sky_entity",
  cursorTarget: "x:cursor_target",
  lastGameMode: "x:last_game_mode",
  skipInventoryChange: "x:skip_inventory_change"
} as const;

export const EntityProperties = {
  size_x: "x:size_x",
  size_y: "x:size_y",
  size_z: "x:size_z",
  isInMoveCamera: "x:is_in_move_camera",
  isVisible: "x:is_visible"
} as const;

export const EntityEvents = {
  startMove: "x:start_move",
  stopMove: "x:stop_move",
  inGame: "x:in_game",
  notInGame: "x:not_in_game",
} as const;

export const EntityTypes = {
  move: "x:move",
  moveCamera: "x:move_camera",
  moveCameraRide: "x:move_camera_ride",
  cursor: "x:cursor",
  pointer: "x:pointer",
  platform: "x:platform",
  nightSky: "x:night_sky"
} as const;

export const EntityFamilyTypes = {
  x: "x",
  moveCamera: "x:move_camera",
  mob: "mob",
  inanimate: "inanimate",
  cursor: "x:cursor",
  nightSky: "x:night_sky"

} as const;

export const CameraPresets = {
  move: "x:move"  
} as const;

export const FogSettings = {
  theAbove: "x:the_above"
} as const;

export const ParticleTypes = {
  nightSky: "x:night_sky"
} as const;

export const MinecraftParticleTypes = {

  // no variables needed
  basic_flame_particle                  : "minecraft:basic_flame_particle",
  basic_portal_particle                 : "minecraft:basic_portal_particle",
  basic_smoke_particle                  : "minecraft:basic_smoke_particle",
  bleach                                : "minecraft:bleach",
  blue_flame_particle                   : "minecraft:blue_flame_particle",
  camera_shoot_explosion                : "minecraft:camera_shoot_explosion",
  campfire_smoke_particle               : "minecraft:campfire_smoke_particle",
  campfire_tall_smoke_particle          : "minecraft:campfire_tall_smoke_particle",
  candle_flame_particle                 : "minecraft:candle_flame_particle",
  critical_hit_emitter                  : "minecraft:critical_hit_emitter",
  crop_growth_emitter                   : "minecraft:crop_growth_emitter",
  dragon_breath_trail                   : "minecraft:dragon_breath_trail",
  dragon_death_explosion_emitter        : "minecraft:dragon_death_explosion_emitter",
  dragon_destroy_block                  : "minecraft:dragon_destroy_block",
  dragon_dying_explosion                : "minecraft:dragon_dying_explosion",
  endrod                                : "minecraft:endrod",
  end_chest                             : "minecraft:end_chest",
  evocation_fang_particle               : "minecraft:evocation_fang_particle",
  evoker_spell                          : "minecraft:evoker_spell",
  cauldron_explosion_emitter            : "minecraft:cauldron_explosion_emitter",
  egg_destroy_emitter                   : "minecraft:egg_destroy_emitter",
  falling_border_dust_particle          : "minecraft:falling_border_dust_particle",
  falling_dust_dragon_egg_particle      : "minecraft:falling_dust_dragon_egg_particle",
  falling_dust_gravel_particle          : "minecraft:falling_dust_gravel_particle",
  falling_dust_red_sand_particle        : "minecraft:falling_dust_red_sand_particle",
  falling_dust_sand_particle            : "minecraft:falling_dust_sand_particle",
  falling_dust_scaffolding_particle     : "minecraft:falling_dust_scaffolding_particle",
  falling_dust_top_snow_particle        : "minecraft:falling_dust_top_snow_particle",
  heart_particle                        : "minecraft:heart_particle",
  honey_drip_particle                   : "minecraft:honey_drip_particle",
  huge_explosion_lab_misc_emitter       : "minecraft:huge_explosion_lab_misc_emitter",
  huge_explosion_emitter                : "minecraft:huge_explosion_emitter",
  ice_evaporation_emitter               : "minecraft:ice_evaporation_emitter",
  knockback_roar_particle               : "minecraft:knockback_roar_particle",
  lab_table_misc_mystical_particle      : "minecraft:lab_table_misc_mystical_particle",
  large_explosion                       : "minecraft:large_explosion",
  lava_drip_particle                    : "minecraft:lava_drip_particle",
  lava_particle                         : "minecraft:lava_particle",
  llama_spit_smoke                      : "minecraft:llama_spit_smoke",
  magnesium_salts_emitter               : "minecraft:magnesium_salts_emitter",
  mob_portal                            : "minecraft:mob_portal",
  mycelium_dust_particle                : "minecraft:mycelium_dust_particle",
  obsidian_glow_dust_particle           : "minecraft:obsidian_glow_dust_particle",
  obsidian_tear_particle                : "minecraft:obsidian_tear_particle",
  redstone_ore_dust_particle            : "minecraft:redstone_ore_dust_particle",
  redstone_repeater_dust_particle       : "minecraft:redstone_repeater_dust_particle",
  redstone_torch_dust_particle          : "minecraft:redstone_torch_dust_particle",
  redstone_wire_dust_particle           : "minecraft:redstone_wire_dust_particle",
  rising_border_dust_particle           : "minecraft:rising_border_dust_particle",
  sculk_sensor_redstone_particle        : "minecraft:sculk_sensor_redstone_particle",
  snowflake_particle                    : "minecraft:snowflake_particle",
  spore_blossom_ambient_particle        : "minecraft:spore_blossom_ambient_particle",
  spore_blossom_shower_particle         : "minecraft:spore_blossom_shower_particle",
  stalactite_lava_drip_particle         : "minecraft:stalactite_lava_drip_particle",
  stalactite_water_drip_particle        : "minecraft:stalactite_water_drip_particle",
  totem_particle                        : "minecraft:totem_particle",
  villager_angry                        : "minecraft:villager_angry",
  villager_happy                        : "minecraft:villager_happy",
  water_drip_particle                   : "minecraft:water_drip_particle",
  water_evaporation_bucket_emitter      : "minecraft:water_evaporation_bucket_emitter",
  water_splash_particle_manual          : "minecraft:water_splash_particle_manual",

  // needs variables
  arrow_spell_emitter                   : "minecraft:arrow_spell_emitter",
  balloon_gas_particle                  : "minecraft:balloon_gas_particle",
  basic_crit_particle                   : "minecraft:basic_crit_particle",
  conduit_absorb_particle               : "minecraft:conduit_absorb_particle",
  conduit_attack_emitter                : "minecraft:conduit_attack_emitter",
  dragon_breath_fire                    : "minecraft:dragon_breath_fire",
  dragon_breath_lingering               : "minecraft:dragon_breath_lingering",
  electric_spark_particle               : "minecraft:electric_spark_particle",
  enchanting_table_particle             : "minecraft:enchanting_table_particle",
  elephant_tooth_paste_vapor_particle   : "minecraft:elephant_tooth_paste_vapor_particle",
  death_explosion_emitter               : "minecraft:death_explosion_emitter",
  eyeofender_death_explode_particle     : "minecraft:eyeofender_death_explode_particle",
  explosion_particle                    : "minecraft:explosion_particle",
  falling_dust_concrete_powder_particle : "minecraft:falling_dust_concrete_powder_particle",
  lab_table_heatblock_dust_particle     : "minecraft:lab_table_heatblock_dust_particle",
  misc_fire_vapor_particle              : "minecraft:misc_fire_vapor_particle",
  mobspell_emitter                      : "minecraft:mobspell_emitter",
  mob_block_spawn_emitter               : "minecraft:mob_block_spawn_emitter",
  note_particle                         : "minecraft:note_particle",
  portal_directional                    : "minecraft:portal_directional",
  portal_reverse_particle               : "minecraft:portal_reverse_particle",
  rain_splash_particle                  : "minecraft:rain_splash_particle",
  shulker_bullet                        : "minecraft:shulker_bullet",
  silverfish_grief_emitter              : "minecraft:silverfish_grief_emitter",
  soul_particle                         : "minecraft:soul_particle",
  sparkler_emitter                      : "minecraft:sparkler_emitter",
  splash_spell_emitter                  : "minecraft:splash_spell_emitter",
  water_evaporation_actor_emitter       : "minecraft:water_evaporation_actor_emitter",
  water_splash_particle                 : "minecraft:water_splash_particle",
  water_wake_particle                   : "minecraft:water_wake_particle",
  wax_particle                          : "minecraft:wax_particle",
  wither_boss_invulnerable              : "minecraft:wither_boss_invulnerable",

  // only shows underwater
  basic_bubble_particle                 : "minecraft:basic_bubble_particle",
  basic_bubble_particle_manual          : "minecraft:basic_bubble_particle_manual",
  bubble_column_bubble                  : "minecraft:bubble_column_bubble",
  bubble_column_down_particle           : "minecraft:bubble_column_down_particle",
  bubble_column_up_particle             : "minecraft:bubble_column_up_particle",
  cauldron_bubble_particle              : "minecraft:cauldron_bubble_particle",
  cauldron_splash_particle              : "minecraft:cauldron_splash_particle",
  dolphin_move_particle                 : "minecraft:dolphin_move_particle",
  eye_of_ender_bubble_particle          : "minecraft:eye_of_ender_bubble_particle",
  fish_hook_particle                    : "minecraft:fish_hook_particle",
  fish_pos_particle                     : "minecraft:fish_pos_particle",
  glow_particle                         : "minecraft:glow_particle",
  guardian_attack_particle              : "minecraft:guardian_attack_particle",
  guardian_water_move_particle          : "minecraft:guardian_water_move_particle",
  sponge_absorb_water_particle          : "minecraft:sponge_absorb_water_particle",
  squid_flee_particle                   : "minecraft:squid_flee_particle",
  squid_ink_bubble                      : "minecraft:squid_ink_bubble",
  squid_move_particle                   : "minecraft:squid_move_particle",
  underwater_torch_particle             : "minecraft:underwater_torch_particle",

  // permanent
  mobflame_emitter                      : "minecraft:mobflame_emitter",
  nectar_drip_particle                  : "minecraft:nectar_drip_particle",
  phantom_trail_particle                : "minecraft:phantom_trail_particle",
  stunned_emitter                       : "minecraft:stunned_emitter",

  // broken
  block_destruct                        : "minecraft:block_destruct",
  block_slide                           : "minecraft:block_slide",
  breaking_item_icon                    : "minecraft:breaking_item_icon",
  breaking_item_terrain                 : "minecraft:breaking_item_terrain",
  cauldron_spell_emitter                : "minecraft:cauldron_spell_emitter",
  ink_emitter                           : "minecraft:ink_emitter",
  portal_east_west                      : "minecraft:portal_east_west",
  portal_north_south                    : "minecraft:portal_north_south",
  vibration_signal                      : "minecraft:vibration_signal",
  colored_flame_particle                : "minecraft:colored_flame_particle",
  
} as const;

export const UITags = {
  z:            "§z",
  hud:          "|HUD|",
  nightSkyID:   "|NSID|",

} as const;

// export const MinecraftBiomes = {
//     BambooJungle                 : "minecraft:bamboo_jungle"                   ,
//     BambooJungleHills            : "minecraft:bamboo_jungle_hills"             ,
//     BasaltDeltas                 : "minecraft:basalt_deltas"                   ,
//     Beach                        : "minecraft:beach"                           ,
//     BirchForest                  : "minecraft:birch_forest"                    ,
//     BirchForestHills             : "minecraft:birch_forest_hills"              ,
//     BirchForestHillsMutated      : "minecraft:birch_forest_hills_mutated"      ,
//     BirchForestMutated           : "minecraft:birch_forest_mutated"            ,
//     CherryGrove                  : "minecraft:cherry_grove"                    ,
//     ColdBeach                    : "minecraft:cold_beach"                      ,
//     ColdOcean                    : "minecraft:cold_ocean"                      ,
//     ColdTaiga                    : "minecraft:cold_taiga"                      ,
//     ColdTaigaHills               : "minecraft:cold_taiga_hills"                ,
//     ColdTaigaMutated             : "minecraft:cold_taiga_mutated"              ,
//     CrimsonForest                : "minecraft:crimson_forest"                  ,
//     DappledForest                : "minecraft:dappled_forest"                  ,
//     DeepColdOcean                : "minecraft:deep_cold_ocean"                 ,
//     DeepDark                     : "minecraft:deep_dark"                       ,
//     DeepFrozenOcean              : "minecraft:deep_frozen_ocean"               ,
//     DeepLukewarmOcean            : "minecraft:deep_lukewarm_ocean"             ,
//     DeepOcean                    : "minecraft:deep_ocean"                      ,
//     DeepWarmOcean                : "minecraft:deep_warm_ocean"                 ,
//     Desert                       : "minecraft:desert"                          ,
//     DesertHills                  : "minecraft:desert_hills"                    ,
//     DesertMutated                : "minecraft:desert_mutated"                  ,
//     DripstoneCaves               : "minecraft:dripstone_caves"                 ,
//     ExtremeHills                 : "minecraft:extreme_hills"                   ,
//     ExtremeHillsEdge             : "minecraft:extreme_hills_edge"              ,
//     ExtremeHillsMutated          : "minecraft:extreme_hills_mutated"           ,
//     ExtremeHillsPlusTrees        : "minecraft:extreme_hills_plus_trees"        ,
//     ExtremeHillsPlusTreesMutated : "minecraft:extreme_hills_plus_trees_mutated",
//     FlowerForest                 : "minecraft:flower_forest"                   ,
//     Forest                       : "minecraft:forest"                          ,
//     ForestHills                  : "minecraft:forest_hills"                    ,
//     FrozenOcean                  : "minecraft:frozen_ocean"                    ,
//     FrozenPeaks                  : "minecraft:frozen_peaks"                    ,
//     FrozenRiver                  : "minecraft:frozen_river"                    ,
//     Grove                        : "minecraft:grove"                           ,
//     Hell                         : "minecraft:hell"                            ,
//     IceCaves                     : "minecraft:ice_caves"                       ,
//     IceMountains                 : "minecraft:ice_mountains"                   ,
//     IcePlains                    : "minecraft:ice_plains"                      ,
//     IcePlainsSpikes              : "minecraft:ice_plains_spikes"               ,
//     JaggedPeaks                  : "minecraft:jagged_peaks"                    ,
//     Jungle                       : "minecraft:jungle"                          ,
//     JungleEdge                   : "minecraft:jungle_edge"                     ,
//     JungleEdgeMutated            : "minecraft:jungle_edge_mutated"             ,
//     JungleHills                  : "minecraft:jungle_hills"                    ,
//     JungleMutated                : "minecraft:jungle_mutated"                  ,
//     LegacyFrozenOcean            : "minecraft:legacy_frozen_ocean"             ,
//     LukewarmOcean                : "minecraft:lukewarm_ocean"                  ,
//     LushCaves                    : "minecraft:lush_caves"                      ,
//     MangroveSwamp                : "minecraft:mangrove_swamp"                  ,
//     Meadow                       : "minecraft:meadow"                          ,
//     MegaTaiga                    : "minecraft:mega_taiga"                      ,
//     MegaTaigaHills               : "minecraft:mega_taiga_hills"                ,
//     Mesa                         : "minecraft:mesa"                            ,
//     MesaBryce                    : "minecraft:mesa_bryce"                      ,
//     MesaPlateau                  : "minecraft:mesa_plateau"                    ,
//     MesaPlateauMutated           : "minecraft:mesa_plateau_mutated"            ,
//     MesaPlateauStone             : "minecraft:mesa_plateau_stone"              ,
//     MesaPlateauStoneMutated      : "minecraft:mesa_plateau_stone_mutated"      ,
//     MushroomIsland               : "minecraft:mushroom_island"                 ,
//     MushroomIslandShore          : "minecraft:mushroom_island_shore"           ,
//     Ocean                        : "minecraft:ocean"                           ,
//     PaleGarden                   : "minecraft:pale_garden"                     ,
//     Plains                       : "minecraft:plains"                          ,
//     RedwoodTaigaHillsMutated     : "minecraft:redwood_taiga_hills_mutated"     ,
//     RedwoodTaigaMutated          : "minecraft:redwood_taiga_mutated"           ,
//     River                        : "minecraft:river"                           ,
//     RoofedForest                 : "minecraft:roofed_forest"                   ,
//     RoofedForestMutated          : "minecraft:roofed_forest_mutated"           ,
//     Savanna                      : "minecraft:savanna"                         ,
//     SavannaMutated               : "minecraft:savanna_mutated"                 ,
//     SavannaPlateau               : "minecraft:savanna_plateau"                 ,
//     SavannaPlateauMutated        : "minecraft:savanna_plateau_mutated"         ,
//     SnowySlopes                  : "minecraft:snowy_slopes"                    ,
//     SoulsandValley               : "minecraft:soulsand_valley"                 ,
//     StoneBeach                   : "minecraft:stone_beach"                     ,
//     StonyPeaks                   : "minecraft:stony_peaks"                     ,
//     SulfurCaves                  : "minecraft:sulfur_caves"                    ,
//     SunflowerPlains              : "minecraft:sunflower_plains"                ,
//     Swampland                    : "minecraft:swampland"                       ,
//     SwamplandMutated             : "minecraft:swampland_mutated"               ,
//     Taiga                        : "minecraft:taiga"                           ,
//     TaigaHills                   : "minecraft:taiga_hills"                     ,
//     TaigaMutated                 : "minecraft:taiga_mutated"                   ,
//     TheEnd                       : "minecraft:the_end"                         ,
//     WarmOcean                    : "minecraft:warm_ocean"                      ,
//     WarpedForest                 : "minecraft:warped_forest"
// } as const;