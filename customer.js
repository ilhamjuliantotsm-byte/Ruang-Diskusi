const params = new URLSearchParams(location.search);
const tableNo = params.get("meja") || "Umum";
document.getElementById("tableNo").textContent = tableNo;

let menus = [];
let cart = [];
let activeCategory = "Semua";

const money = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);

const FALLBACK_MENUS = [
{id:1,name:"Espresso",category:"Coffee",description:"Espresso klasik dengan rasa kuat",price:18000,image_url:"https://images.unsplash.com/photo-1510707577719-ae7c14805e5a"},
{id:2,name:"Cappuccino",category:"Coffee",description:"Espresso dengan susu dan foam",price:22000,image_url:"https://images.unsplash.com/photo-1572449043416-55f4685c9bb7"},
{id:3,name:"Cafe Latte",category:"Coffee",description:"Kopi lembut dengan susu creamy",price:22000,image_url:"https://images.unsplash.com/photo-1561882468-9110e03e0f78"},
{id:4,name:"Matcha Latte",category:"Non Coffee",description:"Matcha premium dengan susu",price:24000,image_url:"https://images.unsplash.com/photo-1515823064-d6e0c04616a7"},
{id:5,name:"Chocolate",category:"Non Coffee",description:"Cokelat creamy dan nikmat",price:22000,image_url:"https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed"},
{id:6,name:"Nasi Goreng",category:"Makanan",description:"Nasi goreng spesial Ruang Diskusi",price:28000,image_url:"https://images.unsplash.com/photo-1603133872878-684f208fb84b"},
{id:7,name:"Kentang Goreng",category:"Makanan",description:"Kentang goreng crispy",price:18000,image_url:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877"},
{id:8,name:"Roti Bakar",category:"Makanan",description:"Roti bakar dengan topping pilihan",price:20000,image_url:"https://images.unsplash.com/photo-1509440159596-0249088772ff"}
];

async function loadMenus(){
  try {
    const {data,error}=await supabaseClient.from("menus").select("*").eq("is_available",true).order("name");
    if(error) throw error;
    menus=data && data.length ? data : FALLBACK_MENUS;
  } catch(e) {
    menus=FALLBACK_MENUS;
    show("Menu demo ditampilkan. Hubungkan Supabase untuk pesanan online.");
  }
  const cats=["Semua",...new Set(menus.map(x=>x.category))];
  document.getElementById("categories").innerHTML=cats.map(c=>`<button class="${c===activeCategory?"active":""}" onclick="setCategory('${esc(c)}')">${esc(c)}</button>`).join("");
  renderMenu();
}
function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}
function setCategory(c){activeCategory=c;document.getElementById("categories").innerHTML=[...new Set(["Semua",...menus.map(x=>x.category)])].map(x=>`<button class="${x===c?"active":""}" onclick="setCategory('${esc(x)}')">${esc(x)}</button>`).join("");renderMenu()}
function renderMenu(){
 const list=activeCategory==="Semua"?menus:menus.filter(x=>x.category===activeCategory);
 document.getElementById("menu").innerHTML=list.map(x=>`<article class="card"><img src="${esc(x.image_url||"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085")}" alt=""><div class="info"><h3>${esc(x.name)}</h3><div class="desc">${esc(x.description||"")}</div><div class="price">${money(x.price)}</div><button class="add" onclick="add(${x.id})">+ Tambah</button></div></article>`).join("");
}
function add(id){const x=cart.find(i=>i.id===id);if(x)x.qty++;else{const m=menus.find(i=>i.id===id);cart.push({id:m.id,name:m.name,price:m.price,qty:1})}renderCart()}
function change(id,n){const x=cart.find(i=>i.id===id);if(!x)return;x.qty+=n;if(x.qty<1)cart=cart.filter(i=>i.id!==id);renderCart()}
function renderCart(){
 let total=0,count=0;
 document.getElementById("cartItems").innerHTML=cart.length?cart.map(x=>{total+=x.price*x.qty;count+=x.qty;return `<div class="item"><div><b>${esc(x.name)}</b><br><small>${money(x.price)}</small></div><div class="qty"><button onclick="change(${x.id},-1)">−</button><span>${x.qty}</span><button onclick="change(${x.id},1)">+</button></div></div>`}).join(""):"<p style='color:#999;text-align:center'>Keranjang kosong</p>";
 document.getElementById("cartCount").textContent=count;
 document.getElementById("total").textContent=money(total);
}
function showDrawer(v){document.getElementById("drawer").classList.toggle("show",v);document.getElementById("shade").classList.toggle("show",v)}
document.getElementById("openCart").onclick=()=>showDrawer(true);
document.getElementById("closeCart").onclick=()=>showDrawer(false);
document.getElementById("shade").onclick=()=>showDrawer(false);

async function sendOrder(){
 const name=document.getElementById("customerName").value.trim();
 const note=document.getElementById("note").value.trim();
 const msg=document.getElementById("message");
 if(!name)return show("Isi nama pelanggan terlebih dahulu.");
 if(!cart.length)return show("Keranjang masih kosong.");
 msg.textContent="Mengirim pesanan...";
 const total=cart.reduce((s,x)=>s+x.price*x.qty,0);

 const {data:order,error}=await supabaseClient.from("orders").insert({
   table_no:tableNo,customer_name:name,note,total_amount:total,status:"baru"
 }).select().single();

 if(error){show("Gagal: "+error.message);return}

 const rows=cart.map(x=>({order_id:order.id,menu_id:x.id,menu_name:x.name,qty:x.qty,unit_price:x.price,subtotal:x.price*x.qty}));
 const {error:itemError}=await supabaseClient.from("order_items").insert(rows);
 if(itemError){show("Detail pesanan gagal: "+itemError.message);return}

 cart=[];renderCart();show("Pesanan berhasil dikirim. Silakan tunggu pesanan Anda.",true);
}
function show(text,ok=false){const e=document.getElementById("message");e.textContent=text;e.className=ok?"success":""}
loadMenus();renderCart();
