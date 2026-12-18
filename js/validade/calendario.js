const MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

export function dataBR(iso) {
  return iso ? iso.split('-').reverse().join('/') : '';
}

export function isoDaBR(valor) {
  const digitos=valor.replace(/\D/g,'').slice(0,8);
  if(digitos.length!==8)return '';
  return `${digitos.slice(4,8)}-${digitos.slice(2,4)}-${digitos.slice(0,2)}`;
}

export function ligarCalendario(campoTexto, botao, painel) {
  let exibido=new Date();
  const hoje=new Date();

  function renderizar() {
    const ano=exibido.getFullYear(), mes=exibido.getMonth();
    const primeiro=new Date(ano,mes,1).getDay();
    const total=new Date(ano,mes+1,0).getDate();
    const atual=campoTexto.value ? isoDaBR(campoTexto.value) : '';
    painel.innerHTML=`<div class="calendario-topo"><button type="button" data-mover="-1">‹</button><span class="calendario-mes">${MESES[mes]} ${ano}</span><button type="button" data-mover="1">›</button></div><div class="calendario-dias">${Array.from({length:primeiro},()=>'<span></span>').join('')}${Array.from({length:total},(_,i)=>{const dia=i+1;const iso=`${ano}-${String(mes+1).padStart(2,'0')}-${String(dia).padStart(2,'0')}`;return `<button type="button" data-dia="${iso}" class="${iso===atual?'selecionado':''}">${dia}</button>`}).join('')}</div>`;
  }

  botao.addEventListener('click',()=>{
    const iso=isoDaBR(campoTexto.value);
    if(iso){const [a,m,d]=iso.split('-').map(Number);exibido=new Date(a,m-1,d)}
    else exibido=new Date(hoje.getFullYear(),hoje.getMonth(),hoje.getDate());
    renderizar();painel.hidden=!painel.hidden;
  });
  painel.addEventListener('click',(evento)=>{
    const mover=evento.target.dataset.mover;
    if(mover!==undefined){exibido=new Date(exibido.getFullYear(),exibido.getMonth()+Number(mover),1);renderizar();return}
    const dia=evento.target.dataset.dia;
    if(dia){campoTexto.value=dataBR(dia);painel.hidden=true;campoTexto.dispatchEvent(new Event('input',{bubbles:true}))}
  });
  campoTexto.addEventListener('input',()=>{renderizar()});
}
