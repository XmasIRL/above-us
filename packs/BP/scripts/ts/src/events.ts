import * as mc from "@minecraft/server";
import * as mcui from "@minecraft/server-ui";
import * as move from "move";
import * as commands from "commands";
import * as player from "player";
import { printActionBar, run, runTimeout } from "utils";
import { DynamicProperties } from "constants";

function eventBus<T>(event?:T,...callbacks:((event:T,...args: any[]) => T|void)[]){
  if (!event) return ()=>{};
  for (const callback of callbacks) { event = callback(event) ?? event }
  return event;
}

export function subscribeToEvents() {
  mc.system .beforeEvents .startup                  .subscribe(eventBus(commands.onSystemStartupBefore));
  mc.world  .afterEvents  .worldLoad                .subscribe(eventBus());    
  mc.world  .afterEvents  .playerJoin               .subscribe(eventBus())
  mc.world  .afterEvents  .playerSpawn              .subscribe(eventBus(player.onPlayerSpawnAfter))
  mc.world  .afterEvents  .playerButtonInput        .subscribe(eventBus())
  mc.world  .afterEvents  .itemStartUse             .subscribe(eventBus())
  mc.world  .afterEvents  .itemStopUse              .subscribe(eventBus())  
  mc.world  .beforeEvents .itemUse                  .subscribe(eventBus(move.onItemUseBefore)) 
  // mc.world  .beforeEvents .playerInteractWithEntity .subscribe(eventBus(move.onPlayerInteractWithEntityAfter))
  mc.world  .beforeEvents .playerInteractWithBlock  .subscribe(eventBus(move.onPlayerInteractWithBlockAfter))
  mc.world  .beforeEvents .playerBreakBlock         .subscribe(eventBus(move.onPlayerBreakBlockBefore))
  mc.world  .afterEvents  .entitySpawn              .subscribe(eventBus(move.onEntitySpawnAfter))
  mc.world  .afterEvents  .entityLoad               .subscribe(eventBus(move.onEntityLoadAfter))
  mc.world  .beforeEvents .entityRemove             .subscribe(eventBus())
  mc.world  .beforeEvents .entityItemPickup         .subscribe(eventBus(move.onEntityItemPickupBefore))
  mc.world  .afterEvents  .entityItemDrop           .subscribe(eventBus(move.onEntityItemDropAfter))
  mc.world  .beforeEvents .entityHurt               .subscribe(eventBus(move.onEntityHurtBefore))
  mc.world  .afterEvents  .entityContainerOpened    .subscribe(eventBus())
  mc.world  .afterEvents  .entityContainerClosed    .subscribe(eventBus())



















  mc.world  .afterEvents  .playerInventoryItemChange.subscribe(eventBus((event) => {
    
    if (event.player.getDynamicProperty(DynamicProperties.skipInventoryChange)) {
      event.player.setDynamicProperty(DynamicProperties.skipInventoryChange)
      return;
    }
    
    // event.player.setDynamicProperty(DynamicProperties.skipInventoryChange,true)
    
    const cursorItem = event.player.getComponent(mc.EntityComponentTypes.CursorInventory)?.item
    const beforeItem = event.beforeItemStack
    const afterItem  = event.itemStack
 
    const changeInSlotAmount = (afterItem?.amount ?? 0) - (beforeItem?.amount ?? 0)

    const isCursorGrab = 
      beforeItem && cursorItem 
      && beforeItem.isStackableWith(cursorItem)
      && (beforeItem.amount === cursorItem.amount || changeInSlotAmount === cursorItem.amount)
    
    const isSameItem   = beforeItem && afterItem && beforeItem.isStackableWith(afterItem) 
    const isRemoving   = beforeItem && !afterItem
    const isAdding     = !beforeItem && afterItem
    const isDecreasing = isSameItem && (beforeItem.amount < afterItem.amount)
    const isIncreasing = isSameItem && (beforeItem.amount > afterItem.amount)
    
  }))
}