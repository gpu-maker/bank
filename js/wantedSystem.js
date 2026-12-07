export class WantedSystem {
  constructor(){this.level=0;this.heat=0;this.lastSeen=0;this.searchTime=0;}

  raise(amount=1){
    this.level=Math.min(5,Math.max(this.level,amount));
    this.heat=Math.max(this.heat,22+this.level*8);
  }

  seen(level=1){
    this.lastSeen=performance.now()/1000;
    this.heat=Math.max(this.heat,16+this.level*7);
    this.level=Math.max(this.level,level);
  }

  update(dt,playerVisible){
    if(playerVisible){this.lastSeen=performance.now()/1000;this.heat=Math.max(this.heat,12);}
    else this.heat=Math.max(0,this.heat-dt);
    if(this.heat<=0)this.level=0;
  }

  reset(){this.level=0;this.heat=0;this.lastSeen=0;}
}
