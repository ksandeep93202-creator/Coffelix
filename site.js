const dialog = document.querySelector('dialog');
const basket = document.querySelector('#basket');
const items = document.querySelector('#items');
const key = new URL('.',location.href).pathname+'coffelix-cart';
let cart = [];
try { cart = JSON.parse(localStorage.getItem(key)) || []; } catch {}
function render(){
  items.replaceChildren();
  const totals = new Map();
  let count = 0;
  for(const item of cart){
    count += item.qty;
    const subtotal = item.qty * item.cents;
    totals.set(item.unit,(totals.get(item.unit)||0)+subtotal);
    const row = document.createElement('p');
    row.textContent = item.name+' × '+item.qty+' · '+item.unit+(subtotal/100).toFixed(2);
    for(const delta of [-1,1]){
      const button = document.createElement('button');
      button.textContent = delta===1?'+':'−';
      button.setAttribute('aria-label',(delta===1?'Add one ':'Remove one ')+item.name);
      button.onclick = ()=>{
        item.qty += delta;
        cart = cart.filter(entry=>entry.qty>0);
        render();
      };
      row.append(button);
    }
    items.append(row);
  }
  if(!count) items.textContent='Your cart is empty.';
  for(const [unit,total] of totals){
    const line = document.createElement('h3');
    line.textContent='Total '+unit+(total/100).toFixed(2);
    items.append(line);
  }
  basket.textContent='Cart ('+count+')';
  try {localStorage.setItem(key,JSON.stringify(cart));} catch {}
}
basket.onclick=()=>dialog.showModal();
document.querySelector('#close').onclick=()=>dialog.close();
document.querySelectorAll('.grid > div').forEach(card=>{
  const name=card.querySelector('h3,.textt').textContent.trim();
  card.querySelector('img').alt=name;
  const price=card.querySelector('.price').textContent.trim();
  const unit=price[0], cents=Math.round(Number(price.slice(1))*100);
  card.querySelector('button').onclick=()=>{
    const match=cart.find(entry=>entry.name===name && entry.unit===unit && entry.cents===cents);
    if(match) match.qty++;
    else cart.push({name,unit,cents,qty:1});
    render();
    basket.classList.add("bump");
    dialog.showModal();
  };
});
render();
const form=document.querySelector('form');
if(form) form.onsubmit=event=>{
  event.preventDefault();
  const passwords=form.querySelectorAll('[type=password]');
  form.querySelector('[role=status]').textContent= passwords.length===2 && passwords[0].value!==passwords[1].value?
    'Passwords do not match.':'Demo complete. No account data was saved or sent.';
};

// Play each reveal once. Content stays visible without animation support.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    let delay = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.style.setProperty('--delay', Math.min(delay, 270) + 'ms');
      entry.target.classList.add('reveal');
      observer.unobserve(entry.target);
      delay += 90;
    }
  }, {threshold: 0.06});
  document.querySelectorAll('.about > *, #drinks h2, #drinks > p, .grid > div')
    .forEach(element => observer.observe(element));
}
basket.addEventListener('animationend', () => basket.classList.remove('bump'));
