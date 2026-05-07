import { useState, useRef, useEffect } from "react";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

// ── FIREBASE CONFIG ───────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyBPobCJLNjmL-qrzQw8HImmVDbKopt1bVg",
  authDomain: "forfoodsake-fc884.firebaseapp.com",
  projectId: "forfoodsake-fc884",
  storageBucket: "forfoodsake-fc884.firebasestorage.app",
  messagingSenderId: "832903334500",
  appId: "1:832903334500:web:786a5a4e868dd2c31a6d71"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const MEALS = ["Breakfast","Lunch","Dinner"];

// ── ICONS ─────────────────────────────────────────────────────────────────────
const I = ({ n, s = 16 }) => {
  const icons = {
    plus: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    mic: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
    img: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
    star: <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    starO: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    sparkle: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3z"/></svg>,
    book: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
    cart: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>,
    cal: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    pdf: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
    x: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    chev: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>,
    search: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    audio: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>,
    trash: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
    check: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
    sync: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>,
    user: <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  };
  return icons[n] || null;
};

// ── SHARED STYLES ─────────────────────────────────────────────────────────────
const C = { bg:"#0f0e0c", card:"#1a1712", border:"#2a2620", gold:"#e8c97a", text:"#f0ebe3", muted:"#7a7060", dim:"#5a5040", accent:"#a89060" };
const inputSt = { width:"100%", boxSizing:"border-box", background:C.card, border:`1px solid ${C.border}`, borderRadius:10, padding:"11px 14px", color:C.text, fontSize:14, outline:"none", fontFamily:"'Georgia',serif", marginBottom:14, display:"block", resize:"vertical" };
const btnGold = { background:C.gold, color:"#0f0e0c", border:"none", borderRadius:10, padding:"10px 18px", fontSize:13, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:7, fontFamily:"'Georgia',serif" };
const btnGhost = { background:C.card, border:`1px solid ${C.border}`, borderRadius:10, padding:"9px 14px", color:C.accent, fontSize:12, cursor:"pointer", fontFamily:"'Georgia',serif", display:"flex", alignItems:"center", gap:6 };

const Lbl = ({c}) => <p style={{margin:"0 0 6px",fontSize:10,letterSpacing:"2px",textTransform:"uppercase",color:C.muted,fontFamily:"sans-serif",fontWeight:600}}>{c}</p>;
const Sec = ({title,children}) => (
  <div style={{marginBottom:18}}>
    <h4 style={{margin:"0 0 8px",fontSize:10,letterSpacing:"2px",textTransform:"uppercase",color:C.gold,fontFamily:"sans-serif"}}>{title}</h4>
    <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:14}}>{children}</div>
  </div>
);
const Stars = ({rating,onChange}) => (
  <div style={{display:"flex",gap:3}}>
    {[1,2,3,4,5].map(v=>(
      <span key={v} onClick={()=>onChange&&onChange(v)} style={{color:v<=rating?C.gold:"#3a3428",cursor:onChange?"pointer":"default"}}>
        {v<=rating?<I n="star" s={18}/>:<I n="starO" s={18}/>}
      </span>
    ))}
  </div>
);

// ── TABS ──────────────────────────────────────────────────────────────────────
const TABS = [
  {id:"recipes",label:"Recipes",icon:"book"},
  {id:"planner",label:"Planner",icon:"cal"},
  {id:"shopping",label:"Shopping",icon:"cart"},
  {id:"discover",label:"Discover",icon:"sparkle"},
];

// ── NAME PICKER (shown on first visit) ───────────────────────────────────────
function NamePicker({onDone}) {
  const [name, setName] = useState("");
  return (
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:20,padding:32,maxWidth:360,width:"100%",textAlign:"center"}}>
        <div style={{fontSize:48,marginBottom:16}}>🍽️</div>
        <h1 style={{margin:"0 0 6px",fontFamily:"'Palatino Linotype',Palatino,serif",fontSize:26,color:C.gold}}>Forfoodsake</h1>
        <p style={{margin:"0 0 28px",color:C.muted,fontSize:13}}>The family recipe book</p>
        <Lbl c="What's your name?"/>
        <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&name.trim()&&onDone(name.trim())}
          placeholder="e.g. Anka, Mum, Dad…" style={{...inputSt,textAlign:"center",fontSize:16}} autoFocus/>
        <button onClick={()=>name.trim()&&onDone(name.trim())} style={{...btnGold,width:"100%",justifyContent:"center",padding:"13px 0",fontSize:15}}>
          Enter the kitchen →
        </button>
      </div>
    </div>
  );
}

