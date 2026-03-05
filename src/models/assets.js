export function productImageBase(brand, sku, n){
  return `assets/images/products/${brand.toLowerCase()}/${sku}/${n}`;
}

export function localPlaceholder(kind="product"){
  return kind === "poster"
    ? "assets/images/ui/placeholder-poster.jpg"
    : "assets/images/ui/placeholder-product.jpg";
}

function withBust(url){
  return url + (url.includes("?") ? "&" : "?") + "v=20260305";
}

function candidates(baseOrUrl){
  if(!baseOrUrl) return [];
  if(/\.(jpg|jpeg|png|webp|svg)$/i.test(baseOrUrl)) return [baseOrUrl];
  return [".jpg", ".jpeg", ".png", ".webp", ".svg"].map(ext => baseOrUrl + ext);
}

export async function resolveImage(baseOrUrl){
  const tries = candidates(baseOrUrl);
  for(const url of tries){
    const ok = await new Promise(resolve => {
      const probe = new Image();
      probe.onload = () => resolve(url);
      probe.onerror = () => resolve(null);
      probe.src = withBust(url);
    });
    if(ok) return ok;
  }
  return null;
}

export async function setResolvedImg(imgEl, baseOrUrl, fallbackUrl){
  const tries = [...candidates(baseOrUrl), fallbackUrl || localPlaceholder()];
  imgEl.decoding = "auto";
  imgEl.referrerPolicy = "no-referrer";
  if(!imgEl.loading) imgEl.loading = "lazy";

  return await new Promise(resolve => {
    let i = 0;
    const tryNext = () => {
      const next = tries[i++];
      if(!next){
        resolve(false);
        return;
      }
      imgEl.onload = () => resolve(next !== (fallbackUrl || localPlaceholder()));
      imgEl.onerror = tryNext;
      imgEl.src = withBust(next);
    };
    tryNext();
  });
}

export function setResolvedImgNoWait(imgEl, baseOrUrl, fallbackUrl){
  return setResolvedImg(imgEl, baseOrUrl, fallbackUrl);
}
