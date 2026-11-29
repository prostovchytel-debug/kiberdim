export function inviteLink(page,code){
 if(!/^\d{6}$/.test(String(code)))throw new Error('Невірний код сеансу');
 const url=new URL(page);url.search='';url.hash='';url.searchParams.set('pin',String(code));return url.href;
}
export function inviteQR(url,factory){
 if(!factory)return '<p>QR-код недоступний. Скористайтеся посиланням або кодом гри.</p>';
 const qr=factory(0,'M');qr.addData(url);qr.make();
 return '<div class="session-qr-image">'+qr.createSvgTag({cellSize:6,margin:24,alt:'QR-код для приєднання до гри'})+'</div>';
}
