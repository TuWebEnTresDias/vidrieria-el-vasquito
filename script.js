'use strict';
const select=document.getElementById('service');
const form=document.getElementById('contact-form');
if(form&&select){
  const allowed=new Set([...select.options].map(option=>option.value).filter(Boolean));
  form.hidden=false;
  document.querySelectorAll('[data-service]').forEach(link=>link.addEventListener('click',()=>{
    const item=link.dataset.service;
    if(allowed.has(item))select.value=item;
  }));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!allowed.has(select.value))return;
    const note=document.getElementById('notes').value.trim().slice(0,400);
    const text='Hola, quisiera consultar a Vidriería El Vasquito por '+select.value+'.'+(note?' '+note:'');
    window.open('https://wa.me/5492994061748?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');
  });
}
