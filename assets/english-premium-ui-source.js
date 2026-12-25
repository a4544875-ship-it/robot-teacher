/* Outer application integration for English Premium v3.0. */
(function(){
  var descriptions={obby:'四個立體世界、漂浮島、柔光角色與魔法傳送門，穿越單字冒險。',diner:'一次一位客人用英文點餐，聽清楚就把對的食物送上去！25 種食物、多種點餐句型，還有尖峰時刻小費和招牌升級。',tower:'雲端登塔、三段拼字挑戰，每四層一個檢查點。',shoot:'魔法聽力嘉年華：聽音找圖、四圖辨識，再挑戰聽音選字。'};
  Object.keys(descriptions).forEach(function(id){var g=GAMES.filter(function(x){return x.id===id})[0];if(g){g.d=descriptions[id];g.tag=id==='diner'?'經典版':'精緻版'}});
  var art={obby:'island',diner:'diner',tower:'tower',shoot:'shoot'},previous=renderGameHome;
  renderGameHome=function(){previous();var banner=document.querySelector('.v2welcome');if(banner){var small=banner.querySelector('small');if(small)small.textContent='ENGLISH PREMIUM · 3.0';var bh=banner.querySelector('h2');if(bh&&isKid())bh.textContent=nm()+'，今天想發現什麼？'}var upd=document.querySelector('.gupd');if(upd)upd.textContent='新版 3.0 · 英文四款精緻改版 + v2 八款新冒險';
    document.querySelectorAll('.gcard[data-game-id]').forEach(function(card){var id=card.dataset.gameId;if(!art[id])return;card.classList.add('v3-card');var icon=card.querySelector('.ico');if(icon)icon.innerHTML='<img src="'+(id==='shoot'?'assets/v25/carnival-wide.webp':'assets/adventure-'+art[id]+'.webp')+'" alt="" loading="lazy">'});
  };
  window.MiracleEnglishPremium={version:'3.0.0',games:Object.keys(descriptions)};
})();