// ── ROOT APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [userName, setUserName] = useState(() => localStorage.getItem("ffs_name") || "");
  const [tab, setTab] = useState("recipes");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [planner, setPlanner] = useState({});
  const [shopping, setShopping] = useState([]);
  const [syncing, setSyncing] = useState(false);

  // Real-time listener for recipes
  useEffect(() => {
    if (!userName) return;
    const unsub = onSnapshot(collection(db, "recipes"), snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      data.sort((a,b) => (b.dateAdded||"").localeCompare(a.dateAdded||""));
      setRecipes(data);
      setLoading(false);
    });
    return unsub;
  }, [userName]);

  // Real-time listener for planner
  useEffect(() => {
    if (!userName) return;
    const unsub = onSnapshot(collection(db, "planner"), snap => {
      const data = {};
      snap.docs.forEach(d => { data[d.id] = d.data(); });
      setPlanner(data);
    });
    return unsub;
  }, [userName]);

  // Real-time listener for shopping
  useEffect(() => {
    if (!userName) return;
    const unsub = onSnapshot(collection(db, "shopping"), snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setShopping(data);
    });
    return unsub;
  }, [userName]);

  const handleName = (name) => {
    localStorage.setItem("ffs_name", name);
    setUserName(name);
  };

  if (!userName) return <NamePicker onDone={handleName}/>;

  const addToShopping = async (recipe) => {
    const existing = shopping.map(i=>i.text.toLowerCase());
    for (const ing of recipe.ingredients || []) {
      if (!existing.includes(ing.toLowerCase())) {
        await addDoc(collection(db,"shopping"), { text:ing, checked:false, source:recipe.title, addedBy:userName, addedAt:new Date().toISOString() });
      }
    }
    setTab("shopping");
  };

  const filtered = recipes.filter(r =>
    r.title?.toLowerCase().includes(search.toLowerCase()) ||
    r.cuisine?.toLowerCase().includes(search.toLowerCase()) ||
    (r.tags||[]).some(t=>t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{minHeight:"100vh",background:C.bg,color:C.text,fontFamily:"'Georgia',serif",display:"flex",flexDirection:"column"}}>
      <header style={{padding:"16px 20px 0",borderBottom:`1px solid ${C.border}`,background:"linear-gradient(180deg,#1a1712 0%,#0f0e0c 100%)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:18}}>🍽️</span>
              <span style={{fontFamily:"'Palatino Linotype',Palatino,serif",fontSize:19,fontWeight:700,color:C.gold}}>Forfoodsake</span>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:6,marginTop:2}}>
              <span style={{fontSize:10,color:C.dim,letterSpacing:"1px"}}><I n="user" s={10}/></span>
              <span style={{fontSize:10,color:C.muted,letterSpacing:"0.5px"}}>{userName}</span>
              <span style={{fontSize:10,color:C.dim,margin:"0 2px"}}>·</span>
              <span style={{fontSize:10,color:"#4a7a4a",letterSpacing:"0.5px"}}>● live sync</span>
            </div>
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            {tab==="recipes"&&!selected&&!showAdd&&(
              <button onClick={()=>setShowAdd(true)} style={btnGold}><I n="plus" s={13}/> Add</button>
            )}
          </div>
        </div>
        <nav style={{display:"flex",overflowX:"auto"}}>
          {TABS.map(n=>(
            <button key={n.id} onClick={()=>{setTab(n.id);setSelected(null);setShowAdd(false);}} style={{
              display:"flex",alignItems:"center",gap:5,background:"none",border:"none",
              padding:"7px 12px 10px",cursor:"pointer",fontSize:11,fontWeight:tab===n.id?700:400,
              color:tab===n.id?C.gold:C.muted,
              borderBottom:tab===n.id?`2px solid ${C.gold}`:"2px solid transparent",
              whiteSpace:"nowrap",transition:"all 0.15s",
            }}>
              <I n={n.icon} s={12}/> {n.label}
            </button>
          ))}
        </nav>
      </header>

      <main style={{flex:1,padding:"20px",maxWidth:820,width:"100%",margin:"0 auto",boxSizing:"border-box"}}>
        {loading && tab==="recipes" && (
          <div style={{textAlign:"center",padding:"60px 0",color:C.muted}}>
            <div style={{fontSize:32,marginBottom:10}}>🍳</div>
            <p>Loading family recipes…</p>
          </div>
        )}
        {!loading && tab==="recipes"&&!selected&&!showAdd&&<RecipeList recipes={filtered} search={search} setSearch={setSearch} onSelect={setSelected}/>}
        {tab==="recipes"&&selected&&(
          <RecipeDetail
            recipe={recipes.find(r=>r.id===selected.id)||selected}
            onBack={()=>setSelected(null)}
            onDelete={async id=>{await deleteDoc(doc(db,"recipes",id));setSelected(null);}}
            onRate={async(id,r)=>await updateDoc(doc(db,"recipes",id),{rating:r})}
            onAddToShopping={addToShopping}
          />
        )}
        {tab==="recipes"&&showAdd&&(
          <AddRecipe
            userName={userName}
            onSave={async r=>{
              setSyncing(true);
              await addDoc(collection(db,"recipes"),r);
              setSyncing(false);
              setShowAdd(false);
            }}
            onCancel={()=>setShowAdd(false)}
          />
        )}
        {tab==="planner"&&<MealPlanner recipes={recipes} planner={planner} setPlanner={setPlanner} addToShopping={addToShopping} userName={userName}/>}
        {tab==="shopping"&&<ShoppingList list={shopping} recipes={recipes} addFromRecipe={addToShopping} userName={userName}/>}
        {tab==="discover"&&<Discover addToShopping={addToShopping}/>}
      </main>

      {syncing&&(
        <div style={{position:"fixed",bottom:20,right:20,background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 16px",fontSize:12,color:C.accent,display:"flex",alignItems:"center",gap:7}}>
          <I n="sync" s={13}/> Saving to cloud…
        </div>
      )}
    </div>
  );
}

// ── RECIPE LIST ───────────────────────────────────────────────────────────────
function RecipeList({recipes,search,setSearch,onSelect}) {
  return (
    <div>
      <div style={{position:"relative",marginBottom:14}}>
        <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:C.dim}}><I n="search" s={14}/></span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search recipes, cuisines, tags…" style={{...inputSt,marginBottom:0,paddingLeft:36}}/>
      </div>
      {recipes.length===0?(
        <div style={{textAlign:"center",padding:"60px 0",color:C.dim,border:`1px dashed ${C.border}`,borderRadius:16}}>
          <div style={{fontSize:40,marginBottom:12}}>🍳</div>
          <p style={{color:C.muted,marginBottom:4}}>No recipes yet in the family book</p>
          <p style={{fontSize:12}}>Be the first to add one!</p>
        </div>
      ):(
        <div style={{display:"grid",gap:12,gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))"}}>
          {recipes.map(r=><RecipeCard key={r.id} recipe={r} onClick={()=>onSelect(r)}/>)}
        </div>
      )}
    </div>
  );
}

