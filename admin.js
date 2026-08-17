const loginBox=document.getElementById("login");
const app=document.getElementById("app");
const loginMsg=document.getElementById("loginMsg");

document.getElementById("loginBtn").onclick=async()=>{
 const email=document.getElementById("email").value.trim();
 const password=document.getElementById("password").value;
 loginMsg.textContent="Memproses...";
 const {error}=await supabaseClient.auth.signInWithPassword({email,password});
 loginMsg.textContent=error?error.message:"";
};

document.getElementById("logout").onclick=()=>supabaseClient.auth.signOut();

async function checkSession(){
 const {data}=await supabaseClient.auth.getSession();
 if(data.session){showApp();}else{loginBox.classList.remove("hidden");app.classList.add("hidden")}
}
function showApp(){loginBox.classList.add("hidden");app.classList.remove("hidden");loadOrders()}
async function loadOrders(){
 const {data,error}=await supabaseClient.from("orders").select("*,order_items(*)").order("created_at",{ascending:false}).limit(100);
 if(error){document.getElementById("orders").innerHTML="<p>"+error.message+"</p>";return}
 renderOrders(data||[]);
}
function money(n){return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n)}
function esc(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function renderOrders(orders){
 const today=new Date().toISOString().slice(0,10);
 document.getElementById("newCount").textContent=orders.filter(o=>o.status==="baru").length;
 document.getElementById("processCount").textContent=orders.filter(o=>["diproses","siap"].includes(o.status)).length;
 document.getElementById("doneCount").textContent=orders.filter(o=>o.status==="selesai"&&o.created_at?.slice(0,10)===today).length;
 document.getElementById("orders").innerHTML=orders.length?orders.map(o=>`
 <article class="order">
  <div class="order-head"><div><b>#${o.id}</b> · Meja <b>${esc(o.table_no)}</b><br>${esc(o.customer_name)}</div><span class="badge">${esc(o.status)}</span></div>
  <div class="items">${(o.order_items||[]).map(i=>`<div>${esc(i.menu_name)} × ${i.qty} — ${money(i.subtotal)}</div>`).join("")}</div>
  ${o.note?`<div><small>Catatan: ${esc(o.note)}</small></div>`:""}
  <div class="order-foot"><b>${money(o.total_amount)}</b><div class="actions">
   ${o.status==="baru"?`<button onclick="setStatus(${o.id},'diproses')">Proses</button>`:""}
   ${o.status==="diproses"?`<button onclick="setStatus(${o.id},'siap')">Siap</button>`:""}
   ${o.status==="siap"?`<button onclick="setStatus(${o.id},'selesai')">Selesai</button>`:""}
   ${o.status!=="selesai"?`<button onclick="setStatus(${o.id},'dibatalkan')">Batalkan</button>`:""}
  </div></div>
 </article>`).join(""):"<div class='empty'>Belum ada pesanan.</div>";
}
async function setStatus(id,status){
 const {error}=await supabaseClient.from("orders").update({status}).eq("id",id);
 if(error)alert(error.message);else loadOrders();
}

supabaseClient.auth.onAuthStateChange((_event,session)=>{
 if(session)showApp();else{loginBox.classList.remove("hidden");app.classList.add("hidden")}
});

supabaseClient.channel("orders-realtime")
 .on("postgres_changes",{event:"*",schema:"public",table:"orders"},()=>loadOrders())
 .subscribe();

checkSession();
