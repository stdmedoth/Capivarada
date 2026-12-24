// Fundamentos, parte 3. O formato está explicado em texto1.js.
export const PARTE3 = String.raw`
## Peões e planos | Saber o que fazer quando não há tática.
# Peão passado | criar uma futura dama.
= Caminho livre | Kg1 Pd5 / Kg8 Pa7 Ph7 -
**Passado** é o peão que nenhum peão adversário pode bloquear ou capturar até o fim. Quanto mais perto da promoção, mais forte.
? Para o peão de d5 ser passado, que colunas precisam estar sem peões inimigos à frente? | c, d e e | Só a d | Todas | As vizinhas também podem capturá-lo.
> Kd4 Pd5 Pa2 / Kg8 Pa7 Ph7 w | Kc5 | Leve o rei para escoltar o passado. | Peão passado com o rei ao lado é meio caminho até a dama.
# Peão isolado | jogar com ele e contra ele.
= Sem vizinhos | Pd4 Pa2 Pb2 Pf2 Pg2 Ph2 Kg1 / Kg8 Pe6 -
O **isolado** não tem peões nas colunas ao lado, então só peças podem defendê-lo. Em troca, ele dá espaço e colunas abertas.

Com ele: ataque. Contra ele: **bloqueie** a casa da frente e troque peças.
? Onde pôr uma peça contra o isolado de d4? | Em d5 | Em d1 | Em a8 | Na casa da frente, ele fica travado.
# Peões dobrados | julgar se são problema.
= Um atrás do outro | Pc3 Pc4 Kg1 / Kg8 -
Dois peões na mesma coluna não se protegem. Costumam ser fracos no final. No meio-jogo, porém, podem abrir uma coluna para a torre e controlar casas.
? O que você pode ganhar ao aceitar peões dobrados? | Uma coluna aberta e, às vezes, o par de bispos | Um peão extra | O roque de volta | Fraqueza em troca de atividade.
# Peão atrasado | reconhecer o que ficou para trás.
= Sem apoio | Pd3 Pc4 Pe4 Kg1 / Kg8 Rd8 -
O peão que ficou atrás dos vizinhos e não consegue avançar em segurança é **atrasado**. A casa na frente dele vira posto para o adversário.
? Qual a melhor casa para um cavalo contra um peão atrasado em d6? | d5 | a3 | h1 | Na frente dele, nenhum peão expulsa o cavalo.
# Corrente de peões | atacar pela base.
= Derrube o alicerce | Pe5 Pd4 Pc3 Kg1 / Pe6 Pd5 Kg8 -
Peões em diagonal se protegem em série. O da ponta é forte; o da **base** segura todos. É por ali que se ataca.
? A corrente branca é c3, d4 e e5. As pretas jogam c5. O que elas atacam? | A base em d4 | O rei | A ponta em e5 | Sem d4, o peão de e5 cai.
# Coluna aberta | dar trabalho às torres.
= A estrada das torres | Rd1 Kg1 / Kg8 Pa7 Pb7 -
Coluna sem peões é **aberta**. Torre em coluna aberta entra na sétima fila e come peões.
> Kg1 Ra1 Pa2 Pb2 Pf2 Pg2 / Kg8 Pa7 Pb7 Pf7 Pg7 w | Rd1,Re1,Rc1 | Ocupe uma coluna aberta. | Quem chega primeiro manda.
> Kg1 Rd1 Pf2 Pg2 / Kf8 Pa7 Pb7 Pg7 w | Rd7 | Entre na sétima fila. | A torre ataca os peões por trás.
# Dobrar as torres | dominar uma coluna.
= Uma atrás da outra | Rd1 Rd2 Kg1 / Kg8 -
Duas torres na mesma coluna expulsam quase qualquer defensor. Com a dama atrás, fica ainda melhor.
> Kg1 Rd2 Ra1 Pf2 Pg2 / Kg8 Rf8 Pg7 Ph7 w | Rad1 | Dobre as torres na coluna d. | A de trás protege a da frente.
# Posto avançado | achar a casa ideal do cavalo.
= Ninguém expulsa | Nd5 Pe4 Kg1 / Kg8 Pd6 Pf7 -
**Posto** é uma casa no campo adversário protegida por um peão seu e que nenhum peão dele consegue atacar. Cavalo ali vale mais que torre.
> Kg1 Nc3 Pe4 / Kg8 Pd6 Pf7 w | Nd5 | Leve o cavalo ao posto. | Não há peões em c nem em e para expulsá-lo.
# Bispo bom e bispo ruim | avaliar os bispos.
= De que cor são os seus peões? | Bd2 Pd4 Pe3 Pc3 Kg1 / Kg8 -
Se seus peões estão em casas da **mesma cor** do seu bispo, eles o prendem: é o bispo ruim. Troque-o ou tire-o da corrente.
? Seus peões estão em casas claras. Que bispo você prefere manter? | O de casas escuras | O de casas claras | Nenhum | Ele não esbarra nos próprios peões.
# Par de bispos | usar dois bispos juntos.
= As duas cores | Bd3 Be3 Kg1 / Kg8 Nf6 Nd7 -
Dois bispos cobrem o tabuleiro inteiro em posições abertas. Abra o jogo se você os tem; feche se tem os cavalos.
? Você tem os dois bispos. Que posição procurar? | Aberta, com poucos peões no centro | Fechada | Sem diagonais livres | Diagonal livre é vida para o bispo.
# Pior peça primeiro | melhorar a posição sem tática.
= Quando não há nada forçado
Pergunte: **qual é a minha peça que menos joga?** Leve-a para uma casa melhor. Repita. Esse plano simples ganha muitas partidas.
? Sua torre está em a1 atrás do peão e tudo mais está ativo. O que fazer? | Trazer a torre para o jogo | Avançar o rei | Mexer a dama de novo | A peça parada é a que mais tem a ganhar.
# Trocar ou não trocar | decidir trocas com critério.
= Quem está na frente troca peças
Com **vantagem** de material, troque **peças**: o final fica mais simples. Com **desvantagem**, troque **peões** e mantenha peças para complicar.
? Você tem um cavalo a mais. O adversário oferece trocar damas. Aceita? | Sim | Não | Só se der xeque | Menos peças, menos risco.
? E com menos material? | Evitar trocas de peças | Trocar tudo | Trocar só as damas | Complicação é sua amiga.
# Espaço | aproveitar ter mais terreno.
= Quem tem espaço evita trocas | Pe5 Pd4 Pc3 Kg1 / Kg8 Pe6 Pd5 -
Peões avançados tiram casas do outro. As peças dele se atrapalham. Se você está apertado, **troque** peças; se tem espaço, não.
? Sua posição está apertada. O que ajuda? | Trocar algumas peças | Evitar trocas | Avançar os peões do rei | Menos peças, menos aperto.
# Atacar o rei | juntar peças antes de sacrificar.
= Conte quem participa | Qh5 Bd3 Ng5 Kg1 / Kg8 Rf8 Pf7 Pg7 Ph7 -
Um ataque precisa de **mais atacantes que defensores**. Duas peças raramente bastam; três costumam ser suficientes.
> Kg1 Qh5 Bd3 Ng5 / Kg8 Rf8 Pf7 Pg7 Ph7 w | # | Termine o ataque. | Qxh7#: cavalo e bispo apoiam.
? O ataque só tem a dama. O que fazer? | Trazer mais uma peça | Sacrificar já | Trocar damas | Dama sozinha dá xeque, não dá mate.
t m2:1
## Defender uma posição difícil | Resistir e virar partidas que pareciam perdidas.
# Calma sob ataque | separar ameaça de susto.
= Ameaça de verdade ou só barulho?
Peças perto do seu rei assustam. Antes de reagir, pergunte: **se eu passar a vez, o que ele faz?** Se não houver nada, você tem um lance livre para melhorar.
? Ele pôs a dama perto do seu rei, sem xeque nem ameaça de mate. O melhor é: | Conferir a ameaça e seguir seu plano se não houver | Fugir com o rei na hora | Oferecer empate | Defender o que não está atacado é perder tempo.
# Trocar os atacantes | desmontar um ataque.
= Cada troca alivia | Kg1 Qd2 / Kg8 Qg4 -
Ataque precisa de peças. **Troque** as que estão perto do seu rei, começando pela dama.
> Kg1 Qe2 Rf1 Pf2 Pg2 Ph2 / Kg8 Qg4 Rf8 Pf7 Pg7 Ph7 w | Qxg4 | Alivie a pressão trocando. | Sem damas, o ataque acaba.
# Contra-ataque no centro | responder a um ataque de lado.
= Golpe no meio | Ke1 Pe4 Pd4 / Kg8 -
A resposta clássica a um ataque na **ala** é abrir o **centro**. As peças dele estão longe, e o rei dele também fica exposto.
? Ele avança g4 e h4 contra o seu rei. O centro ainda pode abrir. O que procurar? | Um lance de peão no centro | Um lance de rei | Copiar o ataque | Ataque de ala exige centro fechado.
# Devolver material | usar o que você ganhou.
= Nem tudo é para guardar
Você ganhou uma peça, e ele ganhou um ataque. Às vezes **devolver** parte do material mata o ataque e deixa você com vantagem segura.
? Você tem uma torre a mais e está sob ataque. Uma boa ideia é: | Dar a torre por uma peça atacante e continuar na frente | Segurar tudo a qualquer custo | Desistir | O que sobra ainda ganha.
# Sacrifício em h7 | reconhecer o presente grego.
= Bispo toma e o rei sai | Bd3 Nf3 Qd1 Kg1 / Kg8 Rf8 Ph7 Pg7 Pf7 -
O golpe mais famoso contra o roque: **Bxh7+**, depois **Ng5+** e dama em **h5**. Ele funciona quando nenhum cavalo preto defende h7 de f6 ou f8.
? Qual peça preta costuma impedir esse sacrifício? | O cavalo em f6 | A torre em a8 | O peão de a7 | Ele cobre h7 e h5.
> Ke1 Ra1 Rh1 Bc1 Bd3 Nc3 Nf3 Qd1 Pa2 Pb2 Pc2 Pd4 Pe5 Pf2 Pg2 Ph2 / Kg8 Ra8 Rf8 Qd8 Bc8 Nd7 Bb4 Pa7 Pb7 Pc7 Pd5 Pe6 Pf7 Pg7 Ph7 w | Bxh7+ | Comece o sacrifício. | Depois de Kxh7 vem Ng5+ e Qh5.
# Fortaleza | empatar com menos material.
= Um muro sem porta
**Fortaleza** é uma posição em que o lado pior não consegue avançar, mas o outro também não consegue entrar. Se você achar uma, só precisa ir e voltar com o rei.
? Você tem uma fortaleza. O que fazer? | Não mexer nos peões e repetir lances | Avançar tudo | Trocar a última peça | Qualquer mudança abre a porta.
# Impedir o plano dele | jogar pensando no outro.
= O que ele quer fazer daqui a três lances?
Um lance que **impede** o plano do adversário, sem pressa, vale tanto quanto um ataque. Petrosian foi campeão mundial jogando assim.
? O cavalo dele quer chegar a um posto em d4. O que fazer? | Controlar ou trocar quem vai para lá | Esperar ele chegar | Atacar outra ala e torcer | É mais fácil impedir do que expulsar.
## Primeiros finais | Ganhar o que está ganho e salvar o que dá para salvar.
# O rei no final | tirar o rei de casa.
= Agora ele é forte | Ke4 / Ke7 -
Sem damas, o rei deixa de ser alvo e vira **atacante**. No final, leve-o para o centro o quanto antes.
> Kg1 Pa2 Pf2 / Kg8 Pa7 Pf7 w | Kf1,Kg2 | Comece a trazer o rei. | Quem chega primeiro ao centro manda.
? No final de peões, qual costuma ser a melhor peça? | O rei ativo | O peão da torre | Nenhuma | Ele ataca e defende ao mesmo tempo.
# A regra do quadrado | saber se o rei alcança o peão.
= Desenhe um quadrado | Pb4 Kh1 / Kg4 -
Faça um quadrado do peão até a última fila. Se o rei adversário **está dentro ou entra** no lance dele, ele alcança o peão.
? Peão branco em b5, rei preto em f5, pretas jogam. Ele alcança? | Sim, entra no quadrado com Ke6 | Não | Só com ajuda | O quadrado vai de b5 a e8. @ Pb5 Kh1 / Kf5 b
# Oposição | ganhar a corrida dos reis.
= Frente a frente | Kd4 / Kd6 -
Reis na mesma linha, com **uma casa** no meio. Quem **não** tem a vez tem a **oposição**: o outro precisa ceder.
> Ke4 Pe2 / Ke7 w | Ke5 | Tome a oposição. | Agora as pretas precisam sair da frente.
? Reis em e5 e e7, e as pretas jogam. De quem é a oposição? | Das brancas | Das pretas | De ninguém | Quem é obrigado a mover perdeu.
# Rei na frente do peão | promover com ajuda.
= O rei abre caminho | Ke6 Pe5 / Ke8 -
O erro comum é empurrar o peão. Leve o **rei à frente** dele, ganhe a oposição, e só então avance.
> Kd6 Pd5 / Kd8 w | Kc6,Ke6 | Abra caminho para o peão. | Com o rei na sexta, a vitória é certa.
? O que evitar com rei e peão contra rei? | Avançar o peão antes do rei | Usar o rei | Tomar a oposição | O peão na frente acaba em afogamento.
# Mate de dama e rei | dar o mate básico.
= A caixa | Kc3 Qe5 / Kd1 -
Com a dama, **encolha a caixa** do rei: fique a um salto de cavalo dele. Quando ele chegar à borda, traga seu rei e dê mate.

Cuidado com o afogamento na borda.
> Kc3 Qe2 / Kc1 w | # | Mate em um. | Com o rei em c3, b2 e d2 estão cobertas.
> Kf6 Qb7 / Kg8 w | Qg7+ | Mate. | Dama protegida pelo rei.
# Mate de torre e rei | dar o mate com uma torre.
= Corte e aproxime | Ke4 Rd5 / Kc6 -
A torre **corta** o rei em uma fila ou coluna. Seu rei chega, os dois ficam frente a frente, e um xeque o empurra um passo para trás.
> Kd6 Rh1 / Kd8 w | # | Mate em um. | Oposição mais xeque na borda.
? A torre foi atacada pelo rei adversário. O que fazer? | Levá-la para o outro lado, na mesma linha | Trocar | Dar xeque | O corte continua e ela fica segura.
# Torre atrás do passado | posicionar a torre certa.
= Sempre atrás | Pa5 Ra1 Kg1 / Kg8 -
Torre **atrás** do peão passado, seu ou dele. Atrás do seu, ela empurra. Atrás do dele, ela segura.
> Kg1 Rh5 Pa5 / Kg8 Rb7 w | Rh1,Rh4 | Prepare a torre para ir atrás do peão. | A caminho de a1 ou a4.
? Por que a torre na frente do próprio passado é ruim? | Ela perde casas a cada avanço | Ela protege demais | Ela dá xeque | O peão empurra a própria torre.
# Bispos de cores opostas | saber quando empata.
= Cada um no seu mundo | Bd3 Pe5 Ke4 / Bd4 Ke7 -
Com um bispo de cada cor, quem defende põe o rei e o bispo na cor que o outro não alcança. Um ou dois peões a mais podem não bastar.
? Você está um peão a menos. Que final tentar? | Bispos de cores opostas | Peões puros | Dama contra dama | É o mais fácil de segurar.
# Peões ligados e distantes | criar um passado de longe.
= Isca | Pa4 Kd4 Pf3 / Kd6 Pf5 -
Um passado **longe** dos outros peões puxa o rei adversário. Enquanto ele vai buscá-lo, o seu rei come do outro lado.
? Para que serve o passado distante? | Para tirar o rei adversário do lugar | Só para promover | Para defender o rei | Ele é isca, mesmo quando não promove.
# Não desistir cedo | defender finais piores.
= Metade dos pontos está aqui
Muito final perdido vira empate porque o outro lado se apressa. Procure: rei ativo, troca de peões, xeques por trás e **afogamento**.
? Você tem rei e peão contra rei, dama e peões dele. O que ainda pode salvar? | Um afogamento | Nada | Promover um cavalo | Quando sobra só o rei, o outro lado se distrai.
## Pensar durante a partida | Jogar tão bem quanto você sabe.
# A rotina de cada lance | ter um processo fixo.
= Quatro passos
- **O que ele quer?** Leia o último lance.
- **Xeques, capturas, ameaças**, seus e dele.
- **Escolha** dois ou três candidatos e calcule.
- **Confira** antes de soltar: isso perde algo em um lance?
? Qual passo evita a maioria das capivaradas? | Conferir antes de soltar a peça | Decorar mais aberturas | Jogar mais rápido | Dez segundos valem a partida.
# Lances candidatos | comparar em vez de aceitar o primeiro.
= Achou um bom? Procure um melhor
Liste dois ou três lances **antes** de calcular fundo. Assim você não gasta cinco minutos no lance errado.
t quieto:2
# Calcular uma linha | ver três lances à frente.
= Eu, ele, eu
Comece pelo mais forçado. Imagine o lance dele que **mais incomoda**, não o que você gostaria que ele jogasse. Pare quando a posição ficar calma e avalie.
t m2:2
# Capivarada: por que acontece | reconhecer os momentos de risco.
= Quando o erro aparece
A maioria dos erros graves vem em quatro momentos:

- logo **depois de ganhar** material;
- quando você está **atacando** e esquece a defesa;
- com **pouco tempo**;
- no **terceiro jogo seguido**, cansado.
? Você acabou de ganhar uma dama. O que fazer no próximo lance? | Dobrar a atenção | Relaxar | Jogar rápido | É aí que o contragolpe aparece.
# Tempo no relógio | dividir bem os minutos.
= Gaste onde dói
Jogue rápido o que já conhece e pare nos **momentos críticos**: quando há captura possível, quando o centro vai abrir, quando você não entendeu o lance dele.
? Em que lance vale gastar mais tempo? | Quando a posição muda de caráter | No primeiro | Em toda recaptura óbvia | Uma decisão estrutural não tem volta.
# Vantagem de material | ganhar partidas ganhas.
= Simplifique
Está na frente? Então:

- **troque peças**, não peões;
- **tire** o contrajogo antes de atacar;
- não procure o lance bonito, procure o **seguro**.
> Kg1 Qd2 Rd1 Pf2 Pg2 Ph2 / Kg8 Qd8 Pf7 Pg7 Ph7 w | Qxd8+ | Simplifique com ganho. | Depois de Qxd8 é mate ou torre a mais.
# Desvantagem | complicar quando está perdendo.
= Crie problemas
Está atrás? Mantenha peças no tabuleiro, busque atividade e force o outro a achar lances difíceis. Não troque damas sem motivo.
? Você está uma torre a menos. O que tentar? | Atacar o rei ou buscar perpétuo | Trocar damas | Trocar todos os peões e peças | Só a atividade compensa.
# Analisar as próprias partidas | aprender com cada jogo.
= O professor mais barato
Depois de jogar, ache o **momento em que a avaliação virou** e responda com suas palavras: o que eu não vi? Só depois olhe a engine.

Aqui no app, cada erro grave seu pode virar um exercício.
? Qual a melhor hora de ligar a engine na análise? | Depois de pensar por conta própria | Antes de tudo | Durante a partida | Pensar primeiro mostra onde seu raciocínio falhou.
# O que estudar no seu nível | gastar bem o tempo de treino.
= Prioridades
Até 1200, quase tudo se decide em **peças soltas e mates simples**. Tática todo dia, finais básicos e duas aberturas bastam.

Entre 1200 e 1600, some **planos de meio-jogo** e finais de torre.
? Com pouco tempo, o que rende mais até 1200? | Tática e não perder peças | Decorar vinte lances de abertura | Finais de dama | É o que decide as partidas dessa faixa.
# Formatura | juntar tudo.
= Você já joga xadrez
Regras, mates, táticas, abertura, planos e finais. Agora é repetir com adversários de verdade e rever o que falhou.

Últimas posições, sem dica nenhuma.
t m1:1
t garfo:1
t solta:1
t m2:1
`
