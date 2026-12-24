// Yılbaşı çekilişi: çekilişteki 6 hesap giriş yapınca bildirim penceresi + sitenin en üstünde şerit görür.
// Eşleşmeler düz yazı değil, kaynak koduna bakınca okunmasın diye karıştırılmış halde durur (tam güvenlik değil, sürpriz koruması).
// Eşleşmeleri çözüp commit'e, loglara ya da sohbete YAZMA. Yılbaşından sonra kaldırılabilir.
(() => {
  const DATA = {"Yeis":{"s":"5uREygVbeek1Yz8zXSgsGA==","i":"A/j8X+u0jANpoF4f","c":"//OPlpSnewlNgr49HH0lzio5vfyUfKHm1HQGalK6igU="},"BAYRULF":{"s":"0JtM60phZfmndGWNorAJjQ==","i":"QQXlXAN4Hg3BXx3k","c":"HU+b3mPRFjvZe6f/FtcXaxPOYtsUm+Oe2X0In25+xuk="},"nemo":{"s":"g4rM8q2BbMVM/7faM0gZew==","i":"h7sGVHA92NWIO89P","c":"tJzyOiMiodnjlFObsB9/6+spy7JZ8Lqcx6cb+o/N8cY="},"schwarskopf":{"s":"jhK5KE3mtbHJ2nhYqAgvCQ==","i":"B861dL/H56FTMdF3","c":"cCpi2HAayErUrHo6SoVnB8wN8/Ce+ms7RviAKEfbccg="},"tembelizor":{"s":"6UInqEvtU3j7twEhW8UYBg==","i":"MX9mIcQHLXO3ZJju","c":"od0WoLr3LCRzEYU1YYaZqfioR7ccxBXoqvvFydC6TU0="},"evlul":{"s":"NhCV3Du3ssFHZNCn/nHTmA==","i":"2oo0BE3AF1m9MsCL","c":"IRZlyEX3Y+/pFQ4WfecD6ewAzxQEC9Fcp8W4nC+AvnU="}};
  const RULO = `<svg viewBox="0 0 260 190" aria-hidden="true">
<ellipse cx="130" cy="176" rx="98" ry="10" fill="#01030a"/>
<path d="M40 62v88c0 16 40 28 90 28s90-12 90-28V62z" fill="#fffaf5"/><path d="M178 80v92c26-5 42-13 42-22V62z" fill="#ecd9d3"/>
<ellipse cx="130" cy="62" rx="90" ry="30" fill="#fff"/><ellipse cx="130" cy="62" rx="62" ry="20" fill="none" stroke="#ecd9d3" stroke-width="3"/><ellipse cx="130" cy="62" rx="34" ry="11" fill="#a9744f"/><ellipse cx="130" cy="65" rx="26" ry="7" fill="#6b3f26"/>
<path d="M40 104c0 16 40 28 90 28s90-12 90-28v24c0 16-40 28-90 28s-90-12-90-28z" fill="#ffd23f"/><path d="M178 127v24c26-5 42-13 42-23v-24c0 9-16 17-42 23z" fill="#e0a91c"/>
<path d="M130 140c-22-34-58-34-56-10 1 18 34 20 56 10zM130 140c22-34 58-34 56-10-1 18-34 20-56 10z" fill="#ffd23f" stroke="#c98f10" stroke-width="3"/><path d="M128 142l-22 34 14-2 10-30 12 30 14 1-22-33z" fill="#ffd23f" stroke="#c98f10" stroke-width="3" stroke-linejoin="round"/><circle cx="130" cy="140" r="10" fill="#e0a91c"/>
</svg>`;
  const key = (s) => (s || "").trim().toLocaleLowerCase("tr").replace(/ı/g, "i");
  const NICKS = Object.fromEntries(Object.keys(DATA).map(n => [key(n), n]));
  const bytes = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const seenKey = (n) => "cekilisGoruldu2027:" + n;
  let nick = null, popup = null;

  async function pairOf(n) {
    const d = DATA[n];
    const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode("pispost:" + n.toLowerCase()), "PBKDF2", false, ["deriveKey"]);
    const k = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: bytes(d.s), iterations: 100000 }, raw, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(d.i) }, k, bytes(d.c))).trim();
  }

  const bar = () => document.getElementById("cekilisBar");
  function clear() {
    popup?.remove(); popup = null;
    bar().style.display = "none"; bar().textContent = "";
  }

  function showBar(name) {
    const b = document.createElement("b");
    b.textContent = name;
    b.style.cssText = "background:#ffd23f;color:#3a0713;padding:1px 8px;white-space:nowrap;";
    bar().append("🎁 Hediye alacağın kişi: ", b);
    bar().style.display = "block";
  }

  function showPopup(who, name) {
    popup = document.createElement("div");
    popup.id = "cekilisPopup";
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.setAttribute("aria-labelledby", "ckBaslik");
    popup.style.cssText = "position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.75);display:flex;padding:12px;overflow-y:auto;";
    popup.innerHTML = `
      <style>
        #ckRulo { width: 220px; margin: 0 auto; }
        #ckRulo svg { display: block; width: 100%; position: relative; z-index: 1; }
        #ckKagit { width: 154px; height: 165px; margin: -54px auto 0; padding: 0 4px 16px; background: #fffaf5; color: #000080; overflow: hidden;
          display: flex; flex-direction: column; justify-content: flex-end; text-align: center; border-bottom: 3px dashed #9e9e9e; animation: ckAc .9s .3s cubic-bezier(.3,1.3,.5,1) backwards; }
        #ckKagit span { font-size: 12px; line-height: 1.3; color: #333; }
        #ckKagit b { font-size: 19px; line-height: 1.5; white-space: nowrap; }
        @keyframes ckAc { from { height: 56px; } }
        @media (prefers-reduced-motion: reduce) { #ckKagit { animation: none; } }
      </style>
      <div class="win-window" style="margin:auto;width:100%;max-width:340px;">
        <div class="win-titlebar px-3 py-1.5 font-pixel text-[10px]">YILBAŞI ÇEKİLİŞİ</div>
        <div class="p-3" style="text-align:center;">
          <p id="ckBaslik" class="text-sm font-bold mb-2"></p>
          <div class="win-inset-dark p-3 mb-3"><div id="ckRulo">${RULO}<div id="ckKagit"><span>Hediye alacağın kişi</span><b></b></div></div></div>
          <p class="text-xs mb-3">Kimseye söyleme! Bunu sadece sen görüyorsun, ismi sitenin üstünde de duracak.</p>
          <button type="button" id="ckTamam" class="win-btn-primary text-xs font-bold cursor-pointer" style="width:100%;padding:12px;">TAMAM</button>
        </div>
      </div>`;
    popup.querySelector("#ckBaslik").textContent = `Selam ${who}, çekiliş yapıldı!`;
    popup.querySelector("#ckKagit b").textContent = name;
    const done = () => { try { localStorage.setItem(seenKey(who), "1"); } catch {} popup?.remove(); popup = null; };
    popup.querySelector("#ckTamam").addEventListener("click", done);
    popup.addEventListener("keydown", (e) => { if (e.key === "Escape") done(); });
    document.body.append(popup);
    popup.querySelector("#ckTamam").focus();
  }

  // Giriş/çıkış ve her profil güncellemesinde index.html çağırır
  async function setProfile(profile) {
    const next = NICKS[key(profile?.name)] || null;
    if (next === nick) return;
    nick = next;
    clear();
    if (!next) return;
    try {
      const name = await pairOf(next);
      if (nick !== next) return; // bu arada hesap değişti
      showBar(name);
      let seen = false;
      try { seen = localStorage.getItem(seenKey(next)) === "1"; } catch {}
      if (!seen) showPopup(next, name);
    } catch (err) { console.warn("çekiliş gösterilemedi:", err); }
  }
  window.Cekilis = { setProfile };
})();
