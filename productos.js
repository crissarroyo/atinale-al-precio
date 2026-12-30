/* Productos del juego. precio: el normal, no el de oferta. cm: alto real aproximado. base: qué tanto del ancho de la foto apoya en el pedestal. eje: dónde queda el centro de ese apoyo.
   Este archivo solo lo cargan la tele y quien dirige: a los celulares de los participantes nunca les llega el precio */
{const L='https://www.chedraui.com.mx/',C='Chedraui',M='2026-12';window.PRODUCTOS=[
 {id:'licuadora-oster-roja',nombre:'Licuadora Oster roja',det:'700 W, vaso de vidrio de 1.25 litros',precio:1915,cm:40,base:.47,liga:'licuadora-oster-roja-1-velocidad-700w-m004126-000-000-3296228/p'},
 {id:'tostador-oster',nombre:'Tostador Oster',det:'De acero, para 2 rebanadas',precio:715,cm:24,base:.47,liga:'tostador-oster-plata-tssttr500-013-3655120/p'},
 {id:'olla-presto',nombre:'Olla de presión Presto',det:'De aluminio, 6 litros',precio:1799,cm:24,base:.28,eje:.40,liga:'olla-presto-6-lt-aluminio-3068223/p'},
 {id:'detergente-roma',nombre:'Detergente Roma',det:'En polvo, bolsa de 5 kilos',precio:243,cm:42,base:.40,eje:.46,liga:'detergente-en-polvo-roma-multiusos-5kg-3063996/p'},
 {id:'nescafe-clasico',nombre:'Nescafé Clásico',det:'Café soluble, frasco de 200 gramos',precio:160,cm:19,base:.46,liga:'cafe-soluble-nescafe-clasico-200g-3018871/p'},
 {id:'zucaritas',nombre:'Zucaritas',det:'Caja familiar de 600 gramos',precio:94,cm:33,base:.49,liga:'cereal-kelloggs-zucaritas-600g-3756804/p'},
 {id:'galletas-marias',nombre:'Galletas Marías Gamesa',det:'Caja de 850 gramos',precio:94.5,cm:16,base:.49,liga:'galletas-gamesa-marias-850g-3131975/p'},
 {id:'papel-petalo',nombre:'Papel higiénico Pétalo',det:'Paquete de 6 rollos jumbo',precio:47.5,cm:21,base:.49,liga:'papel-higienico-petalo-ultra-jumbo-6-rollos-3524594/p'},
 {id:'freidora-tfal',nombre:'Freidora de aire T-fal Infrared',det:'Con ventana y 8 programas',precio:2745,cm:32,base:.48,liga:'fredirao-de-aire-t-fal-infrared-20-3897860/p'},
 {id:'bocina-partybox',nombre:'Bocina JBL PartyBox 320',det:'Portátil, 240 W, con luces',precio:14995,cm:67,base:.46,liga:'bocina-jbl-portatil-partybox-320-240w-negra-3836362/p'},
 {id:'detergente-persil',nombre:'Detergente Persil Colores Vivos',det:'En polvo, bolsa de 4.5 kilos',precio:155,cm:42,base:.49,liga:'detergente-en-polvo-persil-colores-vivos-45kg-3576400/p'},
 {id:'freidora-chefman',nombre:'Freidora de aire Chefman',det:'De acero, 7.5 litros',precio:1795,cm:33,base:.47,liga:'freidora-de-aire-chefman-75-l-3804744/p'},
].map(p=>({tienda:C,mes:M,foto:`productos/${p.id}.webp`,...p,liga:L+p.liga}))}