function RecipeCard({recipe,onClick}) {
  return (
    <div onClick={onClick} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,overflow:"hidden",cursor:"pointer",transition:"all 0.2s"}}
      onMouseEnter={e=>{e.currentTarget.style.borderColor="#e8c97a40";e.currentTarget.style.transform="translateY(-2px)";}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.transform="none";}}>
      {recipe.image&&<div style={{height:140,overflow:"hidden"}}><img src={recipe.image} alt={recipe.title} style={{width:"100%",height:"100%",objectFit:"cover"}}/></div>}
      <div style={{padding:13}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:3}}>
          <h3 style={{margin:0,fontSize:14,fontWeight:700,color:C.text,lineHeight:1.3,flex:1}}>{recipe.title}</h3>
          {recipe.audio&&<span style={{color:C.gold,marginLeft:6}}><I n="audio" s={12}/></span>}
        </div>
        <p style={{margin:"0 0 4px",fontSize:10,color:C.dim}}>Added by <span style={{color:C.accent}}>{recipe.addedBy||"family"}</span></p>
        <p style={{margin:"0 0 7px",fontSize:11,color:C.muted}}>{recipe.cuisine} · {recipe.prepTime}</p>
        {recipe.rating>0&&<div style={{marginBottom:6}}><Stars rating={recipe.rating}/></div>}
        <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
          {(recipe.tags||[]).slice(0,3).map(t=><span key={t} style={{fontSize:10,padding:"2px 7px",borderRadius:20,background:C.border,color:C.accent}}>{t}</span>)}
        </div>
      </div>
    </div>
  );
}

// ── RECIPE DETAIL ─────────────────────────────────────────────────────────────
function RecipeDetail({recipe,onBack,onDelete,onRate,onAddToShopping}) {
  const exportHTML = () => {
    const html = `<html><head><style>body{font-family:Georgia,serif;max-width:700px;margin:40px auto;color:#222}h1{font-size:28px}.meta{color:#888;font-size:13px;margin-bottom:16px}.stars{color:#e8c97a;font-size:20px}.section{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#888;margin:20px 0 8px}ul{padding-left:20px;line-height:2}.notes{background:#f9f5e8;border-left:3px solid #c9a94a;padding:12px;font-style:italic}.tag{display:inline-block;background:#f0ece0;border-radius:20px;padding:2px 10px;font-size:11px;margin:2px}img{width:100%;max-height:280px;object-fit:cover;border-radius:10px;margin-bottom:20px}</style></head><body>
${recipe.image?`<img src="${recipe.image}"/>`:""}
<h1>${recipe.title}</h1>
<div class="meta">${recipe.cuisine} · ${recipe.prepTime} · Added by ${recipe.addedBy||"family"} · ${recipe.dateAdded}</div>
<div class="stars">${"★".repeat(recipe.rating||0)}${"☆".repeat(5-(recipe.rating||0))}</div>
<div style="margin:10px 0">${(recipe.tags||[]).map(t=>`<span class="tag">${t}</span>`).join("")}</div>
<div class="section">Ingredients</div>
<ul>${(recipe.ingredients||[]).map(i=>`<li>${i}</li>`).join("")}</ul>
<div class="section">Instructions</div>
<p style="line-height:1.8">${recipe.steps}</p>
${recipe.notes?`<div class="section">Notes</div><div class="notes">${recipe.notes}</div>`:""}
<p style="font-size:11px;color:#aaa;margin-top:40px">Exported from Forfoodsake · Family Recipe Book</p>
</body></html>`;
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([html],{type:"text/html"}));a.download=`${recipe.title.replace(/\s+/g,"_")}.html`;a.click();
  };

  return (
    <div>
      <button onClick={onBack} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:12,padding:0,marginBottom:14,display:"flex",alignItems:"center",gap:5}}>← Back</button>
      {recipe.image&&<div style={{height:220,borderRadius:14,overflow:"hidden",marginBottom:16}}><img src={recipe.image} alt={recipe.title} style={{width:"100%",height:"100%",objectFit:"cover"}}/></div>}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:5}}>
        <h2 style={{margin:0,fontSize:22,color:C.text,fontFamily:"'Palatino Linotype',Palatino,serif",flex:1}}>{recipe.title}</h2>
        <div style={{display:"flex",gap:6,marginLeft:10}}>
          <button onClick={()=>onAddToShopping(recipe)} style={{...btnGhost,padding:"7px 10px"}} title="Add to shopping"><I n="cart" s={13}/></button>
          <button onClick={exportHTML} style={{...btnGhost,padding:"7px 10px"}} title="Export"><I n="pdf" s={13}/></button>
          <button onClick={()=>{if(window.confirm("Delete this recipe?"))onDelete(recipe.id);}} style={{...btnGhost,padding:"7px 10px",color:"#b06060",borderColor:"#3a2020"}}><I n="trash" s={13}/></button>
        </div>
      </div>
      <p style={{color:C.dim,fontSize:11,marginBottom:4}}>Added by <span style={{color:C.accent}}>{recipe.addedBy||"family"}</span> · {recipe.dateAdded}</p>
      <p style={{color:C.muted,fontSize:12,marginBottom:10}}>{recipe.cuisine} · {recipe.prepTime}</p>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
        <Stars rating={recipe.rating||0} onChange={r=>onRate(recipe.id,r)}/>
        <span style={{fontSize:11,color:C.dim}}>{recipe.rating?`${recipe.rating}/5`:"Tap to rate"}</span>
      </div>
      <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:16}}>
        {(recipe.tags||[]).map(t=><span key={t} style={{fontSize:11,padding:"3px 10px",borderRadius:20,background:C.border,color:C.accent}}>{t}</span>)}
      </div>
      {recipe.audio&&<Sec title="Voice Note"><audio src={recipe.audio} controls style={{width:"100%",accentColor:C.gold}}/></Sec>}
      <Sec title="Ingredients"><ul style={{margin:0,padding:"0 0 0 18px",color:"#c0b090",lineHeight:2,fontSize:14}}>{(recipe.ingredients||[]).map((i,idx)=><li key={idx}>{i}</li>)}</ul></Sec>
      <Sec title="Instructions"><p style={{color:"#c0b090",lineHeight:1.8,fontSize:14,margin:0}}>{recipe.steps}</p></Sec>
      {recipe.notes&&<Sec title="Notes"><p style={{color:"#8a9a70",lineHeight:1.8,fontSize:14,margin:0,fontStyle:"italic"}}>💬 {recipe.notes}</p></Sec>}
    </div>
  );
}

