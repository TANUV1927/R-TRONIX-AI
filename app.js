let API=localStorage.getItem("rtronix_api")||"https://your-backend.onrender.com";
const $=id=>document.getElementById(id);
$("api").value=API;
$("saveApi").onclick=()=>{API=$("api").value.replace(/\/$/,"");localStorage.setItem("rtronix_api",API);load();};
$("refresh").onclick=load;
$("activityForm").addEventListener("submit",async e=>{
 e.preventDefault();$("notice").textContent="Saving…";
 try{
  const payload={activity_type:$("type").value,duration_minutes:Number($("duration").value),distance_km:Number($("dist").value||0),calories:Number($("cal").value||0),source:"website"};
  const r=await fetch(API+"/api/activities",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  if(!r.ok)throw new Error((await r.json()).detail||"Could not save");
  $("notice").textContent="Activity saved successfully.";load();
 }catch(err){$("notice").textContent="Connection error: "+err.message;}
});
async function load(){
 try{
  const [s,a]=await Promise.all([fetch(API+"/api/summary?days=7"),fetch(API+"/api/activities?days=7")]);
  if(!s.ok||!a.ok)throw new Error("API unavailable");
  const summary=await s.json(),items=await a.json(),t=summary.totals;
  $("minutes").innerHTML=`${t.minutes} <small>min</small>`;$("distance").innerHTML=`${t.distance_km} <small>km</small>`;$("calories").textContent=t.calories;$("sessions").textContent=t.sessions;
  const vals=summary.by_activity;const max=Math.max(1,...vals.map(x=>x.minutes));
  $("bars").innerHTML=vals.length?vals.map(x=>`<div class="bar" style="height:${Math.max(5,x.minutes/max*130)}px" title="${x.activity_type}: ${x.minutes} min"><small>${x.activity_type.slice(0,3)}</small></div>`).join(""):"<span class='muted'>Log activities to see your chart.</span>";
  $("mix").textContent=vals.map(x=>`${x.activity_type}: ${x.minutes} min`).join("  •  ")||"No activity data yet.";
  $("list").innerHTML=items.length?items.map(x=>`<div class="list-row"><div><b>${x.activity_type}</b><small>${new Date(x.created_at).toLocaleString()} · ${x.source}</small></div><div>${x.duration_minutes} min<br><small>${x.distance_km} km</small></div></div>`).join(""):"No activities recorded yet.";
 }catch(e){$("list").textContent="Cannot connect to API. Start the backend and check the API address.";console.warn(e);}
}
load();
