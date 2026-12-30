# id|nombre|det|precio|cm|tienda|cod o liga
T='''uno-toy-story|UNO de Toy Story 5|Juego de cartas|149|14|P|45359965
monopoly-deal|Monopoly Deal|Juego de cartas de Hasbro|119|13|P|45628734
lego-shrek|LEGO de Shrek|Minifigura sorpresa|119|12|P|45698836
lego-hamster|LEGO Hámster|Creator 3 en 1|229|15|P|45127866
hot-wheels-audi|Hot Wheels Audi Quattro|Premium, edición Forza|209|16|P|45628704
taco-gato|Taco Gato Cabra Queso Pizza|Juego de cartas|185|14|P|44558312
rummy|Rummy Fotorama|Juego de mesa|239|27|P|44325617
rompecabezas-pokemon|Rompecabezas de Pokémon|Lenticular, con efecto 3D|199|25|P|45383004
salsa-macha|Salsa macha La Comandanta|De higo y piloncillo, 225 gramos|179|11|P|44851199
jenga|Jenga|El clásico juego de la torre|359|28|P|44784222
funko-venom|Funko Pop de Venom|De Spider-Man|349|16|P|45690027
turista-harry-potter|Turista Harry Potter|Juego de mesa Fotorama|399|27|P|45628771
chocolates-lindt|Chocolates Lindt Lindor|Surtidos, 288 gramos|445|22|P|42458396
muneca-elsa|Muñeca Elsa de Frozen|De Disney|549|32|P|44873178
lego-rayo-mcqueen|LEGO Rayo McQueen|Speed Champions|679|14|P|45127902
mochila-one-piece|Mochila de One Piece|Escolar|1019|42|P|45351140
termo-stanley|Termo Stanley Quencher|Rosa, de 1.18 litros|1199|31|P|44540381
balon-trionda|Balón Adidas Trionda|Del Mundial 2026, versión League|1199|22|P|44978337
lego-camioneta-playa|LEGO Camioneta de playa|Creator 3 en 1|1299|19|P|43089400
lego-orquidea|LEGO Orquídea|Colección botánica|1299|39|P|42489846
peluche-stitch|Stitch electrónico|Peluche que cambia de ánimo|1399|30|P|44688487
lego-game-boy|LEGO Game Boy|De Nintendo|1499|26|P|44966436
hot-wheels-garage|Garaje Hot Wheels|Ultimate Garage de City|2690|80|P|43444544
reloj-g-shock|Reloj Casio G-Shock|Rojo|2799|12|P|40283310
camara-instax|Cámara Instax Mini 13|Azul, imprime al instante|2799|12|P|45870878
lego-catrina|LEGO Catrina|Para armar y exhibir|2999|40|P|45592772
olla-chefman|Olla eléctrica Chefman|De presión, 5.6 litros|3099|32|P|44595861
nespresso-vertuo|Cafetera Nespresso Vertuo Pop|Amarilla|3290|25|P|43394546
vajilla|Vajilla Royal Porcelain|De 20 piezas|3899|24|P|16739033
tostador-smeg|Tostador Smeg|Azul pastel, para 2 rebanadas|5090|20|P|37250600
lego-nintendo|LEGO Nintendo NES|Consola con su televisión|6499|30|P|41492438
silla-alta-bebe|Silla alta para bebé|Giratoria, beige|7049|100|P|45438070
guitarra-fender|Guitarra Squier by Fender|Stratocaster roja|7999|98|P|45080940
telescopio|Telescopio Celestron|AstroMaster 70 AZ|9779|125|P|45378771
secadora-dyson|Secadora Dyson Supersonic|Modelo Nural|9999|26|P|45286323
sillon-reclinable|Sillón reclinable|Violanti, gris|9990|105|P|45276639
batidora-kitchenaid|Batidora KitchenAid Artisan|De pedestal, rosa|12899|36|P|42258919
teclado-yamaha|Teclado Yamaha|PSR-E483, de 61 teclas|14323|30|P|45315667
caminadora|Caminadora NordicTrack|Serie T5|14995|140|P|45359982
bicicleta-turbo|Bicicleta Turbo|De montaña, rodada 29|16999|105|P|45763911
iphone-17|iPhone 17|Lavanda, de 256 gigas|21999|15|P|45003891
lavavajillas-lg|Lavavajillas LG|QuadWash, 14 servicios|22999|85|P|43395652
asador-weber|Asador Weber Genesis|De gas, de acero|29999|120|P|44597636
beats-studio-pro|Audífonos Beats Studio Pro|Color arenisca|6799|19|P|43469886
beats-flex|Audífonos Beats Flex|Inalámbricos, amarillos|1299|16|P|41536849
colgate|Pasta dental Colgate|Triple Acción, 150 mililitros|108|20|F|https://www.fahorro.com/crema-dental-colgate-triple-accion-150-ml.html
desodorante-axe|Desodorante Axe Apollo|En aerosol, 150 mililitros|100|17|F|
vaselina|Vaselina Vaseline|Frasco de 85 gramos|120|7|F|
toallitas-kleenbebe|Toallitas KleenBebé|Suavelastic, 100 piezas|55|11|F|
shampoo-mennen|Shampoo Mennen para bebé|Lavanda y avena, 700 mililitros|113|22|D|
kleenex|Pañuelos Kleenex|Caja con 180|59.90|11|S|
listerine|Enjuague Listerine|Cool Mint, 500 mililitros|144|20|F|'''
R=[l.split('|') for l in T.split('\n')]
