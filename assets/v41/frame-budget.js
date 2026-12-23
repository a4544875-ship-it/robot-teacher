/* Presentation-only frame budget. No saves, network calls or gameplay clocks. */
(function(root){
 'use strict';
 function Budget(maxRatio){this.ratio=maxRatio;this.reset();this.warm=0;}
 Budget.prototype.reset=function(){this.last=0;this.ms=0;this.frames=0;this.slow=0;};
 Budget.prototype.sample=function(now,active){
  if(!active){this.reset();return null;}
  if(!this.last){this.last=now;return null;}
  var dt=now-this.last;this.last=now;
  if(dt<=0||dt>250){this.ms=0;this.frames=0;return null;}
  if(this.warm<2000){this.warm+=dt;return null;}
  this.ms+=dt;this.frames++;
  if(this.ms<4000)return null;
  var average=this.ms/this.frames;this.ms=0;this.frames=0;
  this.slow=average>35?this.slow+1:0;
  if(this.slow<2||this.ratio<=1)return null;
  this.slow=0;this.ratio=Math.max(1,Math.round((this.ratio-.25)*100)/100);return this.ratio;
 };
 if(typeof module==='object'&&module.exports)module.exports=Budget;else root.AdventureFrameBudget=Budget;
})(typeof window==='object'?window:globalThis);
