import * as mc from '@minecraft/server'
import { clear } from 'utils'

export class EntityData {
  
  constructor(
    public id: string,
    public entity?: mc.Entity,
    public removeAfterSession: boolean = false
  ){}

  static fromJSON (data: any) { return new EntityData( 
    data.id ?? data.entity?.id,
    data.entity?.id ? mc.world.getEntity(data.entity.id) 
                    : data.id 
                      ? mc.world.getEntity( data.id) 
                      : undefined,
    data.removeAfterSession
  )}

  toJSON() { return { ...this, 
    entity: {id: this.entity?.id ?? this.id} 
  }}

  // clear() { clear(this.entity ?? this.id); }

  // remove() {
  //   this.clear(); 
  //   (this.entity ?? mc.world.getEntity(this.id))?.remove();
  // }
}
