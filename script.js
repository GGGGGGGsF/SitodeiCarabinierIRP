
// Salvataggio richieste
function saveRequest(data){
 let req = JSON.parse(localStorage.getItem('richieste')||'[]');
 req.push(data);
 localStorage.setItem('richieste', JSON.stringify(req));
}

// Prenotazioni
document.addEventListener('DOMContentLoaded',()=>{
 const form=document.getElementById('concorsoForm');
 const orario=document.getElementById('orario');
 const data=document.getElementById('data');

 if(data){
   const now=new Date(); const max=new Date();
   max.setDate(now.getDate()+7);
   data.min=now.toISOString().split('T')[0];
   data.max=max.toISOString().split('T')[0];
 }

 if(orario){
   for(let h=8;h<=20;h++){
    for(let m=0;m<60;m+=15){
      let t=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
      orario.innerHTML += `<option value="${t}">${t}</option>`;
    }
   }
 }

 if(form){
  form.addEventListener('submit',(e)=>{
   e.preventDefault();
   const richiesta={
    nome:nome.value,
    discord:discord.value,
    giorno:data.value,
    orario:orario.value,
    stato:'attesa'
   };
   saveRequest(richiesta);

   // blocca 15 minuti successivi
   let booked=JSON.parse(localStorage.getItem('booked')||'[]');
   booked.push(orario.value);
   const p=orario.value.split(':');
   let d=new Date(); d.setHours(parseInt(p[0]),parseInt(p[1])+15);
   booked.push(`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`);
   localStorage.setItem('booked',JSON.stringify(booked));

   alert('Richiesta inviata correttamente.');
   location.reload();
  });
 }

 if(orario){
   let booked=JSON.parse(localStorage.getItem('booked')||'[]');
   [...orario.options].forEach(o=>{ if(booked.includes(o.value)) o.disabled=true;});
 }

 if(document.getElementById('listaRichieste')){
   const pwd=sessionStorage.getItem('cc_auth');
   if(pwd!=='ArmadeiCarabinieriITAIRP'){location.href='login.html'; return;}
   renderRichieste();
 }
});

function renderRichieste(){
 const box=document.getElementById('listaRichieste');
 const req=JSON.parse(localStorage.getItem('richieste')||'[]');
 box.innerHTML='';
 req.forEach((r,i)=>{
  box.innerHTML += `<div class="ticket ${r.stato}">
   <div class='stripe'></div>
   <div class='content'>
    <h3>${r.nome}</h3>
    <p><b>Discord:</b> ${r.discord}</p>
    <p><b>Data:</b> ${r.giorno} ${r.orario}</p>
    ${r.stato==='attesa'?`<button onclick="openClaim(${i})">Prendi in carico</button>`:`<p>Gestita da ${r.operatore} (${r.operatoreDiscord})</p>`}
   </div></div>`;
 });
}
function openClaim(i){
 document.getElementById('claimModal').style.display='flex';
 document.getElementById('claimIndex').value=i;
}
function confirmClaim(){
 let req=JSON.parse(localStorage.getItem('richieste')||'[]');
 let i=document.getElementById('claimIndex').value;
 req[i].stato='claim';
 req[i].operatore=document.getElementById('opNome').value;
 req[i].operatoreDiscord=document.getElementById('opDiscord').value;
 localStorage.setItem('richieste',JSON.stringify(req));
 document.getElementById('claimModal').style.display='none';
 renderRichieste();
}
