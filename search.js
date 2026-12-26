const STOP=new Set("a an and are as at be been but by can do does for from get has have how i in is it its my me our of on or she he her his they their them there this to turn turning turns was we what when where who why will with about need help child son daughter kid find episode episodes special needs take takes care who out paying".split(" "));
// Plain-language phrases mapped to words the episode descriptions actually use. Edit freely.
const PHRASES=[
 [/turn(s|ing)? (18|21|eighteen)|becom\w+ an adult|grow(s|ing)? up|after (high )?school|aging out/, ["guardianship","transition","adulthood","young adult"]],
 [/just diagnosed|new(ly)? diagnos\w+|diagnos/, ["diagnosis","diagnosed"]],
 [/when (i|we) die|i'?m gone|after (i|we)|\bwills?\b|inherit/, ["estate","trust"]],
 [/place to live|move out|housing|where .* live/, ["housing","residential","home"]],
 [/\bwork\b|\bjobs?\b/, ["job","employment","career"]],
 [/burn(ed)? ?out|overwhelm|tired|break\b|alone/, ["respite","caregiver"]],
 [/money|afford|benefit/, ["benefits","financial","medicaid","social security"]],
 [/school|iep/, ["school","special education","iep"]],
];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
function search(eps,q){
  q=q.toLowerCase().replace(/’/g,"'").trim();
  if(!q) return eps;
  const groups=[];let rest=q;
  for(const [re,words] of PHRASES) if(re.test(q)){groups.push(words);rest=rest.replace(new RegExp(re.source,"g")," ");}
  for(const w of rest.split(/[^a-z0-9']+/)) if(w.length>1&&!STOP.has(w)) groups.push([w.length>3?w.replace(/s$/,""):w]);
  if(!groups.length) return [];
  return eps.map(e=>{
    let score=0,hit=0;
    for(const g of groups){
      let best=0,sum=0;
      for(const w of g){
        const re=new RegExp("\\b"+esc(w),"gi");
        const s=(e.t.match(re)?8:0)+Math.min((e.x.match(re)||[]).length,4);
        best=Math.max(best,s);sum+=s;
      }
      if(best){score+=best+Math.min(sum-best,12);hit++;}
    }
    return {e,score:score+hit*10};
  }).filter(r=>r.score>10).sort((a,b)=>b.score-a.score||b.e.d.localeCompare(a.e.d)).map(r=>r.e);
}
if(typeof module!=="undefined") module.exports=search;