// ── ADD RECIPE ────────────────────────────────────────────────────────────────
function AddRecipe({onSave,onCancel,userName}) {
  const [f,setF] = useState({title:"",cuisine:"",prepTime:"",tags:"",notes:"",ingredients:"",steps:"",rating:0});
  const [imgFile,setImgFile] = useState(null);
  const [imgPrev,setImgPrev] = useState(null);
  const [audFile,setAudFile] = useState(null);
  const [audName,setAudName] = useState("");
  const [saving,setSaving] = useState(false);
  const imgRef=useRef(); const audRef=useRef();
  const set=(k,v)=>setF(x=>({...x,[k]:v}));

  const save = async () => {
    if(!f.title.trim())return alert("Please add a recipe title.");
    setSaving(true);
    try {
      let imageUrl = "";
      let audioUrl = "";
      if(imgFile) {
        const r = ref(storage,`images/${Date.now()}_${imgFile.name}`);
        await uploadBytes(r,imgFile);
        imageUrl = await getDownloadURL(r);
      }
      if(audFile) {
        const r = ref(storage,`audio/${Date.now()}_${audFile.name}`);
        await uploadBytes(r,audFile);
        audioUrl = await getDownloadURL(r);
      }
      await onSave({
        ...f,
        tags:f.tags.split(",").map(t=>t.trim()).filter(Boolean),
        ingredients:f.ingredients.split("\n").filter(Boolean),
        image:imageUrl,
        audio:audioUrl,
        addedBy:userName,
        dateAdded:new Date().toISOString().split("T")[0],
      });
    } catch(e) { alert("Error saving recipe: "+e.message); setSaving(false); }
  };

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <h2 style={{margin:0,fontFamily:"'Palatino Linotype',Palatino,serif",fontSize:21}}>New Recipe</h2>
        <button onClick={onCancel} style={{background:"none",border:"none",color:C.muted,cursor:"pointer"}}><I n="x" s={20}/></button>
      </div>
      <Lbl c="Recipe Title *"/><input placeholder="e.g. Mum's Dal Tadka" value={f.title} onChange={e=>set("title",e.target.value)} style={inputSt}/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <div><Lbl c="Cuisine"/><input placeholder="e.g. Indian" value={f.cuisine} onChange={e=>set("cuisine",e.target.value)} style={inputSt}/></div>
        <div><Lbl c="Prep Time"/><input placeholder="e.g. 30 min" value={f.prepTime} onChange={e=>set("prepTime",e.target.value)} style={inputSt}/></div>
      </div>
      <Lbl c="Your Rating"/>
      <div style={{marginBottom:14}}><Stars rating={f.rating} onChange={r=>set("rating",r)}/></div>
      <Lbl c="Tags (comma-separated)"/><input placeholder="healthy, chicken, low-spice" value={f.tags} onChange={e=>set("tags",e.target.value)} style={inputSt}/>
      <Lbl c="Ingredients (one per line)"/><textarea placeholder={"2 chicken breasts\n1 lemon\n..."} value={f.ingredients} onChange={e=>set("ingredients",e.target.value)} rows={4} style={inputSt}/>
      <Lbl c="Instructions"/><textarea placeholder="Step by step…" value={f.steps} onChange={e=>set("steps",e.target.value)} rows={4} style={inputSt}/>
      <Lbl c="My Notes"/><textarea placeholder="Tips, substitutions, what to avoid…" value={f.notes} onChange={e=>set("notes",e.target.value)} rows={2} style={inputSt}/>
      <Lbl c="Reference Photo"/>
      <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:14}}>
        <button onClick={()=>imgRef.current.click()} style={btnGhost}><I n="img" s={13}/> Choose Photo</button>
        <input ref={imgRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>{const fl=e.target.files[0];if(fl){setImgFile(fl);setImgPrev(URL.createObjectURL(fl));}}}/>
        {imgPrev&&<img src={imgPrev} alt="" style={{width:50,height:50,objectFit:"cover",borderRadius:8}}/>}
      </div>
      <Lbl c="Voice Note / Audio Recipe"/>
      <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:22}}>
        <button onClick={()=>audRef.current.click()} style={btnGhost}><I n="mic" s={13}/> Attach Audio</button>
        <input ref={audRef} type="file" accept="audio/*" style={{display:"none"}} onChange={e=>{const fl=e.target.files[0];if(fl){setAudFile(fl);setAudName(fl.name);}}}/>
        {audName&&<span style={{fontSize:12,color:C.accent}}>🎙 {audName}</span>}
      </div>
      <div style={{display:"flex",gap:10}}>
        <button onClick={onCancel} style={{...btnGhost,flex:1,justifyContent:"center"}}>Cancel</button>
        <button onClick={save} disabled={saving} style={{...btnGold,flex:2,justifyContent:"center",opacity:saving?0.7:1}}>
          {saving?"Uploading…":"Save Recipe"}
        </button>
      </div>
    </div>
  );
}

