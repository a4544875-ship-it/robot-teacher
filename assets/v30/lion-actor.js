/* A small textured limb rig. Frames are baked once, never rebuilt each render. */
(function(root){
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function triangle(ctx,img,s,d){
    const [a,b,c]=s,[p,q,r]=d;
    const det=a.x*(b.y-c.y)+b.x*(c.y-a.y)+c.x*(a.y-b.y);
    const ax=(p.x*(b.y-c.y)+q.x*(c.y-a.y)+r.x*(a.y-b.y))/det;
    const bx=(p.x*(c.x-b.x)+q.x*(a.x-c.x)+r.x*(b.x-a.x))/det;
    const cx=(p.x*(b.x*c.y-c.x*b.y)+q.x*(c.x*a.y-a.x*c.y)+r.x*(a.x*b.y-b.x*a.y))/det;
    const ay=(p.y*(b.y-c.y)+q.y*(c.y-a.y)+r.y*(a.y-b.y))/det;
    const by=(p.y*(c.x-b.x)+q.y*(a.x-c.x)+r.y*(b.x-a.x))/det;
    const cy=(p.y*(b.x*c.y-c.x*b.y)+q.y*(c.x*a.y-a.x*c.y)+r.y*(a.x*b.y-b.x*a.y))/det;
    const mx=(p.x+q.x+r.x)/3,my=(p.y+q.y+r.y)/3;
    ctx.save();ctx.beginPath();
    [p,q,r].forEach((v,i)=>{const dx=v.x-mx,dy=v.y-my,n=Math.hypot(dx,dy)||1;ctx[i?'lineTo':'moveTo'](v.x+dx/n*.3,v.y+dy/n*.3)});
    ctx.closePath();ctx.clip();ctx.transform(ax,ay,bx,by,cx,cy);ctx.drawImage(img,0,0);ctx.restore();
  }
  function frame(img,view,mode,phase){
    const out=document.createElement('canvas');out.width=180;out.height=210;
    const ctx=out.getContext('2d'),nx=10,ny=16,sw=img.width,sh=img.height;
    function vertex(u,v){
      let x=u,y=v;const side=u<.5?-1:1,leg=clamp((v-.79)/.21,0,1);
      const swing=Math.sin(phase),opposite=Math.sin(phase+Math.PI);
      if(mode==='walk'){
        const step=(side<0?swing:opposite);
        x+=leg*step*(view==='side'?.075:.035);
        y-=leg*Math.max(0,step)*.065;
        const arm=clamp((v-.54)/.13,0,1)*clamp((.84-v)/.08,0,1);
        const edge=view==='side'?(u>.29&&u<.5):Math.abs(u-.5)>.22;
        if(edge){x+=arm*side*swing*.025;y+=arm*side*swing*.035;}
        y-=Math.sin(phase*2)**2*.012*(1-leg);
        x+=Math.sin(phase)*.009*(1-v);
      }else{
        const a=phase,upper=1-clamp(v/.86,0,1);
        if(mode==='pickup'){y+=a*.085*upper;x+=view==='side'?a*.045*upper:0;}
        if(mode==='reach'){
          y+=a*.018*upper;
          const arm=clamp((v-.58)/.10,0,1)*clamp((.84-v)/.06,0,1);
          if(Math.abs(u-.5)>.22){x-=side*arm*a*.035;y-=arm*a*.09;}
        }
      }
      return {x:12+x*156,y:6+y*194};
    }
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const uv=[[i/nx,j/ny],[(i+1)/nx,j/ny],[(i+1)/nx,(j+1)/ny],[i/nx,(j+1)/ny]];
      const src=uv.map(([u,v])=>({x:u*sw,y:v*sh})),dst=uv.map(([u,v])=>vertex(u,v));
      for(const ids of [[0,1,2],[0,2,3]])triangle(ctx,img,ids.map(k=>src[k]),ids.map(k=>dst[k]));
    }
    return out;
  }
  function create(images){
    const cache={};
    for(const view of ['front','back','side']){
      cache[view]={walk:[],pickup:[],reach:[]};
      for(let i=0;i<8;i++){
        cache[view].walk.push(frame(images[view],view,'walk',i/8*Math.PI*2));
        cache[view].pickup.push(frame(images[view],view,'pickup',i/7));
        cache[view].reach.push(frame(images[view],view,'reach',i/7));
      }
    }
    return {
      draw(ctx,opts){
        const {x,y,facing,walking,cycle,time,hop=0,action=null,reduced=false}=opts;
        const view=facing==='left'||facing==='right'?'side':facing==='up'?'back':'front';
        let im=cache[view].walk[0],squash=1;
        if(walking)im=cache[view].walk[Math.floor(cycle*8)%8];
        else if(action){
          const strength=Math.sin(Math.PI*clamp(action.progress,0,1));
          im=cache[view][action.kind==='pick'?'pickup':'reach'][Math.min(7,Math.floor(strength*8))];
          if(action.kind==='roar')squash=1-Math.sin(action.progress*Math.PI*4)*.035;
        }
        const breath=walking||action||reduced?0:Math.sin(time*2)*.009;
        ctx.save();ctx.translate(x,y-hop);if(facing==='left')ctx.scale(-1,1);
        ctx.scale(1-breath,squash+breath);ctx.drawImage(im,-63,-142,126,147);ctx.restore();
      },
      // Used by the local visual motion check, not a gameplay state shortcut.
      cache
    };
  }
  root.LionActor={create};
})(window);
