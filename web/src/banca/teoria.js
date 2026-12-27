// Afirmações de teoria. "+" é verdadeira, "-" é falsa. O app sorteia e mistura: "qual está certa?" e "qual está errada?".
export const TEORIA = `
# peao | o peão
+ O peão é a única peça que captura de um jeito e anda de outro.
+ Só no primeiro lance o peão pode andar duas casas.
+ Um peão bloqueado por outra peça à frente não pode avançar.
- O peão pode voltar uma casa se estiver ameaçado.
- O peão captura a peça que está bem à frente dele.
- O peão que já andou uma casa ainda pode andar duas no lance seguinte.
# subpromo | a subpromoção
+ Promover a cavalo pode dar um xeque que a dama não daria.
+ Promover a torre evita alguns afogamentos que a dama causaria.
+ É possível ter duas damas da mesma cor ao mesmo tempo.
- Só se pode promover a uma peça que já foi capturada.
- O peão promovido pode virar um segundo rei.
- Ao chegar à última fila, dá para deixar o peão como peão.
# insuf | o material insuficiente
+ Rei e bispo contra rei é empate na hora.
+ Rei e cavalo contra rei é empate na hora.
+ Rei e um peão contra rei ainda pode terminar em mate.
- Rei e torre contra rei é empate por falta de material.
- Rei e dois bispos de casas diferentes contra rei é sempre empate.
- Rei e dama contra rei é empate se o rei estiver no centro.
# repet | a repetição e os 50 lances
+ A posição repetida três vezes dá direito a pedir empate, mesmo que não seja em lances seguidos.
+ Na regra dos 50 lances, um lance de peão zera a contagem.
+ Na regra dos 50 lances, uma captura zera a contagem.
- Repetir um lance duas vezes já é empate.
- A regra dos 50 lances só vale quando restam apenas os reis.
- Na repetição, não importa de quem é a vez de jogar.
# perpetuo | o xeque perpétuo
+ É um recurso de quem está pior para salvar meio ponto.
+ Termina em empate por repetição ou por acordo.
+ A dama é a peça que mais costuma dar xeque perpétuo.
- Quem dá xeque perpétuo ganha a partida.
- Depois de dez xeques seguidos, o xeque passa a ser proibido.
- Só vale quando o rei está no canto.
# acordo | o empate por acordo e o relógio
+ Se o seu tempo acaba e o rival não tem material para dar mate, é empate.
+ O empate por acordo precisa do aceite dos dois.
+ O certo é propor empate depois de fazer o seu lance.
- Se o seu tempo acaba, você perde mesmo que o rival só tenha o rei.
- Quem tem mais peças pode impor o empate.
- Dá para propor empate a cada segundo, e o rival precisa responder.
# troca | as trocas
+ Trocar torre por bispo ou cavalo faz perder a qualidade.
+ Com vantagem de material, trocar peças costuma ajudar.
+ Antes de trocar, conte quem fica com a última captura.
- Trocar um bispo por dois peões é sempre lucro.
- Quem está com peças a menos deve trocar tudo.
- Uma troca de peças de mesmo valor nunca muda a avaliação.
# defesadupla | responder a uma ameaça com outra ameaça
+ Um xeque no meio da sequência pode dar o tempo que faltava para salvar a peça.
+ Contra-atacar a dama só serve se a sua peça valer o risco.
+ Defender e ameaçar no mesmo lance é melhor que só defender.
- Se há uma ameaça, o único jeito é recuar a peça.
- Contra-atacar sempre funciona, mesmo que o rival capture com xeque.
- Dá para ignorar a ameaça quando a peça vale menos que 5 pontos.
# respiro | o respiro do rei
+ Abrir uma casa com um peão do roque evita o mate do corredor.
+ O melhor momento é quando não há nada mais urgente.
+ A casa aberta não ajuda se um bispo inimigo a controla.
- Os três peões do roque devem avançar logo na abertura.
- O respiro só serve quando já não há torres no tabuleiro.
- Mover o peão do bispo é sempre o respiro mais seguro.
# pastor | o mate do pastor e a defesa
+ O alvo é a casa f7, defendida só pelo rei.
+ Depois de Qh5, defender e5 com o cavalo em c6 é um bom lance.
+ Quem tenta o mate do pastor e falha costuma perder tempo com a dama.
- O mate do pastor não tem defesa depois de Bc4.
- A melhor resposta a Qh5 é mover o rei.
- O bispo em c4 dá o mate, e a dama só o protege.
# centro | o controle do centro
+ As casas centrais são e4, d4, e5 e d5.
+ Um cavalo no centro controla até oito casas.
+ Dá para controlar o centro com peças, sem pôr peões nele.
- Peões nas colunas a e h são o melhor jeito de controlar o centro.
- O centro só importa no final da partida.
- Um cavalo no canto controla tantas casas quanto no centro.
# desenvolver | o desenvolvimento
+ Desenvolver é tirar as peças da casa inicial e dar função a elas.
+ Desenvolver com ameaça ganha tempo.
+ Quem está à frente no desenvolvimento quer abrir a posição.
- Mover muitos peões conta como desenvolvimento.
- As torres devem sair antes dos cavalos.
- Quem está atrasado no desenvolvimento deve abrir o centro.
# rocar | o roque cedo
+ O roque tira o rei do centro e traz a torre para o jogo.
+ Com o centro aberto, demorar a rocar é perigoso.
+ Antes de rocar, veja se os peões daquele lado estão inteiros.
- O roque pode ser feito para fugir de um xeque.
- Depois do roque, o rei não pode mais ser atacado.
- O roque só vale depois do décimo lance.
# repetir | não mover a mesma peça duas vezes
+ Cada lance repetido na abertura é um lance a menos para outra peça.
+ Mover de novo é certo quando a peça está atacada ou ganha material.
+ Perder um tempo pesa mais em posições abertas.
- Mover o mesmo cavalo três vezes acelera o desenvolvimento.
- A regra proíbe mover a mesma peça duas vezes seguidas.
- Repetir peça só é ruim para as pretas.
# f7 | os pontos f7 e f2
+ No começo, f7 e f2 são defendidos só pelo rei.
+ Bispo em c4 e cavalo em g5 atacam juntos o ponto f7.
+ Depois do roque pequeno, a torre também defende essa casa.
- O ponto mais fraco das pretas no início é a casa d7.
- Capturar em f7 com o bispo é sempre bom.
- O peão de f7 é defendido pela dama desde o começo.
# damaespera | a saída da dama
+ A dama cedo no jogo vira alvo, e o rival se desenvolve atacando-a.
+ Na Escandinava, a dama sai cedo por causa de uma recaptura.
+ Uma captura segura de material pode justificar a dama cedo.
- A dama deve ser a primeira peça a sair.
- A dama só pode se mover depois do roque.
- Quem tira a dama primeiro sempre fica melhor.
# conectar | as torres conectadas
+ As torres se conectam quando não há peças entre elas na primeira fila.
+ Conectar as torres costuma marcar o fim da abertura.
+ Torres conectadas defendem uma à outra.
- Para conectar as torres, é preciso trocar as damas.
- Torres conectadas ficam presas no canto.
- As torres só se conectam na sétima fila.
# peoesab | os peões na abertura
+ Peões não voltam, então cada avanço cria uma mudança definitiva.
+ Avançar os peões do roque enfraquece o rei.
+ Um ou dois lances de peão no centro costumam bastar para começar.
- Quanto mais peões avançados, melhor a posição.
- Um peão dobrado perde a partida.
- Os peões da torre devem ser os primeiros a avançar.
# abfech | as aberturas abertas e fechadas
+ Depois de 1. e4 e5, o jogo costuma ser aberto e rápido.
+ Em posições fechadas, os cavalos costumam render mais.
+ Em posições abertas, os bispos costumam render mais.
- Aberturas fechadas são as que não permitem o roque.
- Em posição fechada, atraso no desenvolvimento perde na hora.
- 1. d4 leva sempre a uma posição aberta.
# sairlivro | a saída do livro
+ Quando o rival sai do livro, pergunte primeiro o que o lance dele ameaça.
+ Um lance fora do livro nem sempre é ruim.
+ Entender o plano ajuda mais que decorar a sequência.
- Todo lance fora do livro pode ser punido com um sacrifício.
- Se o rival sai do livro, o certo é repetir o lance decorado.
- Fora do livro, só o computador sabe jogar.
# armad | as armadilhas de abertura
+ A boa armadilha aparece em um lance que já é bom sozinho.
+ Antes de capturar um peão de graça, veja por que ele foi deixado.
+ Muitas armadilhas começam com uma peça que parecia cravada.
- Vale jogar um lance ruim se ele prepara uma armadilha.
- Armadilhas só funcionam contra as pretas.
- Se o rival oferece material, capturar é obrigatório.
# louco | o mate do louco
+ É o mate mais rápido que existe: as pretas ganham no segundo lance.
+ Acontece quando as brancas abrem a diagonal do próprio rei.
+ A dama dá o mate em h4.
- O mate do louco usa bispo e cavalo.
- O mate do louco leva quatro lances.
- Ele só acontece depois do roque.
# legal | o mate de Légal
+ O cavalo que parecia cravado se move e deixa a dama ser capturada.
+ O mate vem de peças menores: cavalos e bispo.
+ Se o rival não capturar a dama, o golpe costuma ao menos ganhar um peão.
- O mate de Légal precisa das duas torres.
- Ele funciona com qualquer cravada, sem conferir nada.
- A dama é quem dá o mate de Légal.
# arca | a armadilha da Arca de Noé
+ A vítima é o bispo branco da Ruy López, preso em b3.
+ As pretas avançam peões da ala da dama com ganho de tempo.
+ O bispo cai porque fica sem casas para fugir.
- A Arca de Noé prende a dama preta.
- Ela acontece na Defesa Francesa.
- O bispo é preso por dois cavalos.
# elefante | a armadilha do elefante
+ Aparece no Gambito da Dama Recusado.
+ As brancas tentam ganhar um peão confiando em uma cravada que não vale.
+ As pretas recuperam a dama com um xeque de bispo.
- As pretas perdem a dama de verdade nessa linha.
- Ela aparece na Siciliana.
- O golpe começa com o roque das pretas.
# laskeralbin | a armadilha de Lasker no Albin
+ Um peão preto avançado vira cavalo com xeque.
+ É um exemplo famoso de subpromoção na abertura.
+ Nasce no Contragambito Albin.
- O peão preto precisa virar dama para o golpe funcionar.
- Ela nasce na Abertura Italiana.
- As brancas caem nela por rocar cedo demais.
# englund | o Gambito Englund
+ As pretas respondem 1. d4 com e5.
+ A dama preta costuma sair cedo para b4.
+ Conhecendo a resposta certa, as brancas ficam melhor.
- É considerado a melhor resposta a 1. d4.
- Começa com 1. e4 d5.
- As pretas entregam um cavalo no segundo lance.
# vara | a armadilha da vara de pescar
+ Um cavalo em g4 é deixado como isca, protegido pelo peão de h5.
+ Capturar o cavalo abre a coluna h contra o rei rocado.
+ A torre e a dama pretas entram pela coluna h.
- O alvo da armadilha é o rei no centro.
- A isca é um bispo em c4.
- O golpe acontece na ala da dama.
# b5c6 | o xeque em b5 e o peão de c6
+ Depois do xeque em b5, tapar com o peão em c6 pode custar material se b7 estiver cravado ou sobrecarregado.
+ Antes de tapar um xeque, conte quem captura por último em c6.
+ Tapar com uma peça menor costuma ajudar o desenvolvimento.
- Todo xeque em b5 deve ser respondido movendo o rei.
- O peão em c6 nunca pode ser capturado.
- O xeque em b5 só existe na Siciliana.
# naocair | como não cair em armadilhas
+ Diante de um presente, procure os xeques do rival depois da captura.
+ Desenvolver peças com calma evita quase todas as armadilhas.
+ Se o lance do rival parece um erro, gaste mais tempo, e não menos.
- Decorar todas as armadilhas é o único jeito de evitá-las.
- Jogar mais rápido confunde quem arma a cilada.
- Peça de graça é sempre erro do rival.
# passado | o peão passado
+ É o peão sem peão inimigo à frente nem nas colunas vizinhas.
+ Sua força cresce quando as peças saem do tabuleiro.
+ A melhor peça para bloqueá-lo costuma ser o cavalo.
- Todo peão na sexta fila é passado.
- O peão passado vale menos no final.
- A dama é a melhor bloqueadora.
# isolado | o peão isolado
+ É o peão sem peões amigos nas colunas vizinhas.
+ Dá espaço e linhas abertas no meio-jogo, mas pesa no final.
+ A casa à frente dele é um bom posto para o rival.
- Quem tem o peão isolado deve trocar todas as peças.
- O peão isolado pode ser defendido por outro peão.
- Peão isolado é o que está na coluna da torre.
# dobrados | os peões dobrados
+ Dois peões na mesma coluna não se protegem.
+ Em troca deles, às vezes se ganha uma coluna aberta para a torre.
+ Costumam ser mais fracos no final.
- Peões dobrados perdem sempre.
- Peões dobrados só surgem por avanço, nunca por captura.
- Eles valem três pontos juntos.
# atrasado | o peão atrasado
+ É o que ficou para trás e não pode avançar com segurança.
+ Vira alvo em coluna semiaberta.
+ A casa à frente dele costuma ficar fraca.
- É o peão que ainda pode andar duas casas.
- É sempre o peão mais avançado.
- Não pode ser atacado por torres.
# corrente | a corrente de peões
+ O ponto de ataque clássico é a base da corrente.
+ A corrente aponta para o lado em que se tem mais espaço.
+ Os peões da corrente se protegem na diagonal.
- O melhor plano é atacar sempre a ponta da corrente.
- Uma corrente de peões abre as colunas.
- A base da corrente é o peão mais protegido.
# colaberta | a coluna aberta
+ Torres procuram colunas sem peões.
+ Dominar a coluna permite entrar na sétima ou na oitava fila.
+ Se as torres vão se trocar, quem domina a casa de entrada leva vantagem.
- A coluna aberta favorece mais os cavalos.
- Coluna aberta é a que só tem peões seus.
- Torres rendem mais atrás dos próprios peões parados.
# dobrartorres | dobrar as torres
+ Duas torres na mesma coluna somam forças em um ponto.
+ Pôr a torre na frente e a dama atrás também serve.
+ Dobrar só vale a pena se houver um alvo ou uma entrada.
- Torres dobradas não se defendem.
- Só se dobram torres na primeira fila.
- Dobrar as torres exige trocar os bispos.
# posto | o posto avançado
+ É uma casa no campo rival que nenhum peão dele pode atacar.
+ O cavalo é a peça que mais aproveita um posto avançado.
+ É melhor quando um peão seu protege a casa.
- Todo cavalo na quinta fila está em um posto avançado.
- A torre no canto é o melhor exemplo de posto avançado.
- Um posto perde o valor se houver peões seus por perto.
# bombispo | o bispo bom e o bispo ruim
+ O bispo ruim fica preso atrás dos próprios peões de mesma cor.
+ Trocar o bispo ruim por uma peça boa do rival é um bom plano.
+ Pôr os peões em casas da outra cor libera o bispo.
- O bispo ruim é o que está em casas pretas.
- Um bispo ruim não pode defender nada.
- Bispo bom é o que já deu xeque.
# parbispos | o par de bispos
+ Os dois bispos juntos cobrem casas das duas cores.
+ Rendem mais em posições abertas.
+ Quem tem o par costuma querer abrir linhas.
- O par de bispos vale menos que uma torre sozinha.
- Em posição travada, os bispos são melhores que os cavalos.
- O par só importa na abertura.
# piorpeca | melhorar a pior peça
+ Sem ataque à vista, melhorar a peça menos ativa é um bom plano.
+ Uma peça sem função é quase uma peça a menos.
+ A manobra pode levar vários lances se a posição for fechada.
- A pior peça deve ser sacrificada logo.
- O rei é sempre a pior peça.
- Só se melhora uma peça com xeque.
# trocarnao | decidir trocas
+ Com espaço a menos, trocar peças alivia.
+ Troque o defensor mais importante do rival.
+ Quem ataca o rei costuma evitar trocas que esfriam o jogo.
- Com vantagem de espaço, o ideal é trocar tudo.
- Trocar damas é bom sempre que se está atacando.
- Peça boa se troca antes da ruim.
# espaco | a vantagem de espaço
+ Mais espaço dá mais liberdade para manobrar.
+ Peões avançados demais podem virar alvo.
+ O lado apertado procura uma ruptura de peões.
- Espaço se mede pelo número de peças capturadas.
- Quem tem mais espaço deve trocar peças depressa.
- Espaço só existe na ala do rei.
# atacarrei | o ataque ao rei
+ Conte atacantes e defensores perto do rei antes de sacrificar.
+ Abrir linhas ajuda quem tem mais peças por perto.
+ Com roques opostos, avançar peões contra o rei é comum.
- Bastam a dama e a sorte para atacar.
- Quem ataca deve trocar as peças atacantes.
- Um ataque no flanco dispensa cuidado com o centro.
# calma | a calma sob ataque
+ Pergunte primeiro qual é a ameaça concreta.
+ Lances de defesa que também desenvolvem são os melhores.
+ Muitos ataques acabam se você defende o ponto principal.
- Sob ataque, o melhor é capturar tudo o que aparecer.
- Todo ataque ao rei termina em mate.
- Avançar os peões do roque sempre segura o ataque.
# trocaatac | trocar os atacantes
+ Cada atacante trocado enfraquece o ataque.
+ Trocar as damas costuma ser o maior alívio.
+ Vale devolver um peão para trocar a peça mais perigosa.
- Trocar os defensores também ajuda quem se defende.
- Trocar peças só serve para quem está ganhando.
- A troca de damas aumenta o ataque.
# contracentro | o contra-ataque no centro
+ A resposta clássica a um ataque no flanco é bater no centro.
+ Abrir o centro pega o rei do atacante mal protegido.
+ Funciona melhor quando as suas peças já estão prontas.
- Contra um ataque no flanco, o certo é atacar no outro flanco sempre.
- O centro fechado ajuda quem se defende a contra-atacar.
- O contra-ataque no centro exige ter mais peças.
# devolver | devolver material
+ Devolver material pode acabar com o ataque e deixar uma posição boa.
+ Quem ganhou uma peça pode dar um peão ou mais para se organizar.
+ O material a mais não serve se o rei leva mate.
- Quem ganha material nunca deve devolvê-lo.
- Devolver uma peça é o mesmo que abandonar.
- Só se devolve material no final.
# h7 | o sacrifício em h7
+ O bispo entra em h7 com xeque, seguido de cavalo em g5 e dama em h5.
+ Um defensor que chega a f6 ou h7 pode estragar o sacrifício.
+ Se o rei sobe para g6, é preciso calcular mais.
- O sacrifício funciona sempre que há um bispo em d3.
- A torre é a peça que dá o xeque em h7.
- O sacrifício em h7 dispensa o cavalo e a dama.
# fortaleza | a fortaleza
+ É uma posição em que o lado mais fraco não pode ser rompido.
+ Quem defende só precisa repetir lances seguros.
+ Bispo da cor errada com peão da torre é um exemplo conhecido.
- Uma fortaleza garante a vitória de quem defende.
- Só existe fortaleza com as damas no tabuleiro.
- Fortaleza é outro nome para o roque.
# profilaxia | impedir o plano do rival
+ Antes de seguir o seu plano, veja o que o rival quer fazer.
+ Um lance tranquilo pode tirar a melhor casa da peça rival.
+ Petrosian ficou famoso por esse estilo.
- Impedir o plano do rival é o mesmo que jogar pelo empate.
- Só vale para quem está perdendo.
- Exige trocar as damas.
# carlsbad | a estrutura Carlsbad
+ Surge na variante das trocas do Gambito da Dama.
+ As brancas fazem o ataque da minoria com b4 e b5.
+ O alvo costuma ser um peão fraco em c6.
- As pretas têm maioria na ala da dama e avançam nela.
- Ela nasce da Defesa Francesa.
- As brancas atacam com os peões de g e h por obrigação.
# corrfranc | a corrente da Francesa
+ As pretas atacam a base branca com c5.
+ O bispo de c8 costuma ser o bispo ruim das pretas.
+ As brancas têm mais espaço na ala do rei.
- As pretas devem atacar primeiro com a5 e h5.
- O peão branco de e5 é a base da corrente.
- O bispo de casas claras é a melhor peça das pretas.
# sicab | a Siciliana aberta
+ As pretas usam a coluna c semiaberta.
+ As brancas saem na frente no desenvolvimento.
+ As pretas ficam com um peão central a mais.
- As brancas ficam com dois peões centrais contra um.
- A coluna c é das brancas.
- Os dois lados sempre rocam para o mesmo lado.
+ As brancas costumam jogar d4 e trocar um peão central pelo peão c.
- As pretas ficam sem nenhum peão no centro.
# indiarei | o centro travado da Índia do Rei
+ Com o centro travado, cada lado ataca em uma ala.
+ As pretas costumam jogar f5 e avançar na ala do rei.
+ As brancas buscam c5 na ala da dama.
- As pretas atacam na ala da dama com b5 e a5 como plano principal.
- Com o centro travado, o jogo acaba em empate.
- As brancas devem abrir a ala do rei primeiro.
# iqp | o peão isolado em d4
+ Quem tem o peão busca atividade e o avanço d5.
+ Quem joga contra ele bloqueia em d5.
+ Trocar peças menores favorece quem joga contra o peão.
- Quem tem o peão deve buscar o final.
- O cavalo de quem defende rende mais em a5.
- O peão isolado em d4 fica protegido pelo de c3.
# opostos | os roques opostos
+ A velocidade do ataque vale mais que um peão.
+ Avançar peões contra o rei rival não enfraquece o seu.
+ Abrir uma coluna perto do rei rival é o objetivo.
- O melhor é defender primeiro e atacar só no final.
- Trocar as damas acelera o ataque.
- Os peões à frente do próprio rei devem avançar primeiro.
# reiativo | o rei ativo no final
+ No final, o rei vira uma peça de ataque.
+ Sem damas, levar o rei ao centro costuma ser bom.
+ Um rei ativo pode valer mais que um peão.
- O rei deve ficar atrás dos peões até o fim.
- No final, o rei vale menos que um cavalo.
- O rei só sai do roque para fugir de xeque.
# quadrado | a regra do quadrado
+ Serve para saber se o rei alcança um peão passado sem calcular lance a lance.
+ Se o rei entra no quadrado na vez dele, alcança o peão.
+ Um peão ainda na casa inicial conta como se estivesse uma casa à frente.
- A regra vale mesmo com peões no caminho do rei.
- O quadrado se mede do peão até o rei do mesmo lado.
- Se o rei está fora do quadrado por uma casa, ele sempre alcança o peão.
# oposicao | a oposição
+ Na oposição direta, há uma casa entre os reis e quem não precisa jogar leva vantagem.
+ Na oposição distante, o número de casas entre os reis é ímpar.
+ Um lance de peão de reserva pode ganhar a oposição.
- Tem a oposição quem está na vez de jogar.
- A oposição só vale com as torres no tabuleiro.
- Reis em casas vizinhas estão em oposição direta.
# chave | as casas-chave
+ Se o rei atacante chega a uma casa-chave, o peão promove.
+ Para um peão em e4, as casas-chave são d6, e6 e f6.
+ O rei deve ir à frente do peão, e não atrás dele.
- As casas-chave ficam atrás do peão.
- Com peão da torre, há seis casas-chave.
- Basta o peão avançar depressa para ganhar.
# ptorre | o peão da torre
+ Com só rei e peão da torre, o defensor empata se chega ao canto.
+ O atacante também empata se o próprio rei ficar preso à frente do peão.
+ O peão da torre tem menos casas-chave que os outros.
- O peão da torre é o mais fácil de promover.
- Com peão da torre, a oposição sempre ganha.
- O rei defensor deve ficar atrás do peão da torre.
# freeze | o congelamento de peões
+ Um peão pode travar dois se o que avança é capturado.
+ Quem congela ganha tempos no resto do tabuleiro.
+ O peão que chega primeiro à casa certa decide.
- Para congelar dois peões, é preciso ter dois peões.
- O congelamento só vale com damas.
- Peão congelado conta como peão passado.
# escape | escapar do congelamento
+ É preciso avançar antes de ser travado.
+ Um lance de atraso pode custar a partida.
+ Entregar um peão pode soltar o outro.
- Depois de travado, basta esperar que o rival solte.
- O rei nunca ajuda a soltar os peões.
- Avançar o peão de trás sempre resolve.
# zug | a zugzwang e a triangulação
+ Em zugzwang, qualquer lance piora a posição.
+ Triangular é gastar um lance a mais para passar a vez ao rival.
+ Só o rei que tem mais casas livres consegue triangular.
- Em zugzwang, o jogador pode passar a vez.
- A triangulação é feita com a torre.
- Zugzwang é o mesmo que afogamento.
# ruptura | a ruptura e o peão distante
+ A ruptura sacrifica peões para criar um passado.
+ O peão passado afastado desvia o rei rival.
+ Três peões contra três na quinta fila podem romper com o do meio.
- A ruptura só funciona com peões dobrados.
- O peão passado perto dos reis é o que mais desvia.
- Na ruptura, nunca se entrega um peão.
# mates | os mates básicos
+ Na escada, as torres se revezam e o rei perde uma fila por vez.
+ Com dama e rei, o cuidado principal é não afogar.
+ Com torre e rei, os dois precisam trabalhar juntos.
- Duas torres precisam do rei para dar mate.
- A dama sozinha dá mate no centro sem ajuda.
- Rei e torre só ganham se houver um peão.
# afog | evitar o afogamento
+ Antes de cada lance, veja se o rei rival tem casa para ir.
+ Dar xeque nunca causa afogamento.
+ Com vantagem grande, deixar um peão rival com lances ajuda a evitar o empate.
- Afogamento é vitória de quem deixou o rei sem lances.
- Só há afogamento com a dama.
- Se o rival ainda tem peão que anda, há afogamento.
# philidor | a defesa de Philidor
+ A torre defensora fica na sexta fila até o peão avançar.
+ Quando o peão chega à sexta, a torre dá xeques por trás.
+ O rei defensor fica à frente do peão.
- A torre defensora deve ficar atrás do próprio rei.
- A defesa serve para ganhar o final.
- O rei defensor deve se afastar do peão.
# lucena | a posição de Lucena
+ O rei atacante está à frente do peão na sétima, e o rival está cortado.
+ A ponte é feita com a torre na quarta fila.
+ A ponte protege o rei dos xeques.
- A posição de Lucena é empate.
- A torre faz a ponte na oitava fila.
- O peão de Lucena está na quarta fila.
# dxp | a dama contra o peão
+ Peão na sétima, nas colunas do bispo ou da torre, pode empatar.
+ A dama ganha tempo ao forçar o rei para a frente do peão.
+ Contra peão central na sétima, a dama costuma ganhar.
- A dama nunca ganha de um peão na sétima.
- O rei atacante não precisa se aproximar.
- Peão do cavalo na sétima empata sempre.
# bispoerr | o bispo da cor errada
+ Com peão da torre, o bispo precisa controlar a casa de promoção para ganhar.
+ O defensor empata levando o rei ao canto.
+ Ter um bispo a mais não basta nesse final.
- O bispo da cor errada dá mate sozinho.
- O defensor deve fugir do canto.
- Isso só acontece com peões centrais.
# material | que material dá mate
+ Bispo e cavalo dão mate, mas é difícil.
+ Dois cavalos não forçam o mate contra o rei sozinho.
+ Torre e rei dão mate no canto ou na borda.
- Um bispo e o rei dão mate com paciência.
- Dois bispos de mesma cor dão mate com facilidade.
- Um cavalo e o rei forçam o mate no canto.
# dxb | a dama contra o bispo
+ A dama ganha: ela cobre as casas da cor que o bispo não controla.
+ O rei atacante avança pelas casas que o bispo não ataca.
+ Um ataque duplo pode ganhar o bispo no caminho.
- O final é empate na teoria.
- O bispo defende todas as casas ao redor do rei.
- A dama deve se trocar pelo bispo logo.
# dxc | a dama contra o cavalo
+ A dama ganha, com cuidado para não levar garfo.
+ O cavalo longe do rei costuma cair em um ataque duplo.
+ O rei atacante ajuda a apertar.
- O final é empate, porque o cavalo sempre dá garfo.
- A dama deve ficar ao lado do cavalo.
- O defensor deve afastar o cavalo do rei.
# reifrente | o rei à frente do peão
+ Rei duas casas à frente do peão costuma ganhar sem depender da oposição.
+ O peão fica guardado como lance de reserva.
+ Com o rei na sexta fila à frente do peão, ganha de qualquer jeito, menos com peão da torre.
- O peão deve ir sempre na frente do rei.
- Rei ao lado do peão na quarta fila já garante a vitória.
- Com a oposição, o defensor perde.
# raposa | a raposa no galinheiro
+ Um peão passado longe atrai o rei rival.
+ Enquanto o rei busca o peão, o seu come os outros.
+ É um plano típico de final de peões.
- O plano é defender o peão passado até o fim.
- Só funciona com bispos no tabuleiro.
- O peão usado como isca deve ficar perto dos outros.
# bxp | o bispo contra o peão
+ O bispo segura o peão se controla uma casa no caminho dele.
+ Um bispo pode segurar um peão de longe.
+ O melhor resultado possível para quem tem só o bispo é o empate.
- O bispo pode ganhar esse final dando mate.
- O bispo precisa ficar colado no peão.
- Um bispo nunca segura um peão na sexta fila.
# cxp | o cavalo contra o peão
+ O peão da torre é o mais difícil para o cavalo.
+ O cavalo pode segurar um peão na sexta com ajuda de garfos.
+ Quem tem só o cavalo joga pelo empate.
- O peão central é o pior para o cavalo.
- O cavalo segura qualquer peão sozinho, sem exceção.
- O cavalo deve ficar longe do peão.
# txp | a torre contra o peão
+ A torre ganha se o rei dela chega a tempo.
+ Cortar o rei rival na quinta fila costuma decidir.
+ Se o rei e o peão estão avançados e juntos, pode dar empate.
- A torre nunca empata contra um peão.
- O melhor lugar da torre é na frente do próprio rei.
- O rei atacante deve ficar parado.
# dobrfinal | os peões dobrados contra o rei
+ O segundo peão serve como lance de reserva.
+ Quase sempre ganham, menos com peões da torre.
+ O peão de trás pode ganhar a oposição.
- Dois peões dobrados empatam sempre.
- O peão da frente deve ser entregue logo.
- Peões dobrados da torre ganham com facilidade.
# boc | os bispos de cores opostas
+ Mesmo com um ou dois peões a menos, é comum empatar.
+ O defensor monta um bloqueio em casas da cor do seu bispo.
+ Peões passados bem separados aumentam a chance de vitória.
- Quem tem um peão a mais ganha sempre.
- Os bispos podem se capturar a qualquer momento.
- Com damas no tabuleiro, eles também garantem o empate.
# corte | cortar o rei
+ A torre corta o rei em uma coluna ou fila.
+ Quanto mais longe do peão o rei fica, melhor para o atacante.
+ Rei cortado permite montar a posição de Lucena.
- Cortar o rei é dar xeques sem parar.
- O corte ajuda o defensor.
- Só o bispo pode cortar o rei.
# doispeoes | dois peões contra o rei
+ Peões ligados na sexta fila ganham sem ajuda do rei.
+ Peões separados podem se defender à distância.
+ Se o rei captura um, o outro avança.
- O rei sozinho sempre captura os dois.
- Peões ligados são mais fracos que isolados.
- Os dois peões precisam estar na mesma coluna.
# flanqueio | o flanqueio
+ O rei contorna o rival em vez de disputar a oposição de frente.
+ Serve para atacar um peão bloqueado por outro lado.
+ Costuma aparecer quando os peões estão travados.
- Flanqueio é avançar os peões da torre.
- O flanqueio é feito pela dama.
- Quem flanqueia perde a oposição e a partida.
# t2p | a torre contra dois peões ligados
+ Dois peões ligados na sexta fila costumam vencer a torre sozinha.
+ Antes disso, a torre segura melhor por trás.
+ O rei perto dos peões muda o resultado.
- A torre sempre ganha dos dois peões.
- Dois peões na quarta fila já vencem a torre.
- A distância do rei não importa.
# setima | a torre na sétima fila
+ Ela ataca peões que ainda não andaram.
+ Prende o rei rival na oitava fila.
+ Duas torres na sétima podem dar xeque perpétuo ou mate.
- A sétima fila só serve para defender.
- Torre na sétima vale menos que na primeira.
- A torre na sétima não pode ser atacada.
# bb | o mate com dois bispos
+ O mate é dado no canto.
+ Os bispos formam uma barreira de diagonais.
+ O rei precisa ajudar.
- O mate só sai no centro do tabuleiro.
- Os bispos precisam ser da mesma cor.
- O rei atacante deve ficar longe.
# atrastorre | a torre atrás do peão passado
+ A torre atrás do próprio peão ganha espaço a cada avanço.
+ Atrás do peão rival, ela limita a peça que o bloqueia.
+ A torre na frente do próprio peão perde mobilidade.
- O melhor lugar é na frente do peão.
- A torre atrás do peão impede que ele avance.
- A regra só vale com damas.
# naodesistir | não desistir cedo
+ Muitos finais perdidos se salvam por afogamento ou erro do rival.
+ Criar problemas práticos aumenta a chance de salvar a partida.
+ Rivais com pouco tempo erram mais.
- Com uma peça a menos, o resultado já está decidido.
- Quem está pior deve jogar mais rápido.
- Abandonar cedo ajuda a aprender finais.
# rotina | a rotina de cada lance
+ Comece perguntando o que mudou com o lance do rival.
+ Olhe xeques, capturas e ameaças dos dois lados.
+ Antes de soltar a peça, confira se ela ou outra ficou solta.
- A conferência só é útil em partidas longas.
- O primeiro lance que vem à cabeça costuma ser o melhor.
- Só os lances de ataque precisam ser conferidos.
# candidatos | os lances candidatos
+ Escolha dois ou três lances antes de calcular a fundo.
+ Inclua os lances forçados na lista.
+ Compare as posições finais, e não só a primeira jogada.
- Lance candidato é todo lance possível.
- O ideal é calcular um lance só, até o fim.
- Depois de escolher os candidatos, não se pode mudar de ideia.
# calcular | o cálculo
+ Comece pelos lances que forçam a resposta.
+ Procure a melhor resposta do rival, e não a que você gostaria.
+ Pare quando a posição ficar tranquila e avalie.
- Calcular bem é ver dez lances em qualquer posição.
- A resposta do rival pode ser ignorada se o ataque é forte.
- Em posições calmas, é preciso calcular mais que em táticas.
# porque | por que as capivaradas acontecem
+ Muitas vêm de olhar só para o próprio plano.
+ Um lance do rival pode descobrir uma linha esquecida.
+ Cansaço e pressa aumentam os erros.
- Capivarada só acontece com iniciantes.
- Elas ocorrem porque falta decorar aberturas.
- Quem está ganhando não comete capivarada.
# tempo | o tempo no relógio
+ Gaste mais tempo nos momentos em que a posição muda.
+ Guarde uma reserva para o final.
+ Com acréscimo, dá para jogar com segurança com poucos segundos.
- O ideal é gastar o mesmo tempo em todos os lances.
- Sobrar metade do tempo ao perder é sinal de bom uso.
- Os lances de abertura conhecidos pedem o maior tempo.
+ Uma recaptura óbvia pode ser feita depressa, depois de uma conferida.
- Quando o rival está sem tempo, você também deve jogar correndo.
# vantagem | jogar com vantagem de material
+ Simplifique trocando peças, e não peões.
+ Reduza o contra-ataque antes de ganhar mais.
+ Cuide da segurança do rei mesmo ganhando.
- Com vantagem, é hora de arriscar sacrifícios.
- Trocar todos os peões aumenta a chance de vitória.
- Com uma torre a mais, dá para ignorar ameaças.
# desvantagem | jogar com desvantagem
+ Mantenha peças no tabuleiro e complique.
+ Trocar peões ajuda a chegar perto do empate.
+ Procure atividade em vez de só defender.
- O melhor é trocar todas as peças.
- Quem está pior deve evitar ameaças.
- Com um peão a menos, a partida está perdida.
# analisar | analisar as próprias partidas
+ Olhe primeiro sem o computador.
+ Procure o momento em que a avaliação mudou.
+ Anote o tipo de erro que se repete.
- Só vale a pena analisar as vitórias.
- Basta ver a nota de precisão.
- O computador explica o motivo de cada erro.
+ Compare o que você pensou na hora com o que era verdade.
+ Uma partida perdida costuma ensinar mais que uma vitória fácil.
- O certo é olhar só os lances do rival.
- Análise serve para decorar a partida inteira.
# estudar | o que estudar em cada nível
+ No começo, tática e não entregar peças rendem mais.
+ Finais básicos ajudam em todos os níveis.
+ Entender poucas aberturas vale mais que decorar muitas.
- Iniciante deve decorar vinte lances de cada abertura.
- Finais só importam acima de 2000.
- Jogar muito dispensa revisar erros.
+ Resolver problemas todo dia, mesmo poucos, rende mais que uma vez por mês.
+ Rever as próprias derrotas mostra o que treinar em seguida.
+ Partidas mais lentas ensinam mais que muitas partidas relâmpago.
- O melhor treino é jogar só partidas de um minuto.
- Quem está abaixo de 1200 precisa começar pelos finais de torre avançados.
- Treinar um tema uma vez basta para nunca mais esquecer.
# formatura | o que fica dos fundamentos
+ Segurança do rei, peças ativas e centro guiam a abertura.
+ Todo plano começa pelo que o rival ameaça.
+ Tática bem treinada decide a maioria das partidas de iniciantes.
- Quem conhece as regras já conhece a estratégia.
- Material a mais dispensa cuidado com o rei.
- O plano escolhido na abertura não deve mudar.
# querab | o que uma abertura quer
+ Centro, desenvolvimento e segurança do rei são as três metas.
+ Um lance de abertura bom costuma servir a mais de uma meta.
+ Decorar sem entender falha quando o rival muda a ordem.
- A meta da abertura é ganhar a dama rival.
- A melhor abertura é a mais longa.
- As pretas não disputam o centro.
# italiana | a Abertura Italiana
+ O bispo em c4 mira f7.
+ O plano com c3 e d4 disputa o centro.
+ As pretas podem responder com Bc5 ou Nf6.
- O bispo branco vai para b5.
- Ela começa com 1. d4.
- Nela, as brancas entregam um cavalo no terceiro lance.
# evans | o Gambito Evans e os Dois Cavalos
+ No Evans, as brancas oferecem o peão de b para ganhar tempo com c3.
+ Nos Dois Cavalos, Ng5 ataca f7.
+ Contra Ng5, a resposta principal é d5.
- No Evans, oferece-se o peão de g.
- Nos Dois Cavalos, as pretas não desenvolvem nenhum cavalo.
- O Evans nasce da Defesa Francesa.
# ruy | a Ruy López
+ O bispo em b5 pressiona o cavalo que defende e5.
+ Depois de a6, o bispo pode recuar para a4.
+ Na variante das trocas, as pretas ficam com peões dobrados.
- Capturar em c6 ganha sempre o peão de e5.
- O bispo vai para c4 no terceiro lance.
- Ela só é jogada por quem quer empatar.
# escocesa | a Abertura Escocesa
+ As brancas abrem o centro com d4 no terceiro lance.
+ O cavalo branco recaptura em d4.
+ Ela leva a posições abertas cedo.
- As brancas fecham o centro com d3.
- O peão de c recaptura em d4.
- Ela começa com 1. c4.
# e4e5 | jogar de pretas contra 1. e4 e5
+ Nc6 defende o peão de e5 e desenvolve.
+ Conhecer uma defesa contra Bb5 e outra contra Bc4 já cobre muito.
+ Nf6 cria um ataque contra e4.
- Qe7 é a melhor defesa de e5 no segundo lance.
- As pretas devem evitar o roque.
- f6 é uma defesa sólida e recomendada para e5.
# siciliana | a ideia da Siciliana
+ As pretas trocam um peão lateral por um central.
+ A coluna c dá jogo às pretas.
+ É uma resposta que busca a vitória, e não só igualar.
- Ela começa com 1. e4 e6.
- As pretas ficam com menos peões centrais.
- A coluna semiaberta das pretas é a e.
# najdorf | a Najdorf
+ O lance que a define é a6.
+ a6 controla b5 e prepara b5.
+ Contra Bg5, as pretas costumam jogar e6.
- O lance que a define é g6.
- a6 ataca o cavalo branco de c3.
- Ela proíbe o avanço e5.
# dragao | o Dragão e a Sveshnikov
+ No Dragão, o bispo preto vai para g7.
+ Na Sveshnikov, as pretas jogam e5 e aceitam a casa d5 fraca.
+ O Ataque Iugoslavo tem roque grande e avanço de h.
- No Dragão, o bispo preto fica em e7.
- Na Sveshnikov, a casa fraca das pretas é a7.
- O Ataque Iugoslavo é jogado com roque pequeno.
# francesa | a Defesa Francesa
+ Começa com 1. e4 e6.
+ O bispo de c8 costuma ficar preso.
+ c5 ataca a base do centro branco.
- As pretas começam com c6.
- O bispo de c8 sai fácil para f5.
- O plano principal das pretas é atacar com g5.
# carokann | a Caro-Kann
+ Começa com 1. e4 c6.
+ O bispo de c8 costuma sair antes de e6.
+ Tem fama de sólida.
- c6 prepara o avanço de b.
- O bispo de c8 fica sempre preso, como na Francesa.
- Ela começa com 1. e4 e5.
# escandi | a Escandinava, a Alekhine e a Pirc
+ Na Escandinava, as pretas jogam d5 no primeiro lance.
+ Na Alekhine, o cavalo provoca os peões brancos.
+ Na Pirc, as pretas deixam o centro e o atacam depois.
- Na Alekhine, as pretas começam com 1... g5.
- Na Pirc, as pretas ocupam o centro com dois peões logo.
- Na Escandinava, a dama preta nunca sai cedo.
# gdama | o Gambito da Dama
+ As brancas oferecem o peão de c para disputar o centro.
+ Quem aceita raramente consegue segurar o peão.
+ Recusar com e6 é uma resposta clássica.
- É um gambito que entrega a dama.
- As pretas que aceitam ficam com um peão a mais sem riscos.
- Ele começa com 1. e4 c5.
# eslava | a Eslava, o Londres e a Catalã
+ Na Eslava, c6 apoia d5 sem prender o bispo de c8.
+ No Londres, o bispo sai para f4 antes de e3.
+ Na Catalã, o bispo vai para g2.
- No Londres, o bispo fica em c1 até o final.
- Na Catalã, as brancas atacam com g4 e h4.
- Na Eslava, as pretas começam com g6.
# indias | as defesas índias
+ Na Nimzo-Índia, o bispo em b4 pressiona o cavalo de c3.
+ Na Índia do Rei, as pretas deixam o centro e o atacam com e5 ou c5.
+ Na Grünfeld, as pretas batem no centro com d5.
- Na Índia do Rei, o bispo preto vai para b7.
- As índias começam com 1. d4 d5.
- Na Nimzo-Índia, as pretas querem prender a própria dama.
# corridas | as corridas de peões
+ Um passo do rei na diagonal pode servir a dois objetivos.
+ Entre dois caminhos iguais, o melhor é o que barra o outro rei.
+ Promover com xeque dá um lance a mais.
+ A dama nova pode controlar a casa onde o outro peão promove.
- O peão mais perto de promover sempre vence a corrida.
- O rei fora do quadrado nunca consegue salvar a partida.
- O rei anda mais devagar na diagonal do que em linha reta.
- Se os dois peões promovem, o resultado é sempre empate.
# minada | peões bloqueados e casas minadas
+ Quem entra primeiro na casa minada costuma perder o peão.
+ O melhor caminho é chegar pelo lado e esperar.
+ Perder o peão da quarta fila pode terminar em empate pela oposição.
+ Os dois reis atacam um peão e protegem o outro.
- Chegar primeiro ao peão adversário sempre ganha.
- Peões bloqueados podem passar um pelo outro.
- Quem perde o peão perde sempre a partida.
- Na casa minada, ter a vez é uma vantagem.
# lucborda | a posição de Lucena com peão de torre
+ O rei na frente do peão da borda só tem um lado para sair.
+ A torre vai à casa ao lado da promoção para abrir a porta.
+ Com o rei que defende perto, na coluna c ou d, é empate.
+ Quem defende tranca a coluna vizinha com a torre.
- Funciona igual ao peão do centro, com a mesma ponte.
- O rei que defende deve ficar longe do peão.
- Com o peão na sétima, a vitória é sempre certa.
- A torre que defende deve largar a coluna do cavalo e correr atrás do rei.
# torrefrente | a torre na frente do próprio peão da borda
+ Com o peão na sétima, o rei que defende fica em g7 ou h7.
+ Se o rei que defende sai para f7, existe um espeto pela sétima fila.
+ Com o peão na sexta, o rei ainda pode se esconder na sétima.
+ Na defesa de Vancura, a torre ataca o peão de lado.
- A torre na frente do peão é a melhor posição para ela.
- Avançar o peão à sétima o quanto antes sempre ajuda.
- Quem defende deve levar o rei para a frente da torre, em b7.
- Na defesa de Vancura, a torre fica na frente do peão.
# defrente | a torre que defende de frente
+ Ela precisa de três filas livres até o peão.
+ Com o peão na quarta e um corte de uma coluna, costuma empatar.
+ Com o corte de duas colunas, costuma perder.
+ O rei que defende tenta atacar a torre que protege o peão.
- Ela funciona melhor quanto mais perto do peão estiver.
- Contra peão na quinta, ela segura sempre.
- Ela só pode dar xeques de lado.
- O corte do rei não muda o resultado.
# boc2p | dois peões ligados com bispos de cores opostas
+ O bispo que defende precisa controlar uma casa e atacar um peão ao mesmo tempo.
+ Com os dois peões na sexta fila, a vitória é o normal.
+ Um xeque antes do avanço pode tirar o rei da melhor casa.
+ Um bispo na diagonal errada pode custar a partida.
- Bispos de cores opostas empatam sempre.
- Dois peões a mais ganham sempre, em qualquer fila.
- O bispo que defende deve ficar atrás do próprio rei.
- O melhor é avançar um peão até o fim, sozinho.
# fortal | as fortalezas com um bispo a menos
+ Um rei no canto com peões travados pode empatar.
+ Um segundo peão pode abrir a parede.
+ Capturar o peão com o bispo às vezes leva a um final empatado.
+ O defensor só precisa ter lances para ir e voltar.
- Com um bispo a mais, a vitória é sempre certa.
- Uma fortaleza precisa de pelo menos uma torre.
- O defensor deve sair com o rei para atacar.
- Uma fortaleza só existe no centro do tabuleiro.
# dxborda | a dama contra o peão de torre na sétima
+ Com o rei atacante longe, o afogamento salva quem defende.
+ Com o rei atacante perto, vale deixar o peão promover.
+ O rei branco quer chegar a b3 ou c2 contra um peão em a2.
+ Depois da promoção, os lances precisam manter a ameaça de mate.
- A dama ganha sempre, mesmo com o rei longe.
- Deixar o peão promover é sempre um erro.
- O peão de torre é mais fácil de parar que o do centro.
- O melhor é trocar a dama pelo peão.
# dxbispo | a dama contra o peão de bispo na sétima
+ O rei que defende vai para o canto e oferece o peão.
+ Tomar o peão com a dama pode ser afogamento.
+ O truque só funciona do lado do canto.
+ Com o rei atacante em b3, a promoção em c1 pode levar mate em a2.
- O truque funciona com o rei dos dois lados do peão.
- A dama ganha sempre contra o peão de bispo.
- O rei que defende deve correr para o centro.
- A distância do rei atacante não importa.
# bncanto | o mate com bispo e cavalo
+ O mate é forçado no canto da cor do bispo.
+ O bispo costuma dar o xeque final.
+ O rei participa e tira casas de fuga.
+ O limite de 50 lances vale nesse final.
- O mate pode ser forçado em qualquer um dos quatro cantos.
- Bispo e cavalo não conseguem forçar o mate.
- O mate só sai com o rei adversário no centro.
- O cavalo controla casas da mesma cor do bispo o tempo todo.
# bnw | a técnica do W no mate de bispo e cavalo
+ O cavalo passa por f7, e5, d7, c5 e b7.
+ O rei branco acompanha pela sexta fila.
+ Ela leva o rei adversário do canto errado ao canto certo.
+ O bispo faz lances de espera e tira casas da cor dele.
- O rei adversário desenha o W.
- Ela serve para sair do canto certo.
- O bispo é que anda em W.
- Ela só funciona com o rei branco na segunda fila.
# bncentro | o caminho do centro ao mate de bispo e cavalo
+ A primeira fase é levar o rei adversário à borda.
+ Tirar casas vale mais do que dar xeques.
+ Com jogo perfeito, o mate sai em até 33 lances.
+ Quem defende corre para o canto da cor errada.
- São precisos mais de 50 lances mesmo com jogo perfeito.
- O melhor é dar xeque em todos os lances.
- O rei atacante deve ficar parado.
- O cavalo resolve sozinho, sem o bispo.
# roteiro | torre e peão contra torre
+ Se o rei que defende está na frente do peão, pense em Philidor.
+ Peão na quinta com o rei cortado costuma chegar a Lucena.
+ O peão da borda aumenta as chances de empate.
+ A torre passiva na oitava perde contra peões do centro.
- O lado que tem o peão ganha sempre.
- A posição do rei que defende não importa.
- Cortar o rei adversário só ajuda quem defende.
- O peão da borda é o mais fácil de promover.
# doisxum | dois peões ligados contra um peão, com torres
+ A torre atrás do peão adversário rende mais.
+ Os dois peões podem dar mate, além de promover.
+ O rei vai à frente dos próprios peões ligados.
+ Uma torre presa na frente do próprio peão quase não defende.
- Os peões ligados devem avançar um de cada vez até o fim.
- O peão passado sozinho sempre chega primeiro.
- O rei deve ficar atrás, longe dos peões.
- A torre deve ficar na frente dos próprios peões.
# philruim | defender quando a Philidor falhou
+ A torre atrás do peão tira força do avanço.
+ O rei vai para o lado curto do tabuleiro.
+ A torre que defende precisa do lado longo para os xeques.
+ A defesa passiva na oitava segura contra peões de cavalo e de torre.
- O rei deve ir para o lado longo.
- A defesa passiva segura contra qualquer peão.
- Um xeque imediato é sempre o melhor lance.
- Sem a sexta fila, a partida está perdida.
# t2x1 | torre e dois peões contra torre e um no mesmo lado
+ O resultado normal é empate.
+ Trocar um par de peões ajuda quem defende.
+ O rei preso na oitava fila é o maior perigo da defesa.
+ A torre na sétima ajuda quem ataca.
- O peão a mais ganha quase sempre.
- Quem defende deve evitar trocas de peões.
- O rei que defende deve ficar na oitava fila.
- A torre que defende deve ficar passiva.
# t3x2 | torre e três peões contra torre e dois no mesmo lado
+ O lance h5 ajuda muito quem defende.
+ A torre ativa vale mais do que guardar um peão.
+ Trocar torres exige calcular o final de peões.
+ Cada troca de peões aproxima o empate.
- Quem defende deve trocar as torres o quanto antes.
- O melhor lugar da torre que defende é parada na oitava.
- O avanço h5 enfraquece a defesa e deve ser evitado.
- As trocas de peões favorecem quem ataca.
# t4x3 | torre e quatro peões contra torre e três no mesmo lado
+ A defesa clássica tem peões em f7, g6 e h5.
+ A torre que defende rende mais por trás dos peões brancos.
+ Se o atacante joga h5 primeiro, a defesa fica difícil.
+ O plano do ataque inclui avançar o peão de e à quinta.
- Com quatro contra três, a vitória é automática.
- A defesa deve deixar os peões em g7 e h6.
- A torre que defende deve ficar em f8.
- O melhor plano do ataque é trocar todos os peões.
# bmesma | os bispos da mesma cor com um peão a mais
+ O rei na frente do peão, em casa que o bispo não ataca, empata.
+ Oferecer a troca na diagonal expulsa o bispo que defende.
+ Dois peões afastados são mais difíceis de parar.
+ Perto da borda, uma das diagonais fica curta demais.
- O lado com um peão a mais ganha sempre.
- A posição do rei que defende não importa.
- Dois peões devem ficar o mais perto possível um do outro.
- Quem defende deve sempre aceitar a troca de bispos.
# dxtp | a barreira de torre e peão contra a dama
+ A torre fica em uma casa protegida pelo peão.
+ O peão precisa estar na casa inicial e longe da borda.
+ O rei branco não consegue atravessar a barreira.
+ Uma cravada na torre pode derrubar a defesa.
- Funciona melhor com o peão bem avançado.
- A torre deve atacar a dama o tempo todo.
- Com peão da borda, a barreira é ainda mais forte.
- A dama sempre ganha de torre e peão.
# dpxt2 | a barreira de torre e dois peões contra dama e peão
+ A torre deve impedir o avanço de peão que abriria a posição.
+ Depois de montada, basta alternar lances.
+ Avançar os peões da barreira cria buracos.
+ A torre precisa estar protegida por um peão.
- A torre deve sair para caçar o peão adversário.
- O melhor é avançar os dois peões logo.
- Quem tem a dama deve trocar o seu último peão.
- Qualquer casa serve para a torre.
# gatorato | jogar com calma quando o adversário só espera
+ Vale melhorar rei, torre e peões antes de abrir a posição.
+ Tirar o contra-ataque vem antes do golpe.
+ Repetir a posição uma vez não perde a vantagem.
+ Defender por muito tempo cansa e provoca erros.
- O certo é atacar logo, antes de melhorar as peças.
- Repetir a posição uma vez já empata.
- A vantagem some se você fizer um lance de espera.
- O contra-ataque adversário pode ser ignorado.
# duasf | o princípio das duas fraquezas
+ Um só ponto fraco costuma ser defensável.
+ A segunda fraqueza deve ficar longe da primeira.
+ Um peão passado distante conta como uma das fraquezas.
+ A mesma peça não defende os dois lados do tabuleiro.
- As duas fraquezas devem ficar lado a lado.
- O princípio só vale na abertura.
- Uma fraqueza basta para ganhar qualquer final.
- O cavalo cobre os dois lados melhor que o bispo.
# reipcomp | os finais complexos de rei e peões
+ Os lances de peão de reserva decidem o zugzwang.
+ Um peão na casa inicial pode andar uma ou duas casas.
+ O passado protegido prende o rei adversário.
+ Convém procurar rupturas antes de mexer os reis.
- Quem mexe o rei primeiro no zugzwang ganha.
- É melhor gastar logo todos os lances de peão.
- O passado protegido precisa do rei sempre ao lado.
- Contar tempos só importa em finais de torre.
# prazcav | o cavalo nos finais
+ Ele é forte em posições fechadas.
+ Ele alcança casas das duas cores.
+ Ele gosta de peões em um lado só do tabuleiro.
+ Ele sofre contra peões passados da borda.
- Ele é melhor que o bispo em posições abertas com peões dos dois lados.
- Ele anda sempre em casas da mesma cor.
- Ele consegue perder um tempo sozinho.
- Ele para com facilidade um peão passado da borda.
# reicomb | o rei como peça de combate
+ Sem damas, ele deve ir para o centro.
+ Um rei ativo pode valer mais que um ou dois peões.
+ Convém travar os peões adversários antes de sair.
+ Quem entra primeiro no campo do outro costuma ganhar.
- Ele deve ficar escondido até o último lance.
- Ele nunca vale o sacrifício de um peão.
- Com as damas no tabuleiro, ele deve ir logo ao centro.
- No final, ele serve só para defender.
# damapas | os finais de dama e peões
+ O passado mais avançado vale mais que o número de peões.
+ A dama escolta o peão sem a ajuda do rei.
+ O xeque perpétuo é a principal defesa.
+ A dama no centro cumpre várias tarefas ao mesmo tempo.
- O que decide é só o número de peões.
- O abrigo do rei não importa nesse final.
- A dama precisa do rei para promover um peão.
- A melhor casa da dama é o canto.
# dominio | prender peças menores
+ Um bispo a três casas pode tirar todas as casas de um cavalo na borda.
+ No canto, o cavalo só tem duas casas.
+ O bispo que captura em h2 pode ficar preso por g3.
+ Dá para ganhar uma peça só tirando as casas dela.
- Um cavalo no canto tem quatro casas.
- O cavalo na borda é mais difícil de prender do que no centro.
- Um bispo nunca pode ficar preso.
- Para dominar uma peça é preciso dar xeque.
# tatfinal | a tática nos finais
+ Promover a torre pode evitar um afogamento.
+ Promover a cavalo pode ganhar uma peça com xeque.
+ Um rei sem casas permite oferecer a torre com xeques.
+ O espeto tira o rei da frente e ganha a peça de trás.
- Promover a dama é obrigatório.
- Com poucas peças não existem golpes.
- O afogamento dá a vitória a quem ficou sem lances.
- A posição de Saavedra termina com a promoção a cavalo.
# cincofin | os grandes jogadores de finais
+ Lasker empatou com Tarrasch em 1914 usando a volta do rei pela diagonal.
+ Rubinstein venceu Lasker em 1909 em um final de torres.
+ Capablanca entregou peões para ativar o rei contra Tartakower.
+ Smyslov venceu Reshevsky em um final de torres em 1948.
+ Fischer sacrificou um bispo contra Taimanov em 1971.
- Capablanca dizia que finais devem ser estudados por último.
- Fischer sacrificou uma torre em g6 contra Taimanov.
- Rubinstein era famoso por evitar os finais de torre.
- Lasker abandonou o final de peões contra Tarrasch em 1914.
- Smyslov era pintor quando não jogava xadrez.
# livros | os livros de finais
+ O de Silman separa os finais por faixa de rating.
+ O de Dvoretsky é uma referência difícil, usada por profissionais.
+ O de Müller e Lamprecht serve bem para consulta.
+ Fundamentos do Xadrez, de Capablanca, tem edição em português.
+ O de Shereshevsky ensina planos, como o de não ter pressa.
- O de Silman foi escrito só para grandes mestres.
- O de Dvoretsky é o melhor para quem acabou de aprender as regras.
- O de Van Perlo fala só de aberturas.
- O de Shereshevsky é uma tabela de posições sem explicação.
- O de Jesús de la Villa trata de meio-jogo.
`
