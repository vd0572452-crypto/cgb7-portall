const NEWS_BUCKET = "news-images";
function supabaseReady(){return window.supabase && window.CGB7_SUPABASE_URL && !window.CGB7_SUPABASE_URL.startsWith("ВСТАВЬ") && window.CGB7_SUPABASE_ANON_KEY && !window.CGB7_SUPABASE_ANON_KEY.startsWith("ВСТАВЬ");}
async function loadNews(){
 const root=document.getElementById("newsGrid");
 if(!supabaseReady()){root.innerHTML='<div class="empty">Лента новостей будет активирована после подключения хранилища публикаций. Пока портал можно просматривать в демонстрационном режиме.</div>';return;}
 const db=window.supabase.createClient(window.CGB7_SUPABASE_URL,window.CGB7_SUPABASE_ANON_KEY);
 const {data,error}=await db.from("news").select("id,title,body,image_url,created_at").eq("published",true).order("created_at",{ascending:false});
 if(error){root.innerHTML='<div class="empty">Не удалось загрузить новости. Проверьте настройки подключения.</div>';return;}
 if(!data.length){root.innerHTML='<div class="empty">Пока нет опубликованных новостей.</div>';return;}
 root.innerHTML=data.map(n=>`<article class="news-card">${n.image_url?`<img src="${escapeAttr(n.image_url)}" alt="">`:''}<div class="news-body"><div class="news-date">${new Date(n.created_at).toLocaleDateString('ru-RU')}</div><h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.body)}</p></div></article>`).join("");
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function escapeAttr(s){return escapeHtml(s);}
document.addEventListener("DOMContentLoaded",loadNews);