// ── MEAL PLANNER ──────────────────────────────────────────────────────────────
function MealPlanner({recipes,planner,setPlanner,addToShopping,userName}) {
  const [picking,setPicking] = useState(null);
  const [pSearch,setPSearch] = useState("");

  const getR = (day,meal) => { const entry=planner[`${day}-${meal}`]; return entry?recipes.find(r=>r.id===entry.recipeId):null; };

  const assign = async (recipeId) => {
    if(!picking)return;
    const key=`${picking.day}-${picking.meal}`;
    await addDoc(collection(db,"planner"),{ key, recipeId, day:picking.day, meal:picking.meal, assignedBy:userName, assignedAt:new Date().toISOString() });
    setPicking(null); setPSearch("");
  };

  const clear = async (day,meal) => {
    const key=`${day}-${meal}`;
    const entry = Object.values(planner).find(e=>e.key===key);
    if(entry?.docId) await deleteDoc(doc(db,"planner",entry.docId));
  };

  const filtPick = recipes.filter(r=>r.title?.toLowerCase().includes(pSearch.toLowerCase())||r.cuisine?.toLowerCase().includes(pSearch.toLowerCase()));

  const exportPlan = () => {
    const rows=DAYS.map(day=>`<tr><td style="font-weight:bold;padding:10px 14px;background:#f9f5e8;border:1px solid #e0d8c0">${day}</td>${MEALS.map(meal=>{const r=getR(day,meal);return`<td style="padding:10px 14px;border:1px solid #e0d8c0">${r?`<strong>${r.title}</strong><br><span style="font-size:11px;color:#888">${r.cuisine}</span>`:'<span style="color:#ccc">—</span>'}</td>`;}).join("")}</tr>`).join("");
    const html=`<html><head><style>body{font-family:Georgia,serif;padding:40px}h1{color:#c9a94a}table{border-collapse:collapse;width:100%}th{background:#c9a94a;color:white;padding:10px 14px;text-align:left}</style></head><body><h1>🍽️ Family Meal Plan</h1><table><tr><th>Day</th>${MEALS.map(m=>`<th>${m}</th>`).join("")}</tr>${rows}</table><p style="font-size:11px;color:#aaa;margin-top:30px">From Forfoodsake Family Recipe Book</p></body></html>`;
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([html],{type:"text/html"}));a.download="family_meal_plan.html";a.click();
  };

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
        <div>
          <h2 style={{margin:"0 0 3px",fontFamily:"'Palatino Linotype',Palatino,serif",fontSize:21}}>Family Meal Planner</h2>
          <p style={{margin:0,color:C.muted,fontSize:11}}>Shared across all family members in real time</p>
        </div>
        <button onClick={exportPlan} style={{...btnGhost,fontSize:11}}><I n="pdf" s={12}/> Export</button>
      </div>
      <div style={{overflowX:"auto"}}>
        <table style={{width:"100%",borderCollapse:"separate",borderSpacing:"4px"}}>
          <thead>
            <tr>
              <th style={{width:60,padding:"4px 0",textAlign:"left",fontSize:9,letterSpacing:"1.5px",textTransform:"uppercase",color:C.dim,fontWeight:600}}></th>
              {MEALS.map(m=><th key={m} style={{padding:"4px 8px",textAlign:"left",fontSize:9,letterSpacing:"1.5px",textTransform:"uppercase",color:C.gold,fontFamily:"sans-serif",fontWeight:600}}>{m}</th>)}
            </tr>
          </thead>
          <tbody>
            {DAYS.map(day=>(
              <tr key={day}>
                <td style={{padding:"4px 6px 4px 0",fontSize:11,fontWeight:700,color:C.accent,verticalAlign:"top",whiteSpace:"nowrap"}}>{day.slice(0,3)}</td>
                {MEALS.map(meal=>{
                  const r=getR(day,meal);
                  return (
                    <td key={meal} style={{verticalAlign:"top"}}>
                      {r?(
                        <div style={{background:C.card,border:`1px solid #e8c97a30`,borderRadius:9,padding:"8px 10px",position:"relative",minHeight:50}}>
                          <button onClick={()=>clear(day,meal)} style={{position:"absolute",top:4,right:4,background:"none",border:"none",color:C.dim,cursor:"pointer",padding:2}}><I n="x" s={10}/></button>
                          <p style={{margin:0,fontSize:11,fontWeight:700,color:C.text,lineHeight:1.3,paddingRight:12}}>{r.title}</p>
                          <p style={{margin:"2px 0 0",fontSize:9,color:C.muted}}>{r.cuisine}</p>
                        </div>
                      ):(
                        <button onClick={()=>setPicking({day,meal})} style={{width:"100%",minHeight:50,background:"#14130f",border:`1px dashed ${C.border}`,borderRadius:9,color:C.dim,cursor:"pointer",fontSize:10,display:"flex",alignItems:"center",justifyContent:"center",gap:3,transition:"all 0.15s"}}
                          onMouseEnter={e=>{e.currentTarget.style.borderColor="#e8c97a50";e.currentTarget.style.color=C.muted;}}
                          onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.color=C.dim;}}>
                          <I n="plus" s={10}/> Add
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {picking&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:20}}>
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:20,width:"100%",maxWidth:360,maxHeight:"80vh",display:"flex",flexDirection:"column"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <h3 style={{margin:0,fontSize:14}}>{picking.day} · {picking.meal}</h3>
              <button onClick={()=>setPicking(null)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer"}}><I n="x" s={17}/></button>
            </div>
            <input value={pSearch} onChange={e=>setPSearch(e.target.value)} placeholder="Search recipes…" style={{...inputSt,marginBottom:10}}/>
            <div style={{overflowY:"auto",flex:1,display:"flex",flexDirection:"column",gap:6}}>
              {filtPick.map(r=>(
                <button key={r.id} onClick={()=>assign(r.id)} style={{background:"#141210",border:`1px solid ${C.border}`,borderRadius:9,padding:"10px 12px",cursor:"pointer",textAlign:"left",color:C.text,fontFamily:"inherit",display:"flex",alignItems:"center",gap:10,transition:"border-color 0.15s"}}
                  onMouseEnter={e=>e.currentTarget.style.borderColor="#e8c97a50"}
                  onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                  {r.image&&<img src={r.image} alt="" style={{width:38,height:38,borderRadius:6,objectFit:"cover",flexShrink:0}}/>}
                  <div><p style={{margin:0,fontSize:13,fontWeight:700}}>{r.title}</p><p style={{margin:"2px 0 0",fontSize:10,color:C.muted}}>{r.cuisine} · added by {r.addedBy}</p></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── SHOPPING LIST ─────────────────────────────────────────────────────────────
function ShoppingList({list,recipes,addFromRecipe,userName}) {
  const [newItem,setNewItem] = useState("");
  const [filter,setFilter] = useState("all");

  const toggle = async (item) => await updateDoc(doc(db,"shopping",item.id),{checked:!item.checked});
  const remove = async (id) => await deleteDoc(doc(db,"shopping",id));
  const clearDone = async () => { for(const i of list.filter(i=>i.checked)) await deleteDoc(doc(db,"shopping",i.id)); };
  const addManual = async () => {
    if(!newItem.trim())return;
    await addDoc(collection(db,"shopping"),{text:newItem.trim(),checked:false,source:"Manual",addedBy:userName,addedAt:new Date().toISOString()});
    setNewItem("");
  };

  const sources = [...new Set(list.map(i=>i.source))];
  const shown = filter==="all"?list:list.filter(i=>i.source===filter);
  const checked = list.filter(i=>i.checked).length;

  const exportList = () => {
    const txt=sources.map(s=>`${s}:\n${list.filter(i=>i.source===s).map(i=>`  ${i.checked?"✓":"○"} ${i.text}`).join("\n")}`).join("\n\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([`🛒 FAMILY SHOPPING LIST\n${"─".repeat(28)}\n\n${txt}\n\n— Forfoodsake`],{type:"text/plain"}));a.download="shopping_list.txt";a.click();
  };

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
        <div>
          <h2 style={{margin:"0 0 3px",fontFamily:"'Palatino Linotype',Palatino,serif",fontSize:21}}>Family Shopping List</h2>
          <p style={{margin:0,color:C.muted,fontSize:11}}>{list.length} items · {checked} ticked off · synced live</p>
        </div>
        <div style={{display:"flex",gap:7}}>
          {checked>0&&<button onClick={clearDone} style={{...btnGhost,fontSize:11}}>Clear done</button>}
          <button onClick={exportList} style={btnGhost}><I n="pdf" s={12}/> Export</button>
        </div>
      </div>
      <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:13,marginBottom:14}}>
        <p style={{margin:"0 0 9px",fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:C.muted}}>Add from recipe</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {recipes.map(r=><button key={r.id} onClick={()=>addFromRecipe(r)} style={{...btnGhost,fontSize:11,padding:"5px 10px"}}><I n="plus" s={10}/> {r.title}</button>)}
        </div>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:14}}>
        <input value={newItem} onChange={e=>setNewItem(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addManual()} placeholder="Add item manually… (Enter)" style={{...inputSt,marginBottom:0,flex:1}}/>
        <button onClick={addManual} style={btnGold}><I n="plus" s={13}/></button>
      </div>
      {sources.length>1&&(
        <div style={{display:"flex",gap:5,marginBottom:12,flexWrap:"wrap"}}>
          {["all",...sources].map(s=><button key={s} onClick={()=>setFilter(s)} style={{...btnGhost,padding:"4px 10px",fontSize:10,borderColor:filter===s?C.gold:C.border,color:filter===s?C.gold:C.accent}}>{s==="all"?"All":s}</button>)}
        </div>
      )}
      {shown.length===0?(
        <div style={{textAlign:"center",padding:"40px 0",color:C.dim}}><div style={{fontSize:32,marginBottom:8}}>🛒</div><p>Shopping list is empty!</p></div>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:4}}>
          {sources.filter(s=>filter==="all"||s===filter).map(src=>{
            const items=shown.filter(i=>i.source===src);
            if(!items.length)return null;
            return (
              <div key={src}>
                <p style={{margin:"10px 0 5px",fontSize:9,letterSpacing:"1.5px",textTransform:"uppercase",color:C.dim}}>{src}</p>
                {items.map(item=>(
                  <div key={item.id} style={{display:"flex",alignItems:"center",gap:10,background:C.card,border:`1px solid ${C.border}`,borderRadius:9,padding:"9px 12px",marginBottom:3,opacity:item.checked?0.45:1,transition:"opacity 0.2s"}}>
                    <button onClick={()=>toggle(item)} style={{width:20,height:20,borderRadius:5,border:"2px solid",borderColor:item.checked?C.gold:"#3a3428",background:item.checked?C.gold:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all 0.15s"}}>
                      {item.checked&&<I n="check" s={10}/>}
                    </button>
                    <span style={{flex:1,fontSize:14,color:C.text,textDecoration:item.checked?"line-through":"none"}}>{item.text}</span>
                    <span style={{fontSize:9,color:C.dim}}>{item.addedBy}</span>
                    <button onClick={()=>remove(item.id)} style={{background:"none",border:"none",color:"#3a3428",cursor:"pointer"}}><I n="x" s={12}/></button>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── DISCOVER ──────────────────────────────────────────────────────────────────
function Discover({addToShopping}) {
  const [recs,setRecs]=useState([]);
  const [loading,setLoading]=useState(false);
  const [query,setQuery]=useState("healthy low-spice non-vegetarian recipes for someone moving from India to Kuala Lumpur");
  const [searched,setSearched]=useState(false);

  const fetch_=async()=>{
    setLoading(true);setSearched(true);
    try {
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:`You are a culinary expert helping someone who: is Indian moving from New Delhi to Kuala Lumpur, has LOW spice tolerance, is non-vegetarian (all meats), does NOT eat cottage cheese/paneer, wants healthy options, open to all cuisines. Return ONLY a valid JSON array of 6 objects, no markdown. Each: {"title":"","cuisine":"","why":"","spiceLevel":"Mild","prepTime":"","keyIngredients":["","",""],"tags":[""],"emoji":"","steps":"2-sentence method"}`,messages:[{role:"user",content:query}],tools:[{type:"web_search_20250305",name:"web_search"}]})});
      const data=await res.json();
      const text=data.content.filter(b=>b.type==="text").map(b=>b.text).join("");
      const match=text.match(/\[[\s\S]*\]/);
      setRecs(match?JSON.parse(match[0]):fallback());
    } catch{setRecs(fallback());}
    setLoading(false);
  };

  return (
    <div>
      <h2 style={{margin:"0 0 3px",fontFamily:"'Palatino Linotype',Palatino,serif",fontSize:21}}>Discover Recipes ✨</h2>
      <p style={{margin:"0 0 14px",color:C.muted,fontSize:11}}>AI-powered picks — low spice, healthy, all meats welcome.</p>
      <div style={{display:"flex",gap:8,marginBottom:9}}>
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="What are you craving?" style={{...inputSt,margin:0,flex:1}}/>
        <button onClick={fetch_} disabled={loading} style={{...btnGold,opacity:loading?0.7:1,whiteSpace:"nowrap"}}>{loading?"Finding…":"Find"}</button>
      </div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:18}}>
        {["Malaysian street food","Quick healthy dinners","Light Japanese","Mediterranean chicken","Korean mild"].map(q=>(
          <button key={q} onClick={()=>setQuery(q)} style={{...btnGhost,fontSize:10,padding:"4px 10px",borderRadius:20}}>{q}</button>
        ))}
      </div>
      {loading&&<div style={{textAlign:"center",padding:"50px 0",color:C.muted}}><div style={{fontSize:32,marginBottom:8}}>🍽️</div><p>Finding perfect recipes…</p></div>}
      {!loading&&recs.length>0&&<div style={{display:"flex",flexDirection:"column",gap:10}}>{recs.map((r,i)=><DiscoverCard key={i} rec={r} addToShopping={addToShopping}/>)}</div>}
      {!loading&&!searched&&(
        <div style={{textAlign:"center",padding:"50px 0",color:C.dim,border:`1px dashed ${C.border}`,borderRadius:16}}>
          <div style={{fontSize:40,marginBottom:10}}>🌏</div>
          <p style={{fontSize:14,color:C.muted,marginBottom:3}}>Your KL food adventure starts here</p>
          <p style={{fontSize:11}}>Hit "Find" for personalised suggestions</p>
        </div>
      )}
    </div>
  );
}

function DiscoverCard({rec,addToShopping}) {
  const [open,setOpen]=useState(false);
  const tmp={id:"d"+rec.title,title:rec.title,cuisine:rec.cuisine,prepTime:rec.prepTime,tags:rec.tags||[],ingredients:rec.keyIngredients||[],steps:rec.steps||"",notes:rec.why};
  return (
    <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:13,overflow:"hidden",transition:"border-color 0.2s"}}
      onMouseEnter={e=>e.currentTarget.style.borderColor="#e8c97a40"}
      onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
      <div onClick={()=>setOpen(!open)} style={{padding:14,cursor:"pointer",display:"flex",gap:12,alignItems:"flex-start"}}>
        <span style={{fontSize:26,flexShrink:0}}>{rec.emoji}</span>
        <div style={{flex:1}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
            <div><h3 style={{margin:"0 0 2px",fontSize:14,color:C.text}}>{rec.title}</h3><p style={{margin:"0 0 5px",fontSize:10,color:C.muted}}>{rec.cuisine} · {rec.prepTime} · 🌶 {rec.spiceLevel}</p></div>
            <span style={{color:C.dim,transform:open?"rotate(90deg)":"none",transition:"transform 0.2s"}}><I n="chev" s={13}/></span>
          </div>
          <p style={{margin:0,fontSize:11,color:C.accent,fontStyle:"italic"}}>{rec.why}</p>
        </div>
      </div>
      {open&&(
        <div style={{padding:"0 14px 14px",borderTop:`1px solid ${C.border}`,paddingTop:11}}>
          {rec.steps&&<p style={{fontSize:13,color:"#c0b090",lineHeight:1.7,margin:"0 0 10px"}}>{rec.steps}</p>}
          <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:10}}>
            {rec.keyIngredients?.map((i,idx)=><span key={idx} style={{fontSize:11,padding:"3px 9px",borderRadius:20,background:C.border,color:"#c0b090"}}>{i}</span>)}
          </div>
          <button onClick={()=>addToShopping(tmp)} style={{...btnGhost,fontSize:11}}><I n="cart" s={11}/> Add to shopping list</button>
        </div>
      )}
    </div>
  );
}

function fallback() {
  return [
    {emoji:"🐟",title:"Steamed Sea Bass with Ginger",cuisine:"Malaysian/Cantonese",why:"Delicate, mild, incredibly healthy — a KL staple.",spiceLevel:"Mild",prepTime:"25 min",keyIngredients:["sea bass","ginger","soy sauce","sesame oil"],tags:["healthy","fish","KL-local"],steps:"Steam fish with ginger 15 min. Drizzle soy sauce and hot sesame oil."},
    {emoji:"🍗",title:"Hainanese Chicken Rice",cuisine:"Malaysian Chinese",why:"KL's most beloved dish — poached chicken, zero spice.",spiceLevel:"Mild",prepTime:"45 min",keyIngredients:["whole chicken","jasmine rice","ginger","garlic"],tags:["KL-classic","chicken"],steps:"Poach whole chicken in seasoned broth. Cook rice in chicken stock."},
    {emoji:"🥗",title:"Vietnamese Chicken Pho",cuisine:"Vietnamese",why:"Light broth, fresh herbs, gentle spice.",spiceLevel:"Mild",prepTime:"40 min",keyIngredients:["chicken","rice noodles","star anise","basil"],tags:["healthy","soup"],steps:"Simmer broth with star anise. Add noodles and poached chicken."},
    {emoji:"🥩",title:"Japanese Teriyaki Salmon",cuisine:"Japanese",why:"Sweet glaze, zero heat, omega-3 rich.",spiceLevel:"Mild",prepTime:"20 min",keyIngredients:["salmon","soy sauce","mirin","honey"],tags:["healthy","fish","quick"],steps:"Mix soy, mirin, honey. Pan-fry salmon 3 min per side then glaze."},
    {emoji:"🫕",title:"Turkish Chicken Kebabs",cuisine:"Turkish/Mediterranean",why:"Yoghurt-marinated, grilled — flavourful without heat.",spiceLevel:"Mild",prepTime:"35 min",keyIngredients:["chicken thighs","yoghurt","cumin","garlic"],tags:["grilled","healthy"],steps:"Marinate in yoghurt and spices 1 hour. Grill on skewers until charred."},
    {emoji:"🍲",title:"Korean Sundubu Jjigae (Mild)",cuisine:"Korean",why:"Silken tofu soup — skip gochugaru for mild version.",spiceLevel:"Medium-Mild",prepTime:"25 min",keyIngredients:["silken tofu","pork","mushrooms","egg"],tags:["soup","healthy"],steps:"Sauté pork with doenjang. Add water, tofu, mushrooms. Crack in egg."},
  ];
}