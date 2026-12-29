'use strict';
const select=document.getElementById('service');
const form=document.getElementById('demo-form');
const result=document.getElementById('result');
document.querySelectorAll('[data-service]').forEach(link=>link.addEventListener('click',()=>{
 const item=link.dataset.service;
 if(Array.from(select.options).some(option=>option.value===item)) select.value=item;
 result.textContent='';
}));
form.addEventListener('submit',event=>{
 event.preventDefault();
 if(!form.reportValidity())return;
 result.textContent='Consulta de ejemplo preparada para '+select.value+'. No se envió ningún mensaje ni se guardaron tus datos.';
});
