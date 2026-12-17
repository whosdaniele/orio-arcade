/* Ponte per usare Orio Arcade+ fuori da Claude: id locale, classifica opzionale su Supabase. */
(function(){
  var cfg = window.OA_CONFIG || {};
  function uid(){ var k="oa.uid", v=localStorage.getItem(k); if(!v){ v=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2)); localStorage.setItem(k,v);} return v; }
  function sb(path, opt){
    opt = opt || {};
    var h = {"apikey":cfg.supabaseKey,"Authorization":"Bearer "+cfg.supabaseKey,"Content-Type":"application/json"};
    for (var k in (opt.headers||{})) h[k]=opt.headers[k];
    return fetch(cfg.supabaseUrl.replace(/\/$/,"")+"/rest/v1/"+path, {method:opt.method||"GET", headers:h, body:opt.body});
  }
  var db = null;
  if (cfg.supabaseUrl && cfg.supabaseKey) {
    db = {
      collection: function(){ return { onSnapshot: function(cb, err){
        var stop=false;
        function tick(){ if(stop) return;
          sb("classifica?select=id,alias,punti,fatti&order=punti.desc&limit=200").then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
            .then(function(rows){ cb({docs: rows.map(function(x){ return {id:x.id, data:function(){return x;}}; })}); })
            .catch(function(e){ err && err(e); });
        }
        tick(); var iv=setInterval(tick, 20000);
        document.addEventListener("visibilitychange", function(){ if(!document.hidden) tick(); });
        db._tick = tick;
        return function(){ stop=true; clearInterval(iv); };
      }}; },
      doc: function(path){ var id=path.split("/")[1]; return { set: function(v){
        return sb("classifica?on_conflict=id", {method:"POST", headers:{"Prefer":"resolution=merge-duplicates,return=minimal"},
          body: JSON.stringify({id:id, alias:v.alias, punti:v.punti, fatti:v.fatti, t:v.t})}).then(function(){ db._tick && db._tick(); });
      }}; }
    };
  }
  window.claude = { use: function(name){
    if (name==="db") return Promise.resolve(db);
    if (name==="user") return Promise.resolve(db ? {id: function(){ return Promise.resolve(uid()); }} : null);
    return Promise.resolve(null);
  }};
})();
