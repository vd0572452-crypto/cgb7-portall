let db=null, currentUser=null;
const $=id=>document.getElementById(id);
function ready(){return window.supabase&&window.CGB7_SUPABASE_URL&&!window.CGB7_SUPABASE_URL.startsWith("ВСТАВЬ")&&window.CGB7_SUPABASE_ANON_KEY&&!window.CGB7_SUPABASE_ANON_KEY.startsWith("ВСТАВЬ");}
function status(s){$("authStatus").textContent=s;}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function init(){
 if(!ready()){status("Подключение ещё не настроено. Следуй файлу SETUP_RU.txt.");$("loginBtn").disabled=true;return;}
 db=window.supabase.createClient(window.CGB7_SUPABASE_URL,window.CGB7_SUPABASE_ANON_KEY);
 const {data}=await db.auth.getSession(); if(data.session) await onLogin(data.session.user);
}
async function onLogin(user){
 currentUser=user;
 if(user.email!==window.CGB7_ADMIN_EMAIL){await db.auth.signOut();currentUser=null;status("Этот аккаунт не является разрешённым редактором.");return;}
 $("editorBox").hidden=false;$("logoutBtn").hidden=false;$("loginBtn").hidden=true;status("Вы вошли как "+user.email);await refreshPosts();
}
$("loginBtn").onclick=async()=>{status("Проверка данных…");const {data,error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){status("Не удалось войти: "+error.message);return;}await onLogin(data.user);};
$("logoutBtn").onclick=async()=>{await db.auth.signOut();location.reload();};
async function refreshPosts(){
 const {data,error}=await db.from("news").select("id,title,created_at").order("created_at",{ascending:false});
 if(error){$("postList").textContent="Ошибка загрузки списка. Проверь SQL-политики.";return;}
 $("postList").innerHTML=data.map(n=>`<div class="rowitem"><span><b>${escapeHtml(n.title)}</b><br>${new Date(n.created_at).toLocaleDateString("ru-RU")}</span><button data-id="${n.id}">Удалить</button></div>`).join("")||"Публикаций пока нет.";
 $("postList").querySelectorAll("button").forEach(b=>b.onclick=()=>deletePost(b.dataset.id));
}
$("publishBtn").onclick=async()=>{
 if(!currentUser)return;
 const title=$("title").value.trim(),body=$("body").value.trim(),file=$("photo").files[0];
 if(!title||!body){$("publishStatus").textContent="Заполни заголовок и текст.";return;}
 if(file&&(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024)){$("publishStatus").textContent="Допустимы JPG, PNG или WebP до 5 МБ.";return;}
 $("publishStatus").textContent="Публикация…";let image_url=null;
 if(file){const ext=file.name.split(".").pop().toLowerCase(),path=`${crypto.randomUUID()}.${ext}`;const up=await db.storage.from("news-images").upload(path,file,{upsert:false,contentType:file.type});if(up.error){$("publishStatus").textContent="Ошибка загрузки фото: "+up.error.message;return;}image_url=db.storage.from("news-images").getPublicUrl(path).data.publicUrl;}
 const {error}=await db.from("news").insert({title,body,image_url,published:true,author_email:currentUser.email});
 if(error){$("publishStatus").textContent="Ошибка публикации: "+error.message;return;}
 $("title").value="";$("body").value="";$("photo").value="";$("publishStatus").textContent="Новость опубликована.";await refreshPosts();
};
async function deletePost(id){if(!confirm("Удалить эту публикацию?"))return;const {error}=await db.from("news").delete().eq("id",id);if(error){$("publishStatus").textContent="Ошибка удаления: "+error.message;return;}await refreshPosts();}
init();
