'use strict';
(() => {
  const field=$('.panorama');
  if (field) {
    const pins=all('.pinpoint'), notes=all('.callout');
    function show(pin){
      pins.forEach((button,i)=>{
        const visible=button===pin;
        button.setAttribute('aria-expanded',String(visible));
        notes[i].hidden=!visible;
        if(visible) {
          animate(notes[i],{y:8,opacity:0,duration:.32,clearProps:'transform,opacity'});
          notes[i].querySelector('button').focus({preventScroll:true});
        }
      });
    }
    pins.forEach((pin,i)=>{
      pin.onclick=()=>show(pin.getAttribute('aria-expanded')==='false'?pin:null);
      notes[i].querySelector('button').onclick=()=>{show();pin.focus({preventScroll:true})};
      notes[i].querySelector('a').onclick=()=>show();
    });
    field.onkeydown=e=>{
      const pin=$('.pinpoint[aria-expanded=true]');
      if(e.key==='Escape'&&pin){show();pin.focus({preventScroll:true})}
    };
    document.addEventListener('click',e=>{if(!e.target.closest('.pinpoint,.callout')&&$('.pinpoint[aria-expanded=true]'))show()});
    const switches=all('[data-light]'), dusk=$('.dusk');
    let change=0;
    switches.forEach(b=>b.onclick=async()=>{
      const token=++change;
      const night=b.dataset.light==='night';
      if(night) {
        try{await dusk.decode()}catch{if(token===change)b.lastChild.textContent=' Повторить';return}
        if(token!==change)return;
        b.lastChild.textContent=' Вечер';
      }
      active(switches,b);
      document.body.classList.toggle('night',night);
    });
    animate('.bill>*',{opacity:.25,y:15,stagger:.08,clearProps:'opacity,transform'});
    animate('.exposure',{scale:1.055,duration:1.75,clearProps:'scale,transform'});
    animate(pins,{scale:.5,opacity:0,delay:.48,stagger:.08,clearProps:'scale,opacity,transform'});
  }
  const route=all('.route details'), photos=all('.route figure img');
  route.forEach((item,i)=>{
    item.querySelector('summary').addEventListener('click',e=>{
      if(item.open){e.preventDefault();return}
      route.forEach(other=>other.open=false);
      photos.forEach((img,j)=>img.hidden=i!==j);
      $('.route figcaption').textContent=photos[i].alt;
      animate(photos[i],{opacity:.35,y:8,duration:.45,clearProps:'opacity,transform'});
    });
  });
  let version=0;
  const rooms=all('[data-room]');
  rooms.forEach(b=>b.onclick=async()=>{
    const token=++version, image=new Image();
    image.src='assets/'+b.dataset.room+'.webp';
    image.alt=b.textContent;
    try{await image.decode()}catch{return}
    if(token!==version)return;
    active(rooms,b);
    $('.inside img').replaceWith(image);
    animate(image,{scale:1.04,opacity:.6,duration:.72,clearProps:'transform,opacity'});
  });
  if('IntersectionObserver' in window&&!motion.matches&&window.gsap){
    const observe=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting)return;
      observe.unobserve(target);
      animate(target,{y:20,opacity:.5,duration:.65,clearProps:'transform,opacity'});
    }),{threshold:.08});
    all('main h2,.card,.inside,.opener img,.diagram').forEach(node=>observe.observe(node));
  }
})();
