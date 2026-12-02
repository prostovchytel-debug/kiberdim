import {slidesMarkup,mountSlides} from './kd-slides.js';
const url=new URL('./assets/kd-slides-demo.pdf',location.href).href;document.getElementById('demo').innerHTML=slidesMarkup({id:'demo',title:'KD Slides',url,ratio:'16/9'},{url},null);mountSlides(document,'');
