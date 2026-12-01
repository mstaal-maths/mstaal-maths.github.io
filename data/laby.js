/* Jeux de programmation par blocs (comme Scratch) :
   - 6e : « Le labyrinthe » (instructions et boucle « répéter … fois », programme de cycle 3) ;
   - 5e : « Le labyrinthe des nombres » (programmes de calcul, entrée / sortie, prévoir, formules, boucle simple).
   Blocs Blockly (rendu « zelos », couleurs de Scratch) ; le programme est interprété pas à pas. */
window.LABY = (function(){
const D = [[1,0],[0,1],[-1,0],[0,-1]];                 /* 0 = est, 1 = sud, 2 = ouest, 3 = nord */
const DIRS = {E:0, S:1, O:2, N:3};
const C = {move:"#4C97FF", ctrl:"#FFAB19", calc:"#FF8C1A", event:"#FFBF00"};
const MV = ["avancer","gauche","droite"], MVR = ["avancer","gauche","droite","repeter"];
/* jeux en autonomie : le robot peintre, le jardinier, le livreur (cartes fabriquées à partir de la solution, voir prepare) */
const COUL = {r:"#e8413c", b:"#2c7be5", j:"#f5c400", v:"#2e9d5b"}, NOMC = {r:"rouge", b:"bleu", j:"jaune", v:"vert"};
const ACTS = ["peindre","ramasser","deposer","vider"];
const TOIT = ["#f28c1e","#2c7be5","#7a3fd0","#e8413c","#2e9d5b","#d4a106"];

/* ==================================================================
   NIVEAUX DE 6e — # haie · . chemin · R robot · D drapeau · A B C drapeaux à prévoir
   types : jeu (par défaut) · bug (programme à corriger) · prevois (deviner le drapeau d'arrivée)
================================================================== */
const L6 = [
 {titre:"Premiers pas", dir:"E", max:2, blocs:["avancer"],
  map:["########","########","########","##R.D###","########","########","########","########"],
  aide:"Glisse le bloc « avancer d'une case » sous le bloc « quand le drapeau vert est cliqué », autant de fois que nécessaire.",
  sol:[["avancer"],["avancer"]]},
 {titre:"Un virage", dir:"E", max:5, blocs:MV,
  map:["########","########","########","####D###","####.###","##R..###","########","########"],
  aide:"Le robot doit tourner. Regarde bien dans quel sens il regarde avant de choisir « à gauche » ou « à droite ».",
  sol:[["avancer"],["avancer"],["gauche"],["avancer"],["avancer"]]},
 {titre:"L'escalier", dir:"E", max:9, blocs:MV,
  map:["########","########","########","########","###.D###","##..####","#R.#####","########"],
  aide:"Avance, tourne, avance, tourne… Suis le chemin avec ton doigt sur l'écran avant de placer les blocs.",
  sol:[["avancer"],["gauche"],["avancer"],["droite"],["avancer"],["gauche"],["avancer"],["droite"],["avancer"]]},
 {titre:"Trouve l'erreur !", type:"bug", dir:"E", max:7, blocs:MV,
  map:["########","########","#####D##","#####.##","#####.##","##R...##","########","########"],
  depart:[["avancer"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["avancer"]],
  aide:"Le programme est déjà écrit, mais il contient UNE erreur. Lance-le et regarde à quel moment le robot se trompe. Il suffit de changer un seul bloc.",
  sol:[["avancer"],["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["avancer"]]},
 {titre:"La longue ligne droite", dir:"E", max:2, blocs:MVR,
  map:["########","########","########","R......D","########","########","########","########"],
  aide:"Tu n'as droit qu'à 2 blocs ! Le bloc « répéter » refait plusieurs fois les blocs placés à l'intérieur. Combien de cases le robot doit-il avancer ?",
  sol:[["repeter",7,[["avancer"]]]]},
 {titre:"Prévois !", type:"prevois", dir:"E", max:0, blocs:[],
  map:["########","#......#","#...B..#","#......#","#R....C#","#......#","#...A..#","########"],
  prog:[["repeter",3,[["avancer"]]],["gauche"],["repeter",2,[["avancer"]]]], rep:"B",
  aide:"Ne lance rien : lis le programme bloc par bloc, et suis le robot avec ton doigt. Dans quelle direction regarde-t-il après « tourner à gauche » ?",
  sol:null},
 {titre:"L'escalier, en mieux", dir:"E", max:5, blocs:MVR,
  map:["########","########","########","####D###","###..###","##..####","#..#####","R.######"],
  aide:"Repère le motif qui se répète : avancer, tourner, avancer, tourner. Mets ce motif dans un bloc « répéter ».",
  sol:[["repeter",4,[["avancer"],["gauche"],["avancer"],["droite"]]]]},
 {titre:"Le tour du jardin", dir:"E", max:5, blocs:MVR,
  map:["########","#R...###","####.###","####.###","#D...###","########","########","########"],
  aide:"Le robot fait le tour d'un massif de haies. Chaque côté se fait pareil : avancer 3 fois, puis tourner à droite. Mets ce motif dans un « répéter ». Le robot s'arrête tout seul dès qu'il touche le drapeau.",
  sol:[["repeter",4,[["avancer"],["avancer"],["avancer"],["droite"]]]]},
 {titre:"Deux boucles à la suite", dir:"E", max:5, blocs:MVR,
  map:["########","######D#","######.#","######.#","######.#","#R.....#","########","########"],
  aide:"Le chemin est en deux parties : une longue ligne vers la droite, puis une longue ligne vers le haut. Une boucle pour chaque partie… et entre les deux ?",
  sol:[["repeter",5,[["avancer"]]],["gauche"],["repeter",4,[["avancer"]]]]},
 {titre:"Avant, pendant, après", dir:"E", max:8, blocs:MVR,
  map:["##########","##########","##########","#######..D","######..##","#####..###","#R....####","##########"],
  aide:"Le début est une ligne droite, puis vient un escalier. Le motif de l'escalier se répète : mets-le dans une boucle. Les blocs du début se placent AVANT la boucle, et il en faut aussi un APRÈS.",
  sol:[["repeter",4,[["avancer"]]],["repeter",3,[["gauche"],["avancer"],["droite"],["avancer"]]],["avancer"]]},
 {titre:"Prévois encore !", type:"prevois", dir:"E", max:0, blocs:[],
  map:["##########","#........#","#.....C..#","#........#","#........#","#........#","#.R...B..#","#...A....#","##########"],
  prog:[["repeter",2,[["avancer"],["avancer"],["gauche"],["avancer"],["droite"]]],["droite"],["repeter",2,[["avancer"]]]], rep:"B",
  aide:"Fais le programme « dans ta tête », un tour de boucle après l'autre. Tu peux noter sur une feuille la case et la direction du robot après chaque tour.",
  sol:null},
 {titre:"Trouve les erreurs !", type:"bug", dir:"E", max:7, blocs:MVR,
  map:["########","#R..####","###.####","###...##","#####.##","#####...","#######D","########"],
  depart:[["repeter",2,[["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["droite"]]]],
  aide:"Ce programme contient DEUX erreurs. Le motif est presque le bon : regarde dans quel sens le robot doit tourner. Compte ensuite combien de fois le motif doit se répéter pour arriver au drapeau.",
  sol:[["repeter",3,[["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["gauche"]]]]},
 {titre:"Une boucle dans une boucle", voir:true, dir:"E", max:4, blocs:MVR,
  map:["########","########","########","#D...###","####.###","####.###","#R...###","########"],
  aide:"Tu n'as droit qu'à 4 blocs. Chaque côté du U, c'est « avancer 3 fois » puis « tourner ». Et « avancer 3 fois », ça peut s'écrire avec un « répéter »… placé à l'intérieur d'un autre « répéter » !",
  sol:[["repeter",3,[["repeter",3,[["avancer"]]],["gauche"]]]]},
 {titre:"Le grand zigzag", voir:true, dir:"E", max:7, blocs:MVR,
  map:["########","R...####","###.####","###.####","###....#","######.#","######.#","######D#"],
  aide:"Le motif « 3 cases vers la droite, puis 3 cases vers le bas » revient 2 fois. Avec seulement 7 blocs, il faut des « répéter » à l'intérieur d'un « répéter ». Commence par écrire le motif une seule fois, puis compte tes blocs.",
  sol:[["repeter",2,[["repeter",3,[["avancer"]]],["droite"],["repeter",3,[["avancer"]]],["gauche"]]]]},
 /* ---- niveaux ajoutés pour les séances (indices 14 et 15 : séance 2) ---- */
 {titre:"Trois boucles à la suite", dir:"E", max:8, blocs:MVR,
  map:["##########","##########","#####...D#","#####.####","#####.####","#R....####","##########","##########"],
  aide:"Le chemin a trois lignes droites : une boucle « répéter » pour chacune. Entre deux boucles, le robot doit tourner. Compte bien les cases de chaque ligne.",
  sol:[["repeter",4,[["avancer"]]],["gauche"],["repeter",3,[["avancer"]]],["droite"],["repeter",3,[["avancer"]]]]},
 {titre:"Le grand escalier", dir:"E", max:7, blocs:MVR,
  map:["#########","#######D#","#######.#","#####...#","#####.###","###...###","###.#####","#R..#####","#########"],
  aide:"Chaque marche est plus grande : 2 cases en avant, puis 2 cases vers le haut. Écris le motif d'une marche (6 blocs), puis mets-le dans un « répéter ». Combien y a-t-il de marches ?",
  sol:[["repeter",3,[["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["droite"]]]]},
 /* ---- niveaux bonus « En autonomie » (indices 16 à 19, puis 20 à 33 plus bas) ---- */
 {titre:"La spirale", dir:"E", max:12, blocs:MVR,
  map:["#########","#R......#","#######.#","###...#.#","###.#.#.#","###.#D#.#","###.###.#","###.....#","#########"],
  aide:"Le robot fait 6 cases, tourne à droite, 6 cases, tourne à droite… puis 4 cases deux fois, puis 2 cases deux fois. Chaque paire « répéter … avancer, tourner à droite » peut se répéter 2 fois : une boucle dans une boucle !",
  sol:[["repeter",2,[["repeter",6,[["avancer"]]],["droite"]]],["repeter",2,[["repeter",4,[["avancer"]]],["droite"]]],["repeter",2,[["repeter",2,[["avancer"]]],["droite"]]]]},
 {titre:"Prévois : une boucle dans une boucle", type:"prevois", dir:"E", max:0, blocs:[],
  map:["#########","#.......#","#.......#","#...B..C#","#.......#","#.......#","#R..A...#","#########"],
  prog:[["repeter",2,[["repeter",3,[["avancer"]]],["gauche"]]]], rep:"B",
  aide:"La grande boucle est faite 2 fois. À chaque fois, le robot avance de 3 cases, puis tourne à gauche. Suis-le avec ton doigt : où est-il après le premier tour ? Et après le deuxième ?",
  sol:null},
 {titre:"Trouve les erreurs : le grand carré", type:"bug", dir:"E", max:4, blocs:MVR,
  map:["#######","#R....#","#####.#","#####.#","#####.#","#D....#","#######"],
  depart:[["repeter",3,[["repeter",3,[["avancer"]]],["gauche"]]]],
  aide:"Ce programme contient DEUX erreurs. Regarde d'abord dans quel sens le robot doit tourner au coin. Compte ensuite les cases de chaque côté : combien de fois faut-il avancer ?",
  sol:[["repeter",3,[["repeter",4,[["avancer"]]],["droite"]]]]},
 {titre:"La montagne", dir:"E", max:11, blocs:MVR,
  map:["##########","##########","####...###","###..#..##","##..###..#","#R.#####D#","##########"],
  aide:"Le robot monte un escalier, avance d'une case au sommet, puis descend l'autre escalier. Une boucle pour la montée, un bloc au sommet, une boucle pour la descente : dans la descente, le robot tourne d'abord à droite.",
  sol:[["repeter",3,[["avancer"],["gauche"],["avancer"],["droite"]]],["avancer"],["repeter",3,[["avancer"],["droite"],["avancer"],["gauche"]]]]},
 /* ---- niveaux « En autonomie » ajoutés (indices 20 à 33 ; on ajoute toujours à la fin pour garder la progression enregistrée) ---- */
 {titre:"Le robot regarde en bas", dir:"S", max:5, blocs:MVR,
  map:["#########","##R######","##.######","##.######","##.....D#","#########"],
  aide:"Attention : au départ, le robot regarde vers le bas de l'écran. Pour aller ensuite vers la droite de l'écran, il doit tourner à SA gauche ! Mets-toi à sa place (tu peux tourner ta feuille).",
  sol:[["repeter",3,[["avancer"]]],["gauche"],["repeter",5,[["avancer"]]]]},
 {titre:"Demi-tour !", dir:"O", max:7, blocs:MVR,
  map:["#########","#######D#","#######.#","#######.#","##R.....#","#########"],
  aide:"Le robot regarde vers la gauche, mais le chemin part vers la droite. Pour faire demi-tour, il faut tourner deux fois du même côté. Ensuite, regarde bien dans quel sens il regarde avant le virage.",
  sol:[["droite"],["droite"],["repeter",5,[["avancer"]]],["gauche"],["repeter",3,[["avancer"]]]]},
 {titre:"Dedans ou dehors ?", type:"bug", dir:"E", max:5, blocs:MVR,
  map:["#########","#R......#","#######.#","#######D#","#########"],
  depart:[["repeter",6,[["avancer"],["droite"]]],["repeter",2,[["avancer"]]]],
  aide:"Un bloc est rangé au mauvais endroit : il est DANS la boucle, alors le robot le refait 6 fois ! Lance le programme et regarde quand le robot tourne. Sors ce bloc de la boucle et place-le juste après.",
  sol:[["repeter",6,[["avancer"]]],["droite"],["repeter",2,[["avancer"]]]]},
 {titre:"L'escalier à l'envers", dir:"O", max:6, blocs:MVR,
  map:["#########","#D#######","#...#####","###...###","#####..R#","#########"],
  aide:"Le robot regarde vers la gauche de l'écran et monte un escalier. Quand il regarde vers la gauche, monter, c'est tourner à SA droite ! Chaque marche : 2 cases en avant, puis une case vers le haut. Mets ce motif dans un « répéter ».",
  sol:[["repeter",3,[["avancer"],["avancer"],["droite"],["avancer"],["gauche"]]]]},
 {titre:"Prévois : départ vers le haut", type:"prevois", dir:"N", max:0, blocs:[],
  map:["#########","#.....A.#","#.......#","#.......#","#.......#","#....BC.#","#.R.....#","#########"],
  prog:[["repeter",3,[["avancer"]]],["droite"],["repeter",4,[["avancer"]]],["droite"],["repeter",2,[["avancer"]]]], rep:"C",
  aide:"Au départ, le robot regarde vers le HAUT de l'écran. Suis-le avec ton doigt, case par case. Après chaque virage, demande-toi : vers où regarde-t-il maintenant ?",
  sol:null},
 {titre:"Deux chemins", dir:"S", max:5, blocs:MVR,
  map:["##########","#R..######","#.#.######","#.#....###","#.####...#","#.######.#","#.......D#","##########"],
  aide:"Deux chemins mènent au drapeau. Celui qui a l'air le plus direct tourne tout le temps : il demande beaucoup de blocs ! Avec 5 blocs seulement, quel chemin peux-tu programmer ? Attention, au départ le robot regarde vers le bas.",
  sol:[["repeter",5,[["avancer"]]],["gauche"],["repeter",7,[["avancer"]]]]},
 {titre:"Prévois : aller-retour", type:"prevois", dir:"E", max:0, blocs:[],
  map:["########","#..A...#","#......#","#......#","#R.....#","#......#","#.C....#","#..B...#","########"],
  prog:[["repeter",4,[["avancer"]]],["droite"],["droite"],["repeter",2,[["avancer"]]],["droite"],["repeter",3,[["avancer"]]]], rep:"A",
  aide:"Deux « tourner à droite » de suite : le robot fait demi-tour ! Il revient alors sur ses pas. Ensuite, quand il regarde vers la gauche de l'écran, de quel côté est SA droite ?",
  sol:null},
 {titre:"Le vrai labyrinthe", dir:"E", max:11, blocs:MVR,
  map:["##########","#R...#####","#.##.#.#D#","#.#..#.#.#","#.##.#.#.#","####.....#","####.###.#","##...###.#","##########"],
  aide:"Attention aux culs-de-sac ! Trouve d'abord le bon chemin avec ton doigt. Il est fait de 4 lignes droites : compte les cases de chacune, puis écris une boucle « répéter » pour chaque ligne droite.",
  sol:[["repeter",3,[["avancer"]]],["droite"],["repeter",4,[["avancer"]]],["gauche"],["repeter",4,[["avancer"]]],["gauche"],["repeter",3,[["avancer"]]]]},
 {titre:"Trouve l'erreur : les nombres échangés", type:"bug", dir:"N", max:4, blocs:MVR,
  map:["########","#.....D#","#.######","#.######","#.######","#.######","#R######","########"],
  depart:[["repeter",5,[["repeter",2,[["avancer"]]],["droite"]]]],
  aide:"Les bons blocs sont là, mais les deux nombres des boucles ont été échangés ! La petite boucle (à l'intérieur) fait avancer le robot le long d'un côté : combien de cases ? La grande boucle refait tout le côté : combien de fois ?",
  sol:[["repeter",2,[["repeter",5,[["avancer"]]],["droite"]]]]},
 {titre:"Le tour du rectangle", dir:"E", max:7, blocs:MVR,
  map:["#########","#R......#","#######.#","#D#####.#","#.......#","#########"],
  aide:"Le robot fait le tour d'un grand rectangle de haies : un grand côté (6 cases), un petit côté (3 cases), puis encore un grand et un petit. Écris le motif « grand côté, virage, petit côté, virage » avec deux boucles, puis répète-le. Le robot s'arrête dès qu'il touche le drapeau.",
  sol:[["repeter",2,[["repeter",6,[["avancer"]]],["droite"],["repeter",3,[["avancer"]]],["droite"]]]]},
 {titre:"L'escalier à paliers", dir:"E", max:8, blocs:MVR,
  map:["###########","#######..D#","######..###","###....####","##..#######","#R.########","###########"],
  aide:"Deux marches, puis un palier plat de 2 cases… et ça recommence. Une marche, c'est « avancer, tourner à gauche, avancer, tourner à droite ». Mets les 2 marches dans une boucle, ajoute le palier après cette boucle, puis répète le tout.",
  sol:[["repeter",2,[["repeter",2,[["avancer"],["gauche"],["avancer"],["droite"]]],["repeter",2,[["avancer"]]]]]]},
 {titre:"Prévois : l'escalier mystère", type:"prevois", dir:"E", max:0, blocs:[],
  map:["#########","#R.....A#","#.......#","#.......#","#...B...#","#.......#","#.......#","#......C#","#########"],
  prog:[["repeter",2,[["repeter",3,[["avancer"],["droite"],["avancer"],["gauche"]]],["gauche"]]]], rep:"A",
  aide:"La petite boucle fait descendre un escalier de 3 marches. Puis le robot tourne à gauche : il ne regarde plus dans le même sens ! Au deuxième tour, refais l'escalier en partant de sa nouvelle direction.",
  sol:null},
 {titre:"Défi : le serpent", defi:true, voir:true, dir:"N", max:13, blocs:MVR,
  map:["##########","#...#...##","#.#.#.#.##","#.#.#.#.##","#.#.#.#.##","#R#...#D##","##########"],
  aide:"Le robot fait des allers-retours comme un serpent : 4 cases vers le haut, 2 vers la droite, 4 vers le bas, 2 vers la droite… En haut, il tourne à droite ; en bas, il tourne à gauche. Écris une montée ET une descente (avec des boucles pour les lignes droites), puis répète le tout.",
  sol:[["repeter",2,[["repeter",4,[["avancer"]]],["droite"],["repeter",2,[["avancer"]]],["droite"],["repeter",4,[["avancer"]]],["gauche"],["repeter",2,[["avancer"]]],["gauche"]]]]},
 {titre:"Défi : le tour de la croix", defi:true, voir:true, dir:"N", max:8, blocs:MVR,
  map:["#########","###...###","###.#.###","#D#R#...#","#.#####.#","#...#...#","###.#.###","###...###","#########"],
  aide:"Le robot fait le tour d'une croix de haies : 4 branches, toutes pareilles. Une branche : « 2 cases, tourner à droite » deux fois de suite, puis 2 cases et tourner à gauche. « 2 cases, tourner à droite » deux fois, c'est déjà une boucle dans une boucle… et il faut refaire la branche 4 fois. Trois boucles, les unes dans les autres !",
  sol:[["repeter",4,[["gauche"],["repeter",3,[["droite"],["avancer"],["avancer"]]],["gauche"]]]]},
 /* ---- niveaux ajoutés en novembre 2026 pour allonger les séances (34 à 39 : séance 1 ; 40 à 43 : séance 2) ---- */
 {titre:"Deux virages", dir:"E", max:8, blocs:MV,
  map:["#######","###..D#","###.###","#R..###","#######"],
  aide:"Le robot tourne deux fois : d'abord pour monter, ensuite pour repartir vers la droite. Avant chaque virage, regarde dans quel sens il regarde.",
  sol:[["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"]]},
 {titre:"Le demi-tour", dir:"E", max:10, blocs:MV,
  map:["#######","#R...##","####.##","#D...##","#######"],
  aide:"Le robot va vers la droite, descend, puis revient vers la gauche. Il tourne deux fois du même côté : à droite, puis encore à droite.",
  sol:[["avancer"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Il manque un bloc !", type:"bug", dir:"E", max:7, blocs:MV,
  map:["#######","#####D#","#####.#","#R....#","#######"],
  depart:[["avancer"],["avancer"],["avancer"],["gauche"],["avancer"],["avancer"]],
  aide:"Lance le programme : le robot tourne trop tôt et se cogne. Compte les cases de la ligne droite : il manque UN bloc.",
  sol:[["avancer"],["avancer"],["avancer"],["avancer"],["gauche"],["avancer"],["avancer"]]},
 {titre:"Prévois sans boucle", type:"prevois", dir:"E", max:0, blocs:[],
  map:["########","#R...C.#","#......#","#...B..#","#..A...#","#......#","########"],
  prog:[["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["gauche"],["avancer"]], rep:"B",
  aide:"Ne lance rien : suis le robot avec ton doigt, bloc par bloc. Après « tourner à droite », il regarde vers le bas ; après « tourner à gauche », de nouveau vers la droite.",
  sol:null},
 {titre:"Répéter, puis tourner", dir:"E", max:4, blocs:MVR,
  map:["########","######D#","#R.....#","########"],
  aide:"Tu n'as droit qu'à 4 blocs. Une boucle « répéter » pour la ligne droite, puis le virage, puis une dernière case.",
  sol:[["repeter",5,[["avancer"]]],["gauche"],["avancer"]]},
 {titre:"Les créneaux", dir:"E", max:11, blocs:MVR,
  map:["###########","###########","#...#...###","#R#...#..D#","###########"],
  aide:"Le chemin dessine deux créneaux pareils : monter d'une case, avancer de 2 cases, descendre d'une case, avancer de 2 cases. Écris ce motif une seule fois (il y a 4 virages !), puis mets-le dans un « répéter ».",
  sol:[["repeter",2,[["gauche"],["avancer"],["droite"],["avancer"],["avancer"],["droite"],["avancer"],["gauche"],["avancer"],["avancer"]]]]},
 {titre:"Avant la boucle", dir:"E", max:9, blocs:MVR,
  map:["#########","#########","#########","######D##","#####..##","####..###","###..####","#R..#####","#########"],
  aide:"D'abord 2 cases vers la droite et un virage pour monter : ces blocs se placent AVANT la boucle. Ensuite vient l'escalier : son motif va dans un « répéter ». Une dernière case APRÈS la boucle.",
  sol:[["avancer"],["avancer"],["gauche"],["repeter",3,[["avancer"],["droite"],["avancer"],["gauche"]]],["avancer"]]},
 {titre:"Trouve l'erreur : compte les cases", type:"bug", dir:"E", max:5, blocs:MVR,
  map:["#########","#######D#","#######.#","#######.#","#R......#","#########"],
  depart:[["repeter",5,[["avancer"]]],["gauche"],["repeter",3,[["avancer"]]]],
  aide:"Les blocs sont les bons, mais UN nombre est faux. Lance le programme et regarde où le robot tourne. Compte les cases de la grande ligne droite.",
  sol:[["repeter",6,[["avancer"]]],["gauche"],["repeter",3,[["avancer"]]]]},
 {titre:"Prévois : deux boucles", type:"prevois", dir:"E", max:0, blocs:[],
  map:["########","#R....C#","#......#","#....B.#","#...A..#","########"],
  prog:[["repeter",3,[["avancer"]]],["droite"],["repeter",2,[["avancer"]]],["gauche"],["avancer"]], rep:"B",
  aide:"Fais la première boucle : 3 cases vers la droite. Le robot tourne à droite (il regarde vers le bas), fait 2 cases, tourne à gauche… et avance encore d'une case.",
  sol:null},
 {titre:"La boucle au milieu", dir:"E", max:11, blocs:MVR,
  map:["##########","#R..######","###..#####","####..####","#####...D#","##########"],
  aide:"Trois parties : 2 cases tout droit puis un virage vers le bas (AVANT la boucle) ; un escalier qui descend (DANS la boucle) ; puis un virage et 2 cases jusqu'au drapeau (APRÈS la boucle).",
  sol:[["avancer"],["avancer"],["droite"],["repeter",3,[["avancer"],["gauche"],["avancer"],["droite"]]],["gauche"],["avancer"],["avancer"]]},
 /* ---- niveaux SECRETS de la 6e (44 à 48) : la zone cachée, ouverte quand toute la séance 1 est réussie ; tous dans le noir ----
    noir : seules les cases autour du robot sont éclairées (true : elles restent éclairées ; "oubli" : le noir revient derrière lui) · miroir : « gauche » et « droite » sont inversés */
 {titre:"Dans le noir", secret:true, noir:true, dir:"E", max:8, blocs:MVR,
  map:["###########","#########D#","#######...#","###.#...#.#","###...#####","#R...######","###########"],
  consigne:"Le labyrinthe est plongé dans le <b>noir</b> : tu ne vois que les cases autour du robot. Le chemin est long et tu n'as droit qu'à <b>8 blocs</b>. Lance ton programme pour explorer : les cases découvertes restent éclairées. Attention aux culs-de-sac !",
  aide:"Explore avec quelques blocs, regarde ce qui s'éclaire, puis continue. Note le chemin sur une feuille. Tu verras qu'un même morceau de chemin revient plusieurs fois : mets-le dans un « répéter ».",
  sol:[["repeter",4,[["avancer"],["avancer"],["gauche"],["avancer"],["droite"]]]]},
 {titre:"Le miroir dans le noir", secret:true, noir:true, miroir:true, dir:"E", max:8, blocs:MVR,
  map:["##########","#R...#####","###.######","##....####","#####.####","#####....#","#######.##","#######D##","##########"],
  consigne:"Toujours dans le <b>noir</b>… et ce labyrinthe est un <b>miroir</b> : quand le programme dit « tourner à gauche », le robot tourne à droite, et inversement ! Tu as droit à <b>8 blocs</b>.",
  aide:"Avant chaque virage, demande-toi d'abord de quel côté le robot doit VRAIMENT tourner, puis prends le bloc contraire. Le chemin descend comme un escalier : cherche le motif qui se répète.",
  sol:[["repeter",3,[["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["droite"]]]]},
 {titre:"Le serpent", secret:true, noir:true, dir:"E", max:14, blocs:MVR,
  map:["########","#R.....#","#####.##","#......#","#.######","#......#","#####.##","#D.....#","########"],
  consigne:"Dans le <b>noir</b>, le chemin serpente de gauche à droite, avec des <b>culs-de-sac</b> au bout des couloirs. Tu as droit à <b>14 blocs</b> : il faudra peut-être mettre une boucle… dans une boucle !",
  aide:"Note la longueur de chaque couloir. Un aller-retour (vers la droite, puis vers la gauche) se répète deux fois. Dans cet aller-retour, chaque couloir peut lui-même se faire avec un « répéter ».",
  sol:[["repeter",2,[["repeter",4,[["avancer"]]],["droite"],["avancer"],["avancer"],["droite"],["repeter",4,[["avancer"]]],["gauche"],["avancer"],["avancer"],["gauche"]]]]},
 {titre:"Le robot à l'envers", secret:true, noir:true, dir:"O", max:5, blocs:MVR,
  map:["###########","#######..R#","#######..##","######..###","#####..####","###...#####","####D######","###########"],
  consigne:"Dans le <b>noir</b>, le robot regarde vers la <b>gauche de l'écran</b> : sa gauche à lui n'est donc pas ta gauche ! Tu n'as droit qu'à <b>5 blocs</b>.",
  aide:"Mets-toi à la place du robot : s'il regarde vers la gauche de l'écran, « tourner à gauche » le fait regarder vers le bas. Le chemin est un escalier qui descend : écris une marche, puis répète-la.",
  sol:[["repeter",5,[["avancer"],["gauche"],["avancer"],["droite"]]]]},
 {titre:"La nuit sans lune", secret:true, noir:"oubli", dir:"E", max:14, blocs:MVR,
  map:["###############","#######.#######","##...#...#...##","##.#.#.#.#.#.##","#R.#...#...#.D#","#####.###.#####","###############"],
  consigne:"La porte finale : une <b>nuit sans lune</b>. Le robot ne voit que les cases autour de lui, et <b>le noir revient derrière lui</b> : rien ne reste éclairé ! Tu as droit à <b>14 blocs</b>. Note le chemin sur une feuille.",
  aide:"Fais un plan sur une feuille quadrillée : à chaque essai, dessine les cases que tu as vues. Le chemin fait trois créneaux pareils : monter, aller à droite, redescendre. Écris un créneau une seule fois, puis mets-le dans un « répéter ».",
  sol:[["repeter",3,[["avancer"],["gauche"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["gauche"],["avancer"]]]]},
 /* ---- niveaux SECRETS 2 de la 6e (49 à 53) : la deuxième zone cachée, ouverte quand toute la séance 2 est réussie ; tous dans le noir ---- */
 {titre:"Trois boucles dans le noir", secret:true, noir:true, dir:"E", max:8, blocs:MVR,
  map:["############","######....D#","######.#####","###.##.#####","#R......####","############"],
  consigne:"Dans le <b>noir</b>, le chemin est fait de trois longues lignes droites, avec des culs-de-sac pour te piéger. Tu n'as droit qu'à <b>8 blocs</b>.",
  aide:"Explore et compte les cases de chaque ligne droite. Chaque ligne droite peut se faire avec un « répéter » : trois boucles à la suite, avec un virage entre deux boucles.",
  sol:[["repeter",5,[["avancer"]]],["gauche"],["repeter",3,[["avancer"]]],["droite"],["repeter",4,[["avancer"]]]]},
 {titre:"Le miroir et l'escalier", secret:true, noir:true, miroir:true, dir:"E", max:9, blocs:MVR,
  map:["##########","#####...D#","####..####","###..#####","#R...#####","##########"],
  consigne:"Dans le <b>noir</b> et dans un <b>miroir</b> : « tourner à gauche » fait tourner le robot à droite, et inversement ! Il y a des blocs avant la boucle, dans la boucle et après. Tu as droit à <b>9 blocs</b>.",
  aide:"Trois parties : une ligne droite (AVANT la boucle), un escalier qui monte (DANS la boucle), une ligne droite (APRÈS). Pour chaque virage, cherche d'abord le vrai sens, puis prends le bloc contraire.",
  sol:[["avancer"],["avancer"],["repeter",3,[["droite"],["avancer"],["gauche"],["avancer"]]],["avancer"],["avancer"]]},
 {titre:"Les grandes marches", secret:true, noir:true, dir:"E", max:7, blocs:MVR,
  map:["##########","#######D##","#######.##","#######.##","####.....#","####.#####","####.#####","#R....####","##########"],
  consigne:"Dans le <b>noir</b>, un escalier géant : chaque marche fait plusieurs cases. Tu n'as droit qu'à <b>7 blocs</b>… il faudra une boucle dans une boucle !",
  aide:"Compte les cases d'une marche : vers la droite, puis vers le haut. Chaque morceau de marche se fait avec un « répéter ». Ensuite, mets toute la marche dans un grand « répéter ».",
  sol:[["repeter",2,[["repeter",3,[["avancer"]]],["gauche"],["repeter",3,[["avancer"]]],["droite"]]]]},
 {titre:"Le robot qui regarde en bas", secret:true, noir:true, dir:"S", max:9, blocs:MVR,
  map:["########","#R######","#..#####","#.######","#.######","#..#####","##..####","###..###","####.D##","########"],
  consigne:"Dans le <b>noir</b>, le robot regarde vers le <b>bas de l'écran</b> : sa gauche à lui, c'est ta droite ! Une ligne droite, puis un escalier. Tu as droit à <b>9 blocs</b>.",
  aide:"Mets-toi à la place du robot : s'il regarde vers le bas, « tourner à gauche » le fait regarder vers la droite de l'écran. La ligne droite se fait avec une boucle, l'escalier avec une autre.",
  sol:[["repeter",4,[["avancer"]]],["gauche"],["repeter",3,[["avancer"],["droite"],["avancer"],["gauche"]]],["avancer"]]},
 {titre:"Le serpent de la nuit", secret:true, noir:"oubli", dir:"E", max:14, blocs:MVR,
  map:["#######","#R....#","####.##","#.....#","#.#####","#.....#","####.##","#D...##","#######"],
  consigne:"La porte finale : une <b>nuit sans lune</b>. Le robot ne voit que les cases autour de lui, et <b>le noir revient derrière lui</b> ! Le chemin serpente, avec des culs-de-sac au bout des couloirs. Tu as droit à <b>14 blocs</b>.",
  aide:"Dessine le plan sur une feuille à chaque essai. Un aller-retour (droite, descente, gauche, descente) se répète deux fois. Chaque couloir peut lui-même se faire avec un « répéter ».",
  sol:[["repeter",2,[["repeter",3,[["avancer"]]],["droite"],["repeter",2,[["avancer"]]],["droite"],["repeter",3,[["avancer"]]],["gauche"],["repeter",2,[["avancer"]]],["gauche"]]]]}
];

/* ==================================================================
   NIVEAUX DE 5e — P porte à code (codes dans « doors », dans l'ordre de lecture de la carte)
   v0 : nombre de départ · types : jeu · bug · prevois (deviner le nombre final) · coffre (trouver le départ)
   formule : la porte s'ouvre avec code = fn(départ), testé pour plusieurs départs
   fixe : seules ces valeurs sont autorisées dans les blocs de calcul
================================================================== */
const CALC = ["ajouter","enlever","multiplier"];
const L5 = [
 {titre:"La porte à code", v0:5, dir:"E", max:5, blocs:["avancer","ajouter"],
  map:["########","########","########","#R.P.D##","########","########","########","########"], doors:[8],
  aide:"Le robot part avec le nombre 5. La porte ne s'ouvre que s'il affiche 8 quand il arrive devant. Change son nombre AVANT qu'il arrive à la porte !",
  sol:[["avancer"],["ajouter",3],["avancer"],["avancer"],["avancer"]]},
 {titre:"Multiplier", v0:4, dir:"E", max:5, blocs:["avancer","ajouter","multiplier"],
  map:["########","########","########","#R.P.D##","########","########","########","########"], doors:[12],
  aide:"Pour passer de 4 à 12, on peut ajouter… ou multiplier. Essaie avec « multiplier le nombre par ».",
  sol:[["multiplier",3],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Deux portes", v0:2, dir:"E", max:8, blocs:["avancer","ajouter","enlever","multiplier"],
  map:["########","########","########","#R.P.P.D","########","########","########","########"], doors:[7,14],
  aide:"Il y a deux portes : 7, puis 14. Le nombre du robot doit valoir 7 devant la première, puis 14 devant la seconde. Entre les deux, quel calcul transforme 7 en 14 ?",
  sol:[["avancer"],["ajouter",5],["avancer"],["avancer"],["multiplier",2],["avancer"],["avancer"],["avancer"]]},
 {titre:"L'ordre compte !", v0:3, dir:"E", max:7, fixe:{ajouter:2, multiplier:2}, blocs:["avancer","ajouter","multiplier"],
  map:["########","########","########","#R..P.D#","########","########","########","########"], doors:[10],
  aide:"Tu as les blocs « ajouter 2 » et « multiplier par 2 », sans changer les nombres. 3 + 2 puis × 2, ou bien 3 × 2 puis + 2 : est-ce le même résultat ?",
  sol:[["ajouter",2],["multiplier",2],["avancer"],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Prévois le nombre", type:"prevois", v0:6, dir:"E", max:0, blocs:[],
  map:["########","########","########","#R....D#","########","########","########","########"],
  prog:[["ajouter",4],["avancer"],["multiplier",3],["avancer"],["enlever",5],["avancer"],["avancer"],["avancer"]], rep:25,
  aide:"Ne lance rien : calcule toi-même, bloc par bloc. Le robot part avec 6. Note le nombre après chaque calcul.",
  sol:null},
 {titre:"Le coffre-fort", type:"coffre", dir:"E", max:0, blocs:[],
  map:["########","########","########","#R...PD#","########","########","########","########"], doors:[20],
  prog:[["multiplier",2],["ajouter",4],["repeter",4,[["avancer"]]],["avancer"]], rep:8,
  aide:"Cette fois, le programme est fixé : c'est le nombre de départ que tu dois trouver ! À l'arrivée devant la porte, le robot doit afficher 20. Remonte le calcul à l'envers : avant « ajouter 4 », il affichait… ?",
  sol:null},
 {titre:"Répéter un calcul", v0:1, dir:"E", max:4, fixe:{multiplier:2}, blocs:["avancer","multiplier","repeter"],
  map:["########","########","########","#R.P.D##","########","########","########","########"], doors:[16],
  aide:"Le robot part avec 1 et la porte demande 16, avec le bloc « multiplier par 2 » seulement. Avec 4 blocs au maximum, il faut des « répéter ». 1 × 2 = 2, 2 × 2 = 4… combien de fois faut-il doubler ?",
  sol:[["repeter",4,[["multiplier",2]]],["repeter",4,[["avancer"]]]]},
 {titre:"Calculer en marchant", v0:5, dir:"E", max:5, blocs:["avancer","ajouter","enlever","multiplier","repeter"],
  map:["########","########","########","#RPPP.D#","########","########","########","########"], doors:[10,15,20],
  aide:"Trois portes à la suite : 10, 15, 20. À chaque fois, le nombre augmente de la même quantité. Le motif « calculer, puis avancer » se répète.",
  sol:[["repeter",3,[["ajouter",5],["avancer"]]],["avancer"],["avancer"]]},
 {titre:"Prévois avec une boucle", type:"prevois", v0:2, dir:"E", max:0, blocs:[],
  map:["########","########","########","#R....D#","########","########","########","########"],
  prog:[["repeter",3,[["multiplier",2],["enlever",1]]],["repeter",5,[["avancer"]]]], rep:9,
  aide:"Fais les tours de boucle un par un. Tour 1 : 2 × 2 = 4, puis 4 − 1 = 3. Tour 2 : on repart de 3…",
  sol:null},
 {titre:"Trouve l'erreur !", type:"bug", v0:4, dir:"E", max:7, blocs:["avancer","ajouter","enlever","multiplier"],
  map:["########","########","########","#R..P.D#","########","########","########","########"], doors:[30],
  depart:[["multiplier",3],["ajouter",6],["avancer"],["avancer"],["avancer"],["avancer"],["avancer"]],
  aide:"Le programme utilise les bons calculs, mais pas dans le bon ordre ! Le robot affiche 18 au lieu de 30. Que se passe-t-il si on fait d'abord « ajouter 6 » ?",
  sol:[["ajouter",6],["multiplier",3],["avancer"],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Le coffre-fort, avec une boucle", type:"coffre", dir:"E", max:0, blocs:[],
  map:["########","########","########","#R..P.D#","########","########","########","########"], doors:[46],
  prog:[["repeter",2,[["multiplier",3]]],["ajouter",1],["repeter",5,[["avancer"]]]], rep:5,
  aide:"Remonte le programme à l'envers : 46, c'est un nombre auquel on a ajouté 1… Avant, il y avait deux multiplications par 3.",
  sol:null},
 {titre:"La formule magique", type:"formule", dir:"E", max:6, blocs:["avancer","ajouter","enlever","multiplier","repeter"],
  map:["########","########","########","#R..P.D#","########","########","########","########"], doors:["f"], fn:v=>2*v+3, formule:"le double du nombre de départ, plus 3", tests:[4,7,10],
  aide:"La porte change de code ! Elle s'ouvre si le robot affiche « le double du nombre de départ, plus 3 ». Ton programme sera essayé avec 3 nombres de départ différents : il doit marcher à chaque fois. Le double, c'est multiplier par 2.",
  sol:[["multiplier",2],["ajouter",3],["repeter",5,[["avancer"]]]]},
 {titre:"La formule magique 2", type:"formule", dir:"E", max:6, blocs:["avancer","ajouter","enlever","multiplier","repeter"],
  map:["########","########","########","#R..P.D#","########","########","########","########"], doors:["f"], fn:v=>3*(v+2), formule:"le triple de (nombre de départ + 2)", tests:[1,5,8],
  aide:"Les parenthèses indiquent ce qu'on calcule en premier. 3 × (départ + 2) : d'abord on ajoute 2, ensuite on multiplie par 3.",
  sol:[["ajouter",2],["multiplier",3],["repeter",5,[["avancer"]]]]},
 {titre:"Défi : l'escalier des portes", defi:true, voir:true, v0:3, dir:"E", max:7, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier","repeter"],
  map:["########","########","#####PD#","####P.##","###P.###","##R.####","########","########"], doors:[24,12,6],
  aide:"Trois portes sur l'escalier : 6, puis 12, puis 24. Chaque marche se fait de la même façon, et le nombre est multiplié par la même chose à chaque marche. Où faut-il placer le calcul dans le motif ?",
  sol:[["repeter",3,[["avancer"],["multiplier",2],["gauche"],["avancer"],["droite"]]],["avancer"]]},
 {titre:"Défi : le coffre-fort final", defi:true, voir:true, type:"coffre", dir:"E", max:0, blocs:[],
  map:["########","########","########","#R..P.D#","########","########","########","########"], doors:[47],
  prog:[["repeter",3,[["multiplier",2],["ajouter",1]]],["repeter",5,[["avancer"]]]], rep:5,
  aide:"Remonte à l'envers, tour de boucle par tour de boucle. Le dernier calcul est « ajouter 1 » : avant, le robot affichait 46. Et avant « multiplier par 2 » ?",
  sol:null},
 /* ---- niveaux ajoutés pour les séances (15 et 16 : séance 1 ; 17 : séance 2) ---- */
 {titre:"Trois portes", v0:1, dir:"E", max:11, blocs:["avancer","ajouter","enlever","multiplier"],
  map:["##########","#R.P.P.P.D","##########"], doors:[4,8,5],
  aide:"Les portes demandent 4, puis 8, puis 5. Avant chaque porte, change le nombre du robot : de 1 à 4, puis de 4 à 8, puis de 8 à 5. Il faudra enlever, cette fois !",
  sol:[["ajouter",3],["avancer"],["avancer"],["multiplier",2],["avancer"],["avancer"],["enlever",3],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Le coffre-fort 2", type:"coffre", dir:"E", max:0, blocs:[],
  map:["########","#R...PD#","########"], doors:[28],
  prog:[["enlever",3],["multiplier",4],["repeter",4,[["avancer"]]],["avancer"]], rep:10,
  aide:"Remonte le programme à l'envers. Le dernier calcul est « multiplier par 4 » : avant, le robot affichait 28 ÷ 4 = 7. Et avant « enlever 3 », il affichait… ?",
  sol:null},
 {titre:"Prévois avec deux boucles", type:"prevois", v0:5, dir:"E", max:0, blocs:[],
  map:["########","#R....D#","########"],
  prog:[["repeter",2,[["ajouter",3]]],["repeter",3,[["multiplier",2]]],["repeter",5,[["avancer"]]]], rep:88,
  aide:"Première boucle : on ajoute 3, deux fois de suite. Deuxième boucle : on multiplie par 2, trois fois de suite. Note le nombre du robot après chaque calcul.",
  sol:null},
 /* ---- niveaux bonus « En autonomie » (18 à 22, puis 23 à 35 plus bas) ---- */
 {titre:"Le virage des nombres", v0:2, dir:"E", max:7, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier","repeter"],
  map:["######","#R.P##","###.##","###P##","###.##","###D##","######"], doors:[6,18],
  aide:"La porte du haut demande 6, celle du bas demande 18. Quel calcul fait passer de 2 à 6, puis de 6 à 18 ? N'oublie pas de tourner au coin, et pense au bloc « répéter » pour la fin du chemin.",
  sol:[["multiplier",3],["avancer"],["avancer"],["droite"],["multiplier",3],["repeter",4,[["avancer"]]]]},
 {titre:"La formule cachée", type:"formule", dir:"E", max:6, fixe:{ajouter:2}, blocs:["avancer","ajouter","multiplier","repeter"],
  map:["########","#R..P.D#","########"], doors:["f"], fn:v=>5*v+10, formule:"5 fois le nombre de départ, plus 10", tests:[1,4,7],
  aide:"Ici, le bloc « ajouter » ajoute seulement 2. Astuce : 5 × départ + 10, c'est la même chose que 5 × (départ + 2). Vérifie avec 1 : 5 × 1 + 10 = 15, et 5 × (1 + 2) = 15.",
  sol:[["ajouter",2],["multiplier",5],["repeter",5,[["avancer"]]]]},
 {titre:"Le coffre-fort à étages", type:"coffre", dir:"E", max:0, blocs:[],
  map:["########","#R..P.D#","########"], doors:[60],
  prog:[["repeter",3,[["ajouter",2],["multiplier",2]]],["repeter",5,[["avancer"]]]], rep:4,
  aide:"Remonte à l'envers, tour de boucle par tour de boucle. Dans chaque tour, le dernier calcul est « multiplier par 2 » : avant, le robot affichait 60 ÷ 2 = 30, et avant « ajouter 2 », il affichait 28…",
  sol:null},
 {titre:"Prévois le grand calcul", type:"prevois", v0:2, dir:"E", max:0, blocs:[],
  map:["########","#R....D#","########"],
  prog:[["repeter",2,[["multiplier",3],["ajouter",1],["multiplier",2]]],["repeter",5,[["avancer"]]]], rep:86,
  aide:"La boucle contient trois calculs : × 3, puis + 1, puis × 2. Elle est faite 2 fois. Tour 1 : 2 × 3 = 6, puis 6 + 1 = 7, puis 7 × 2 = 14. Tour 2 : on repart de 14…",
  sol:null},
 {titre:"Trouve l'erreur : la boucle", type:"bug", v0:3, dir:"E", max:4, fixe:{multiplier:2}, blocs:["avancer","multiplier","repeter"],
  map:["########","#R..P.D#","########"], doors:[48],
  depart:[["repeter",3,[["multiplier",2]]],["repeter",5,[["avancer"]]]],
  aide:"Le robot affiche 24 au lieu de 48. 3 × 2 = 6, 6 × 2 = 12… Combien de fois faut-il doubler 3 pour obtenir 48 ?",
  sol:[["repeter",4,[["multiplier",2]]],["repeter",5,[["avancer"]]]]},
 /* ---- niveaux « En autonomie » ajoutés (indices 23 à 35 ; toujours à la fin pour garder la progression enregistrée) ---- */
 {titre:"Trop tard !", type:"bug", v0:10, dir:"E", max:8, blocs:["avancer","ajouter","enlever","multiplier"],
  map:["#########","#R.P.P.D#","#########"], doors:[6,18],
  depart:[["avancer"],["avancer"],["enlever",4],["avancer"],["avancer"],["multiplier",3],["avancer"],["avancer"]],
  aide:"Les bons calculs sont là, mais le robot les fait trop tard : quand il arrive devant une porte, son nombre n'a pas encore changé ! Un calcul doit être fait AVANT d'arriver devant la porte. Déplace les deux blocs de calcul.",
  sol:[["avancer"],["enlever",4],["avancer"],["avancer"],["multiplier",3],["avancer"],["avancer"],["avancer"]]},
 {titre:"Le chemin des calculs", v0:1, dir:"E", max:8, fixe:{ajouter:3, multiplier:2}, blocs:["avancer","ajouter","multiplier"],
  map:["#######","#R.P.D#","#######"], doors:[22],
  aide:"Tu as seulement « ajouter 3 » et « multiplier par 2 », et le robot doit passer de 1 à 22 avec 4 calculs. Astuce : pars de la fin ! 22, c'est 11 × 2… Et 11, c'est 8 + 3…",
  sol:[["ajouter",3],["multiplier",2],["ajouter",3],["multiplier",2],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Sous zéro !", v0:5, dir:"E", max:5, blocs:["avancer","ajouter","enlever","multiplier","repeter"],
  map:["#########","#RP..P.D#","#########"], doors:[-2,3],
  aide:"La première porte demande −2 : un nombre plus petit que zéro ! Pour passer de 5 à −2, il faut enlever… Compte sur une droite graduée. Ensuite, pour passer de −2 à 3, il faut ajouter…",
  sol:[["enlever",7],["avancer"],["ajouter",5],["repeter",5,[["avancer"]]]]},
 {titre:"Trouve les erreurs : le virage", type:"bug", v0:6, dir:"E", max:6, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier","repeter"],
  map:["######","#R...#","####.#","####P#","####.#","####D#","######"], doors:[24],
  depart:[["repeter",3,[["avancer"]]],["gauche"],["ajouter",4],["repeter",4,[["avancer"]]]],
  aide:"Ce programme contient DEUX erreurs : une dans le chemin, une dans le calcul. Lance-le et regarde où le robot se trompe. Ensuite : le robot part avec 6 et la porte demande 24. Or 6 + 4 = 10. Quel calcul avec le nombre 4 transforme 6 en 24 ?",
  sol:[["repeter",3,[["avancer"]]],["droite"],["multiplier",4],["repeter",4,[["avancer"]]]]},
 {titre:"Prévois en chemin", type:"prevois", v0:2, dir:"E", max:0, blocs:[],
  map:["######","#R.###","##..##","###.D#","######"],
  prog:[["repeter",2,[["avancer"],["multiplier",3],["droite"],["avancer"],["enlever",2],["gauche"]]],["avancer"]], rep:10,
  aide:"Les blocs bleus font bouger le robot mais ne changent pas son nombre : ne regarde que les blocs de calcul (orange). Tour 1 : 2 × 3 = 6, puis 6 − 2 = 4. Tour 2 : on repart de 4…",
  sol:null},
 {titre:"Le coffre-fort à virgule", type:"coffre", dir:"E", max:0, blocs:[],
  map:["########","#R...PD#","########"], doors:[9],
  prog:[["multiplier",4],["enlever",1],["repeter",5,[["avancer"]]]], rep:2.5,
  aide:"Remonte le programme à l'envers. Avant « enlever 1 », le robot affichait 9 + 1 = 10. Quel nombre multiplié par 4 donne 10 ? Ce n'est pas un nombre entier : c'est 10 ÷ 4. Écris-le avec une virgule.",
  sol:null},
 {titre:"Pair ou impair ?", v0:1, dir:"E", max:11, fixe:{ajouter:2, multiplier:3}, blocs:["avancer","gauche","droite","ajouter","multiplier","repeter"],
  map:["#######","#.P..##","#R##.D#","#.P..##","#######"], doors:[10,15],
  aide:"Deux chemins, deux portes : 10 en haut, 15 en bas. Avec « ajouter 2 » et « multiplier par 3 », en partant de 1, peux-tu obtenir 10 ? Essaie : 1, 3, 5, 7… 1 × 3 = 3… Un nombre impair plus 2, ou fois 3, reste-t-il impair ? Choisis bien ton chemin !",
  sol:[["repeter",7,[["ajouter",2]]],["droite"],["avancer"],["gauche"],["repeter",3,[["avancer"]]],["gauche"],["avancer"],["droite"],["avancer"]]},
 {titre:"Toujours le même code", type:"formule", dir:"E", max:4, blocs:["avancer","ajouter","enlever","multiplier","repeter"],
  map:["########","#R..P.D#","########"], doors:["f"], fn:v=>5, formule:"5, quel que soit le nombre de départ", tests:[2,7,13],
  aide:"Le robot part avec 2, puis 7, puis 13, et il doit toujours afficher 5. Il faudrait d'abord transformer n'importe quel nombre en 0… Quelle multiplication donne toujours 0 ?",
  sol:[["multiplier",0],["ajouter",5],["repeter",5,[["avancer"]]]]},
 {titre:"Le compte à rebours", v0:50, dir:"E", max:4, fixe:{enlever:6}, blocs:["avancer","enlever","repeter"],
  map:["#######","#RP..D#","#######"], doors:[2],
  aide:"Le robot part avec 50 et la porte demande 2. Tu as seulement le bloc « enlever 6 ». Combien de fois faut-il enlever 6 ? De 50 à 2, il faut descendre de 48…",
  sol:[["repeter",8,[["enlever",6]]],["repeter",4,[["avancer"]]]]},
 {titre:"Prévois : une boucle dans une boucle", type:"prevois", v0:1, dir:"E", max:0, blocs:[],
  map:["########","#R....D#","########"],
  prog:[["repeter",2,[["repeter",3,[["ajouter",2]]],["multiplier",2]]],["repeter",5,[["avancer"]]]], rep:40,
  aide:"La grande boucle est faite 2 fois. À chaque tour : on ajoute 2, trois fois de suite, puis on multiplie par 2. Tour 1 : 1 + 2 + 2 + 2 = 7, puis 7 × 2 = 14. Tour 2 : on repart de 14…",
  sol:null},
 {titre:"Huit fois plus, et 3", type:"formule", dir:"E", max:5, fixe:{multiplier:2}, blocs:["avancer","ajouter","multiplier","repeter"],
  map:["########","#R..P.D#","########"], doors:["f"], fn:v=>8*v+3, formule:"8 fois le nombre de départ, plus 3", tests:[1,4,10],
  aide:"Ici, tu n'as que « multiplier par 2 ». Multiplier par 2, puis encore par 2, puis encore par 2 : c'est multiplier par combien ? Utilise un « répéter ». N'oublie pas d'ajouter 3 ensuite.",
  sol:[["repeter",3,[["multiplier",2]]],["ajouter",3],["repeter",5,[["avancer"]]]]},
 {titre:"Le tour des portes", v0:2, dir:"E", max:5, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier","repeter"],
  map:["#######","#RP...#","#####P#","#####.#","#####.#","#D..P.#","#######"], doors:[6,18,54],
  aide:"Le robot fait 3 côtés d'un carré. Sur chaque côté, une porte juste après le coin : 6, puis 18, puis 54. Chaque fois, le code est multiplié par 3. Un côté : « calculer, avancer 4 fois, tourner ». Mets ce motif dans une boucle… avec une boucle à l'intérieur !",
  sol:[["repeter",3,[["multiplier",3],["repeter",4,[["avancer"]]],["droite"]]]]},
 {titre:"Défi : la formule à réduire", defi:true, voir:true, type:"formule", dir:"E", max:4, blocs:["avancer","ajouter","enlever","multiplier","repeter"],
  map:["########","#R..P.D#","########"], doors:["f"], fn:v=>3*(v+4)+3*v, formule:"3 × (nombre de départ + 4) + 3 × nombre de départ", tests:[1,4,10],
  aide:"Le robot ne garde qu'un seul nombre : après avoir calculé 3 × (départ + 4), il a oublié le nombre de départ ! Il faut donc d'abord réduire l'expression. 3 × (x + 4) + 3 × x = 3x + 12 + 3x = … Il te reste 2 blocs de calcul.",
  sol:[["multiplier",6],["ajouter",12],["repeter",5,[["avancer"]]]]},
 /* ---- niveaux ajoutés en novembre 2026 pour allonger les séances (36 à 43 : séance 1 ; 44 à 48 : séance 2) ---- */
 {titre:"Enlever", v0:12, dir:"E", max:5, blocs:["avancer","enlever"],
  map:["#######","#R.P.D#","#######"], doors:[7],
  aide:"Le robot part avec 12 et la porte demande 7. Il faut diminuer son nombre : avec « enlever », de combien ?",
  sol:[["enlever",5],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Un virage", v0:5, dir:"E", max:8, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier"],
  map:["######","#R..##","###P##","###.##","###D##","######"], doors:[15],
  aide:"Le robot doit tourner au coin pour descendre vers la porte. Il part avec 5 et la porte demande 15 : quel calcul transforme 5 en 15 ? Fais-le avant d'arriver devant la porte.",
  sol:[["multiplier",3],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Trouve l'erreur : le mauvais calcul", type:"bug", v0:6, dir:"E", max:6, blocs:["avancer","ajouter","enlever","multiplier"],
  map:["########","#R..P.D#","########"], doors:[18],
  depart:[["ajouter",3],["avancer"],["avancer"],["avancer"],["avancer"],["avancer"]],
  aide:"Le robot arrive devant la porte avec 9 au lieu de 18, car 6 + 3 = 9. Garde le nombre 3, mais change le calcul : lequel transforme 6 en 18 ?",
  sol:[["multiplier",3],["avancer"],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Prévois le nombre 2", type:"prevois", v0:10, dir:"E", max:0, blocs:[],
  map:["########","#R....D#","########"],
  prog:[["enlever",4],["avancer"],["multiplier",5],["avancer"],["ajouter",2],["avancer"],["avancer"],["avancer"]], rep:32,
  aide:"Ne lance rien : calcule toi-même, bloc par bloc. Le robot part avec 10. Les blocs « avancer » ne changent pas son nombre : note le nombre après chaque calcul.",
  sol:null},
 {titre:"Le coffre-fort 3", type:"coffre", dir:"E", max:0, blocs:[],
  map:["########","#R...PD#","########"], doors:[27],
  prog:[["ajouter",5],["multiplier",3],["repeter",4,[["avancer"]]],["avancer"]], rep:4,
  aide:"Remonte le programme à l'envers. Le dernier calcul est « multiplier par 3 » : avant, le robot affichait 27 ÷ 3 = 9. Et avant « ajouter 5 », il affichait… ?",
  sol:null},
 {titre:"Deux portes, deux virages", v0:3, dir:"E", max:14, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier"],
  map:["#######","#R.P..#","#####.#","#D.P..#","#######"], doors:[9,3],
  aide:"Le robot part avec 3. La porte du haut demande 9, celle du bas demande 3. Avant la première porte : quel calcul fait passer de 3 à 9 ? Ensuite, avant la deuxième : de 9 à 3. Et n'oublie pas les deux virages.",
  sol:[["multiplier",3],["avancer"],["avancer"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["droite"],["enlever",6],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Les calculs imposés", v0:2, dir:"E", max:7, fixe:{ajouter:4, multiplier:3}, blocs:["avancer","ajouter","multiplier"],
  map:["#######","#R.P.D#","#######"], doors:[30],
  aide:"Tu as seulement « ajouter 4 » et « multiplier par 3 », et le robot doit passer de 2 à 30 avec 3 calculs. Astuce : pars de la fin ! 30, c'est 10 × 3… Et comment obtenir 10 à partir de 2 ?",
  sol:[["ajouter",4],["ajouter",4],["multiplier",3],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Trouve l'erreur : trop tôt", type:"bug", v0:4, dir:"E", max:8, blocs:["avancer","ajouter","enlever","multiplier"],
  map:["#########","#R.P.P.D#","#########"], doors:[8,16],
  depart:[["ajouter",4],["multiplier",2],["avancer"],["avancer"],["avancer"],["avancer"],["avancer"],["avancer"]],
  aide:"Les bons calculs sont là, mais le robot les fait tous au début : il arrive devant la première porte avec 16 au lieu de 8 ! Le calcul « multiplier par 2 » doit être fait APRÈS la première porte, et avant la deuxième.",
  sol:[["ajouter",4],["avancer"],["avancer"],["multiplier",2],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"Répéter une addition", v0:0, dir:"E", max:4, fixe:{ajouter:3}, blocs:["avancer","ajouter","repeter"],
  map:["#######","#R.P.D#","#######"], doors:[12],
  aide:"Le robot part avec 0 et la porte demande 12, avec le bloc « ajouter 3 » seulement. Combien de fois faut-il ajouter 3 ? Avec 4 blocs au maximum, il faut deux boucles « répéter ».",
  sol:[["repeter",4,[["ajouter",3]]],["repeter",4,[["avancer"]]]]},
 {titre:"Le motif à deux pas", v0:2, dir:"E", max:6, blocs:["avancer","ajouter","enlever","multiplier","repeter"],
  map:["###########","#R.P.P.P.D#","###########"], doors:[6,10,14],
  aide:"Les portes demandent 6, 10, 14 : à chaque fois, 4 de plus. Le motif qui se répète : avancer d'une case, calculer, avancer jusque dans la porte. Combien de fois ? Et que reste-t-il après la dernière porte ?",
  sol:[["repeter",3,[["avancer"],["ajouter",4],["avancer"]]],["avancer"],["avancer"]]},
 {titre:"Prévois : ajouter puis doubler", type:"prevois", v0:1, dir:"E", max:0, blocs:[],
  map:["########","#R....D#","########"],
  prog:[["repeter",3,[["ajouter",2],["multiplier",2]]],["repeter",5,[["avancer"]]]], rep:36,
  aide:"Fais les tours de boucle un par un. Tour 1 : 1 + 2 = 3, puis 3 × 2 = 6. Tour 2 : on repart de 6… Note le nombre après chaque calcul.",
  sol:null},
 {titre:"Trouve l'erreur : un calcul de trop", type:"bug", v0:2, dir:"E", max:5, blocs:["avancer","ajouter","multiplier","repeter"],
  map:["########","#R..P.D#","########"], doors:[20],
  depart:[["repeter",2,[["ajouter",3],["multiplier",2]]],["repeter",5,[["avancer"]]]],
  aide:"Le robot affiche 26 au lieu de 20. Le calcul voulu : ajouter 3 UNE seule fois (2 + 3 = 5), puis doubler deux fois (5 × 2 × 2 = 20). Un bloc est mal placé : il doit sortir de la boucle.",
  sol:[["ajouter",3],["repeter",2,[["multiplier",2]]],["repeter",5,[["avancer"]]]]},
 {titre:"Le coffre-fort à boucle 2", type:"coffre", dir:"E", max:0, blocs:[],
  map:["########","#R...PD#","########"], doors:[40],
  prog:[["repeter",3,[["enlever",2]]],["multiplier",5],["repeter",4,[["avancer"]]],["avancer"]], rep:14,
  aide:"Remonte le programme à l'envers. Avant « multiplier par 5 », le robot affichait 40 ÷ 5 = 8. Avant la boucle, qui enlève 2 trois fois de suite (donc 6 en tout), il affichait… ?",
  sol:null},
 /* ---- niveaux SECRETS de la 5e (49 à 53) : la zone cachée, ouverte quand toute la séance 1 est réussie ; tous dans le noir ----
    noir : seules les cases autour du robot sont éclairées (true : elles restent éclairées ; "oubli" : le noir revient derrière lui)
    miroir : « gauche » et « droite » sont inversés · muet : un code de porte est effacé (indice dans la consigne) */
 {titre:"Dans le noir", secret:true, noir:true, v0:2, dir:"E", max:20, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier"],
  map:["###########","#...###..D#","#.#.###P###","###...P...#","###.#####.#","#R....###.#","###########"], doors:[7,10],
  consigne:"Le labyrinthe est plongé dans le <b>noir</b> : tu ne vois que les cases autour du robot. Il part avec le nombre <b>2</b>. Il y a <b>deux portes</b> et des culs-de-sac. Lance ton programme pour explorer : les cases découvertes restent éclairées.",
  aide:"Explore petit à petit : écris quelques blocs, lance, regarde ce qui s'éclaire, puis continue. Note sur une feuille ce que tu découvres (les virages, les codes). Chaque calcul doit être fait AVANT d'arriver devant sa porte.",
  sol:[["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["droite"],["multiplier",5],["avancer"],["avancer"],["avancer"],["avancer"],["gauche"],["enlever",3],["avancer"],["avancer"],["droite"],["avancer"],["avancer"]]},
 {titre:"Le miroir dans le noir", secret:true, noir:true, miroir:true, v0:3, dir:"E", max:19, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier"],
  map:["#########","#R...####","###.#..D#","###P#P###","###.....#","###.#####","#########"], doors:[12,5],
  consigne:"Toujours dans le <b>noir</b>… et ce labyrinthe est un <b>miroir</b> : quand le programme dit « tourner à gauche », le robot tourne à droite, et inversement ! Il part avec le nombre <b>3</b>.",
  aide:"Avant chaque virage, demande-toi d'abord de quel côté le robot doit VRAIMENT tourner, puis prends le bloc contraire. Explore avec peu de blocs, et note les codes des portes dès qu'ils apparaissent.",
  sol:[["multiplier",4],["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["droite"],["enlever",7],["avancer"],["avancer"],["gauche"],["avancer"],["avancer"]]},
 {titre:"Les trois portes", secret:true, noir:true, v0:5, dir:"E", max:21, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier"],
  map:["###########","#R.P.....##","#####.#####","###....P..#","###.####.##","########PD#","###########"], doors:[2,18,6],
  consigne:"Dans le <b>noir</b>, <b>trois portes</b> t'attendent, et leurs codes montent et descendent ! Le robot part avec le nombre <b>5</b>. Explore pour découvrir les trois codes.",
  aide:"Note chaque code dès qu'il apparaît. Avant chaque porte, demande-toi : faut-il ajouter, enlever ou multiplier pour passer du nombre du robot au code ? Un des calculs est une multiplication.",
  sol:[["enlever",3],["avancer"],["avancer"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["gauche"],["multiplier",9],["avancer"],["avancer"],["avancer"],["droite"],["enlever",12],["avancer"],["avancer"],["gauche"],["avancer"]]},
 {titre:"Le coffre muet", secret:true, noir:true, muet:true, v0:7, dir:"N", max:19, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier"],
  map:["###########","#..##...PD#","#.###.#####","#...P...###","#.#.###.###","#R#..######","###########"], doors:[60,"f"], fn:v=>63,
  consigne:"Dans le <b>noir</b>, et le code de la première porte a été <b>effacé</b> ! Un indice est gravé dessus : <b>« Je suis le plus grand multiple de 9 qui est plus petit que 70. »</b> Le robot part avec le nombre <b>7</b> et regarde vers le haut.",
  aide:"Récite la table de 9 : 9, 18, 27… Lequel est le plus grand avant 70 ? Ensuite, trouve le calcul qui transforme 7 en ce nombre. La deuxième porte a un code écrit : tu le verras en t'approchant.",
  sol:[["avancer"],["avancer"],["droite"],["multiplier",9],["avancer"],["avancer"],["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["droite"],["enlever",3],["avancer"],["avancer"],["avancer"],["avancer"]]},
 {titre:"La nuit sans lune", secret:true, noir:"oubli", v0:4, dir:"E", max:30, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier"],
  map:["#############","###........##","#.#.###.#####","#.#.###P#.PD#","#R....#.#.###","#.#####.....#","#.#####.#####","#.....#.#####","#############"], doors:[20,13],
  consigne:"La porte finale : une <b>nuit sans lune</b>. Le robot ne voit que les cases autour de lui, et <b>le noir revient derrière lui</b> : rien ne reste éclairé ! Il part avec le nombre <b>4</b>. Note le chemin et les codes sur une feuille.",
  aide:"Fais un plan sur une feuille quadrillée : à chaque essai, dessine les cases que tu as vues. Avance par petits bouts : quelques blocs, lance, note, puis ajoute la suite. Il y a deux portes et plusieurs culs-de-sac.",
  sol:[["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["avancer"],["avancer"],["droite"],["multiplier",5],["avancer"],["avancer"],["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["droite"],["enlever",7],["avancer"],["avancer"]]},
 /* ---- niveaux SECRETS 2 de la 5e (54 à 58) : la deuxième zone cachée, ouverte quand toute la séance 2 est réussie ; tous dans le noir, avec des boucles ---- */
 {titre:"Les portes en escalier", secret:true, noir:true, v0:3, dir:"E", max:8, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier","repeter"],
  map:["########","#####.D#","####.P.#","###.P###","#..P####","#RP#####","########"], doors:[19,15,11,7],
  consigne:"Dans le <b>noir</b>, un escalier de <b>portes</b> ! Le robot part avec le nombre <b>3</b>. Chaque marche a sa porte, et les codes suivent une règle. Tu n'as droit qu'à <b>8 blocs</b>.",
  aide:"Note les codes des portes au fur et à mesure : de combien augmentent-ils à chaque marche ? Une marche = un calcul, puis le déplacement. Mets tout ça dans un « répéter ».",
  sol:[["repeter",4,[["ajouter",4],["avancer"],["gauche"],["avancer"],["droite"]]],["avancer"]]},
 {titre:"Le miroir qui triple", secret:true, noir:true, miroir:true, v0:1, dir:"E", max:9, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier","repeter"],
  map:["######","#RP..#","####P#","#D##.#","#..P.#","######"], doors:[3,9,27],
  consigne:"Dans le <b>noir</b> et dans un <b>miroir</b> : « gauche » et « droite » sont inversés ! Le robot part avec le nombre <b>1</b> et fait le tour d'un massif. Tu as droit à <b>9 blocs</b>.",
  aide:"Chaque côté du tour se fait pareil : un calcul, puis trois cases, puis un virage. Regarde les codes 3, 9… : par combien faut-il multiplier à chaque fois ? Pour le virage, cherche le vrai sens puis prends le bloc contraire.",
  sol:[["repeter",3,[["multiplier",3],["avancer"],["avancer"],["avancer"],["gauche"]]],["avancer"]]},
 {titre:"Deux boucles, deux calculs", secret:true, noir:true, v0:2, dir:"E", max:10, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier","repeter"],
  map:["#######","#####D#","#####P#","####..#","###.#P#","#RPPP.#","#######"], doors:[44,22,5,8,11],
  consigne:"Dans le <b>noir</b>, cinq <b>portes</b> : d'abord une ligne vers la droite, puis une ligne vers le haut. Le robot part avec le nombre <b>2</b>. Tu as droit à <b>10 blocs</b>.",
  aide:"Les trois premières portes : leurs codes augmentent toujours du même nombre. Les deux dernières : le code double. Une boucle pour chaque ligne droite, avec le bon calcul dedans.",
  sol:[["repeter",3,[["ajouter",3],["avancer"]]],["avancer"],["gauche"],["repeter",2,[["multiplier",2],["avancer"],["avancer"]]]]},
 {titre:"La porte effacée", secret:true, noir:true, muet:true, v0:1, dir:"E", max:14, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier","repeter"],
  map:["#########","###.P.PD#","###.#.###","#R...####","#########"], doors:["f",40], fn:v=>32,
  consigne:"Dans le <b>noir</b>, le code de la première porte a été <b>effacé</b> ! Un indice est gravé dessus : <b>« Pars de 1 et double, double, double… Je suis le premier nombre plus grand que 30 que tu obtiens. »</b> Le robot part avec le nombre <b>1</b>. Tu as droit à <b>14 blocs</b>.",
  aide:"Double à partir de 1 : 2, 4, 8… Combien de fois faut-il doubler pour dépasser 30 ? Un « répéter » fera tous ces doublements. La deuxième porte a un code écrit : tu le verras en t'approchant.",
  sol:[["repeter",5,[["multiplier",2]]],["avancer"],["avancer"],["gauche"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["ajouter",8],["avancer"],["avancer"]]},
 {titre:"La nuit des trois portes", secret:true, noir:"oubli", v0:5, dir:"E", max:15, blocs:["avancer","gauche","droite","ajouter","enlever","multiplier","repeter"],
  map:["###############","#######.#######","##...#...#...##","##.#.#.#.#.#.##","#RP#..P#..P#.D#","#####.###.#####","###############"], doors:[10,15,20],
  consigne:"La porte finale : une <b>nuit sans lune</b>. Le robot ne voit que les cases autour de lui, et <b>le noir revient derrière lui</b> ! Il part avec le nombre <b>5</b>. Trois créneaux, trois portes. Tu as droit à <b>15 blocs</b>.",
  aide:"Fais un plan sur une feuille. Chaque créneau commence par une porte : de combien augmentent les codes ? Écris un créneau une seule fois (calcul, porte, monter, droite, descendre), puis mets-le dans un « répéter ».",
  sol:[["repeter",3,[["ajouter",5],["avancer"],["gauche"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["droite"],["avancer"],["avancer"],["gauche"],["avancer"]]]]}
];

/* on retire les rangées de haies inutiles en haut et en bas (une seule rangée de bordure suffit) */
[L6,L5].forEach(P=>P.forEach(L=>{ const full=r=>/^#+$/.test(r); let m=L.map.slice();
  while(m.length>3 && full(m[0]) && full(m[1])) m.shift(); while(m.length>3 && full(m[m.length-1]) && full(m[m.length-2])) m.pop(); L.map=m; }));

/* ------------------------------------------------------------------
   Simulation
------------------------------------------------------------------ */
/* nombres affichés à la française : vrai signe moins, virgule décimale */
const fmtN = v => String(v).replace("-","−").replace(".",",");
function parse(L){ let R=null, G=null; const F={}, P=[]; L.map.forEach((row,y)=>[...row].forEach((c,x)=>{ if(c==="R"||(L.jeu&&"QK".includes(c))) R=[x,y]; if(L.jeu) return; if(c==="D") G=[x,y]; if("ABC".includes(c)) F[c]=[x,y]; if(c==="P") P.push([x,y]); }));
  const doors={}; P.forEach((p,i)=>doors[p[0]+","+p[1]]=L.doors?L.doors[i]:null); return {R,G,F,doors}; }
function simulate(L, prog, v0){
  const {R,G,F,doors}=parse(L); const st={x:R[0], y:R[1], d:DIRS[L.dir], v:v0}; const acts=[]; let guard=0, end=null; const opened={};
  const free=(x,y)=>y>=0&&y<L.map.length&&x>=0&&x<L.map[0].length&&L.map[y][x]!=="#"&&!(L.jeu&&/[1-9]/.test(L.map[y][x]));
  /* jeux en autonomie */
  const J=L.jeu, cell=(x,y)=>(y>=0&&y<L.map.length&&x>=0&&x<L.map[0].length)?L.map[y][x]:"#";
  const paint={}, taken={}, apples={}, caisses={}, houses={}; let basket=0, crate=0, nTaken=0, delivered=0, okPaint=0, mauvaise=0;
  if(J) L.map.forEach((row,y)=>[...row].forEach((c,x)=>{ const k=x+","+y; if("AQ".includes(c)) apples[k]=1; if("CK".includes(c)) caisses[k]=1; if(/[1-9]/.test(c)) houses[k]=+c; }));
  const nApples=Object.keys(apples).length, nHouses=Object.keys(houses).length, cible=L.cible||{};
  const bien=()=>Object.keys(cible).filter(k=>paint[k]===cible[k]).length;
  const at=()=>G && st.x===G[0]&&st.y===G[1] && L.type!=="prevois6";
  const flagMode = !G;                                  /* niveaux « prévois » de 6e : pas d'arrivée, on va au bout */
  function run(list){
    for(const n of list){ if(end) return;
      if(++guard>3000){ end="boucle"; return; }
      const id=n.id;
      switch(n[0]){
        case "avancer": { const nx=st.x+D[st.d][0], ny=st.y+D[st.d][1]; if(!free(nx,ny)){ acts.push({t:"bump", id, x:st.x, y:st.y, d:st.d}); end="mur"; return; }
          const k=nx+","+ny;
          if(k in doors && !opened[k]){ const code = doors[k]==="f" ? L.fn(v0) : doors[k];
            if(st.v!==code){ acts.push({t:"locked", id, x:st.x, y:st.y, d:st.d, code, v:st.v}); end="porte"; return; }
            opened[k]=1; acts.push({t:"open", id, k}); }
          st.x=nx; st.y=ny; acts.push({t:"move", id, x:nx, y:ny, d:st.d}); if(!flagMode && at()){ end="ok"; return; } break; }
        case "gauche": case "droite": { const k=(n[0]==="droite"?1:-1)*(L.miroir?-1:1); st.d=(st.d+4+k)%4; acts.push({t:"turn", id, k, x:st.x, y:st.y, d:st.d}); break; }
        case "ajouter": st.v+=n[1]; acts.push({t:"calc", id, v:st.v}); break;
        case "enlever": st.v-=n[1]; acts.push({t:"calc", id, v:st.v}); break;
        case "multiplier": st.v*=n[1]; acts.push({t:"calc", id, v:st.v}); break;
        case "repeter": for(let i=0;i<n[1] && !end;i++){ acts.push({t:"look", id}); run(n[2]); } break;
        case "peindre": { const k=st.x+","+st.y; paint[k]=n[1]; acts.push({t:"paint", id, x:st.x, y:st.y, c:n[1], ok:bien()}); break; }
        case "ramasser": { const k=st.x+","+st.y;
          if(!apples[k] || taken[k]){ acts.push({t:"rien", id, x:st.x, y:st.y, d:st.d}); end="rien"; return; }
          if(L.panier && basket>=L.panier){ acts.push({t:"rien", id, x:st.x, y:st.y, d:st.d}); end="plein"; return; }
          taken[k]=1; basket++; nTaken++; acts.push({t:"pick", id, k, n:nTaken, b:basket});
          if(!L.panier && nTaken===nApples && L.type!=="prevois"){ end="ok"; return; } break; }
        case "vider": { const k=st.x+","+st.y;
          if(!caisses[k]){ acts.push({t:"rien", id, x:st.x, y:st.y, d:st.d}); end="pascaisse"; return; }
          crate+=basket; basket=0; acts.push({t:"empty", id, n:nTaken, c:crate, b:0});
          if(crate===nApples && L.type!=="prevois"){ end="ok"; return; } break; }
        case "deposer": { const adj=[0,1,2,3].map(q=>houses[(st.x+D[q][0])+","+(st.y+D[q][1])]).filter(h=>h); const nx=delivered+1;
          if(adj.includes(nx)){ delivered++; acts.push({t:"drop", id, h:nx, n:delivered}); if(delivered===nHouses){ end="ok"; return; } }
          else { acts.push({t:"rien", id, x:st.x, y:st.y, d:st.d}); end = adj.length ? "mauvaise" : "pasmaison"; mauvaise=nx; return; }
          break; }
      }
      if(acts.length>800){ end="boucle"; return; }
    }
  }
  run(prog);
  if(J){
    let v = J==="peintre" ? (L.compte ? Object.values(paint).filter(c=>c===L.compte).length : Object.keys(paint).length) : J==="jardin" ? (L.compte==="caisse" ? crate : nTaken) : delivered;
    const info={manque:0, trop:0, couleur:0, attendu:mauvaise, total:J==="peintre"?Object.keys(cible).length:J==="jardin"?nApples:nHouses, panier:basket};
    if(J==="peintre"){ Object.keys(cible).forEach(k=>{ if(!paint[k]) info.manque++; else if(paint[k]!==cible[k]) info.couleur++; }); Object.keys(paint).forEach(k=>{ if(!cible[k]) info.trop++; }); }
    if(!end) end = J==="peintre" ? (info.manque||info.trop||info.couleur ? "dessin" : "ok") : "court";
    if(L.type==="prevois" && ["ok","dessin","court"].includes(end)) end="fin";
    return {acts, end, v, info};
  }
  let flag=null; if(flagMode){ for(const k in F) if(F[k][0]===st.x&&F[k][1]===st.y) flag=k; }
  return {acts, end: end || (flagMode ? "fin" : at()?"ok":"court"), flag, v:st.v};
}
function blocksIn(prog){ let n=0; const walk=l=>l.forEach(x=>{ n++; if(x[0]==="repeter") walk(x[2]); }); walk(prog||[]); return n; }

/* ------------------------------------------------------------------
   Blocs (Blockly)
------------------------------------------------------------------ */
let defined=false;
function defineBlocks(){
  if(defined) return; defined=true;
  const num=(name,val)=>({type:"field_number", name, value:val, precision:1});
  Blockly.defineBlocksWithJsonArray([
    {type:"l_start", message0:"quand le drapeau vert %1 est cliqué", args0:[{type:"field_label", text:"⚑"}], nextStatement:null, colour:C.event, hat:"cap", tooltip:"Le programme commence ici."},
    {type:"l_start5", message0:"quand le drapeau vert %1 est cliqué %2 le robot part avec %3", args0:[{type:"field_label", text:"⚑"},{type:"input_dummy"},{type:"field_label_serializable", name:"V", text:"?"}], nextStatement:null, colour:C.event, hat:"cap", tooltip:"Le nombre de départ du robot (l'entrée du programme)."},
    {type:"l_avancer", message0:"avancer d'une case", previousStatement:null, nextStatement:null, colour:C.move, tooltip:"Le robot avance d'une case."},
    {type:"l_gauche", message0:"tourner à gauche ↺", previousStatement:null, nextStatement:null, colour:C.move, tooltip:"Le robot fait un quart de tour vers sa gauche."},
    {type:"l_droite", message0:"tourner à droite ↻", previousStatement:null, nextStatement:null, colour:C.move, tooltip:"Le robot fait un quart de tour vers sa droite."},
    {type:"l_repeter", message0:"répéter %1 fois %2 %3", args0:[Object.assign(num("N",4),{min:1,max:20}),{type:"input_dummy"},{type:"input_statement", name:"DO"}], previousStatement:null, nextStatement:null, colour:C.ctrl, tooltip:"Refait plusieurs fois les blocs placés à l'intérieur."},
    {type:"l_ajouter", message0:"ajouter %1 au nombre", args0:[num("N",3)], previousStatement:null, nextStatement:null, colour:C.calc, tooltip:"Le nombre du robot augmente."},
    {type:"l_enlever", message0:"enlever %1 au nombre", args0:[num("N",1)], previousStatement:null, nextStatement:null, colour:C.calc, tooltip:"Le nombre du robot diminue."},
    {type:"l_multiplier", message0:"multiplier le nombre par %1", args0:[num("N",2)], previousStatement:null, nextStatement:null, colour:C.calc, tooltip:"Le nombre du robot est multiplié."},
    {type:"l_peindre", message0:"peindre la case en %1", args0:[{type:"field_dropdown", name:"C", options:[["rouge","r"],["bleu","b"],["jaune","j"],["vert","v"]]}], previousStatement:null, nextStatement:null, colour:"#0FBD8C", tooltip:"Le robot peint la case où il se trouve (choisis la couleur)."},
    {type:"l_ramasser", message0:"ramasser la pomme", previousStatement:null, nextStatement:null, colour:"#CF63CF", tooltip:"Le robot ramasse la pomme de la case où il se trouve."},
    {type:"l_vider", message0:"vider le panier dans la caisse", previousStatement:null, nextStatement:null, colour:"#CF63CF", tooltip:"Sur la caisse, le robot y vide toutes les pommes de son panier."},
    {type:"l_deposer", message0:"déposer le colis", previousStatement:null, nextStatement:null, colour:"#FF6680", tooltip:"Le robot dépose un colis à la maison qui est juste à côté de lui."}
  ]);
}
function tree(block){
  const out=[];
  for(let b=block; b; b=b.getNextBlock()){
    if(!b.isEnabled()) continue;
    const t=b.type.slice(2); let n;
    if(MV.includes(t)) n=[t];
    else if(t==="repeter") n=["repeter", +b.getFieldValue("N"), tree(b.getInputTargetBlock("DO"))];
    else if(CALC.includes(t)) n=[t, +b.getFieldValue("N")];
    else if(t==="peindre") n=["peindre", b.getFieldValue("C")];
    else if(ACTS.includes(t)) n=[t];
    else continue;
    n.id=b.id; out.push(n);
  }
  return out;
}
/* un programme écrit comme des blocs Scratch (affichage seul) */
const LBL = {avancer:["avancer d'une case","move"], gauche:["tourner à gauche ↺","move"], droite:["tourner à droite ↻","move"], ramasser:["ramasser la pomme","pick"], vider:["vider le panier dans la caisse","pick"], deposer:["déposer le colis","drop"]};
function progHTML(prog, depart){
  const row=(t,k)=>`<div class="sb ${k}">${t}</div>`, nb=v=>`<span class="sbn">${v}</span>`;
  const walk=l=>l.map(n=>{
    if(LBL[n[0]]) return row(...LBL[n[0]]);
    if(n[0]==="peindre") return row(`peindre la case en ${nb(NOMC[n[1]])}`,"paint");
    if(n[0]==="ajouter") return row(`ajouter ${nb(n[1])} au nombre`,"calc");
    if(n[0]==="enlever") return row(`enlever ${nb(n[1])} au nombre`,"calc");
    if(n[0]==="multiplier") return row(`multiplier le nombre par ${nb(n[1])}`,"calc");
    if(n[0]==="repeter") return `<div class="sbg">${row(`répéter ${nb(n[1])} fois`,"ctrl")}<div class="sbin">${walk(n[2])}</div></div>`;
    return ""; }).join("");
  return `<div class="sbprog">${row(`quand le drapeau vert ⚑ est cliqué${depart!==undefined?`<br>le robot part avec ${nb(depart)}`:""}`,"event")}${walk(prog)}</div>`;
}

/* ------------------------------------------------------------------
   Dessin du labyrinthe (SVG)
------------------------------------------------------------------ */
const CELL=44;
/* ---- dessin des trois jeux en autonomie ---- */
const ROBOT = `<rect x="9" y="11" width="24" height="22" rx="7" fill="#4C97FF" stroke="#2c5fb3" stroke-width="2"/>
     <rect x="31" y="17" width="6" height="10" rx="2" fill="#2c5fb3"/>
     <circle cx="25" cy="18" r="3.4" fill="#fff"/><circle cx="25" cy="26" r="3.4" fill="#fff"/><circle cx="26.2" cy="18" r="1.6" fill="#1b2a44"/><circle cx="26.2" cy="26" r="1.6" fill="#1b2a44"/>
     <line x1="14" y1="11" x2="12" y2="5" stroke="#2c5fb3" stroke-width="2"/><circle cx="12" cy="5" r="2.4" fill="#FFBF00"/>`;
const pomme = (X,Y,id) => `<g class="lapple"${id?` id="${id}"`:""}><path d="M${X+22} ${Y+15} C${X+14} ${Y+9} ${X+7} ${Y+15} ${X+8} ${Y+24} C${X+9} ${Y+33} ${X+16} ${Y+37} ${X+22} ${Y+34} C${X+28} ${Y+37} ${X+35} ${Y+33} ${X+36} ${Y+24} C${X+37} ${Y+15} ${X+30} ${Y+9} ${X+22} ${Y+15} Z" fill="#e8413c" stroke="#8e1f1a" stroke-width="1.5"/><path d="M${X+22} ${Y+15} Q${X+22} ${Y+10} ${X+25} ${Y+7}" stroke="#6b3e1f" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${X+25} ${Y+9} Q${X+31} ${Y+5} ${X+33} ${Y+10} Q${X+28} ${Y+12} ${X+25} ${Y+9} Z" fill="#3e9b57"/><ellipse cx="${X+15}" cy="${Y+21}" rx="2.2" ry="3.4" fill="#fff" opacity=".45"/></g>`;
function modeleSVG(L){
  const W=L.map[0].length, H=L.map.length, c=14;
  let s=`<svg class="lmodele" viewBox="0 0 ${W*c} ${H*c}" width="${W*c}" height="${H*c}" role="img" aria-label="Le modèle à reproduire">`;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const k=x+","+y; s+=`<rect x="${x*c+.5}" y="${y*c+.5}" width="${c-1}" height="${c-1}" rx="2" fill="${L.cible[k]?COUL[L.cible[k]]:"#fffdf8"}" stroke="#e2d8c3"/>`; }
  return s+"</svg>";
}
function gameSVG(L){
  const W=L.map[0].length, H=L.map.length, J=L.jeu;
  let s=`<svg class="lmaze ljeu-${J}" viewBox="0 0 ${W*CELL} ${H*CELL}" role="img" aria-label="Grille du niveau">`;
  if(J==="peintre"){
    s+=`<rect width="${W*CELL}" height="${H*CELL}" fill="#efe7d6"/>`;
    L.map.forEach((row,y)=>[...row].forEach((c,x)=>{ const X=x*CELL, Y=y*CELL, k=x+","+y;
      if(c==="#"){ s+=`<rect x="${X+2}" y="${Y+2}" width="${CELL-4}" height="${CELL-4}" rx="6" fill="#8a7f6c"/>`; return; }
      s+=`<rect x="${X+1.5}" y="${Y+1.5}" width="${CELL-3}" height="${CELL-3}" rx="5" fill="#fffdf8"/>`;
      if(L.cible[k] && !L.cache && L.type!=="prevois") s+=`<rect x="${X+5}" y="${Y+5}" width="${CELL-10}" height="${CELL-10}" rx="4" fill="${COUL[L.cible[k]]}" fill-opacity=".16" stroke="${COUL[L.cible[k]]}" stroke-width="2" stroke-dasharray="4 3"/>`; }));
    s+=`<g id="lpaint"></g>`;
  } else if(J==="jardin"){
    s+=`<rect width="${W*CELL}" height="${H*CELL}" fill="#7cb86a"/>`;
    L.map.forEach((row,y)=>[...row].forEach((c,x)=>{ const X=x*CELL, Y=y*CELL;
      if(c==="#"){ s+=`<rect x="${X+3}" y="${Y+3}" width="${CELL-6}" height="${CELL-6}" rx="9" fill="#4f9a45"/><circle cx="${X+14}" cy="${Y+15}" r="5" fill="#5fae53"/><circle cx="${X+29}" cy="${Y+27}" r="6" fill="#5fae53"/>`; return; }
      s+=`<rect x="${X}" y="${Y}" width="${CELL}" height="${CELL}" fill="#f3e3b5"/><rect x="${X}" y="${Y}" width="${CELL}" height="${CELL}" fill="none" stroke="#e6d39d" stroke-width="1"/>`;
      if("CK".includes(c)) s+=`<g><rect x="${X+6}" y="${Y+14}" width="${CELL-12}" height="${CELL-20}" rx="3" fill="#c98b4a" stroke="#6b4423" stroke-width="2"/><path d="M${X+6} ${Y+22}h${CELL-12}M${X+6} ${Y+30}h${CELL-12}" stroke="#6b4423" stroke-width="1.6"/><text id="lcrate" x="${X+CELL/2}" y="${Y+12}" text-anchor="middle" style="font:800 11px Arial;fill:#5a3a1a"></text></g>`;
      if("AQ".includes(c)) s+=pomme(X,Y,`ap-${x}-${y}`); }));
  } else {
    s+=`<rect width="${W*CELL}" height="${H*CELL}" fill="#cfe3c4"/>`;
    L.map.forEach((row,y)=>[...row].forEach((c,x)=>{ const X=x*CELL, Y=y*CELL;
      if(c==="#"){ s+=`<rect x="${X+2}" y="${Y+2}" width="${CELL-4}" height="${CELL-4}" rx="7" fill="#b9d6a9"/><circle cx="${X+22}" cy="${Y+19}" r="9" fill="#6fb36a"/><rect x="${X+20.5}" y="${Y+26}" width="3" height="9" fill="#7a5235"/>`; return; }
      if(/[1-9]/.test(c)){ const col=TOIT[(+c-1)%TOIT.length];
        s+=`<g id="lh-${c}"><rect x="${X+2}" y="${Y+2}" width="${CELL-4}" height="${CELL-4}" rx="7" fill="#e9eef7"/><path d="M${X+6} ${Y+21} L${X+22} ${Y+7} L${X+38} ${Y+21} Z" fill="${col}" stroke="#1b2a44" stroke-width="2" stroke-linejoin="round"/><rect x="${X+10}" y="${Y+20}" width="24" height="18" fill="#fff" stroke="#1b2a44" stroke-width="2"/><rect x="${X+18}" y="${Y+27}" width="8" height="11" fill="${col}" stroke="#1b2a44" stroke-width="1.5"/><circle cx="${X+22}" cy="${Y+15}" r="5.5" fill="#fff" stroke="#1b2a44" stroke-width="1.3"/><text x="${X+22}" y="${Y+18.5}" text-anchor="middle" style="font:800 10px Arial;fill:#1b2a44">${c}</text>
          <g class="lok"><circle cx="${X+36}" cy="${Y+8}" r="7" fill="#2e9d5b" stroke="#fff" stroke-width="1.5"/><path d="M${X+32.5} ${Y+8}l2.5 2.5 4.5-5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; return; }
      s+=`<rect x="${X}" y="${Y}" width="${CELL}" height="${CELL}" fill="#c6ccd8"/><rect x="${X}" y="${Y}" width="${CELL}" height="${CELL}" fill="none" stroke="#b3bac9" stroke-width="1"/>`;
      if(c==="R") s+=`<rect x="${X+5}" y="${Y+5}" width="${CELL-10}" height="${CELL-10}" rx="5" fill="none" stroke="#2c5fb3" stroke-width="2" stroke-dasharray="4 3"/><text x="${X+CELL/2}" y="${Y+CELL-7}" text-anchor="middle" style="font:800 7px Arial;fill:#2c5fb3">DÉPÔT</text>`; }));
  }
  const acc = J==="peintre" ? `<path d="M30 30 L38 37" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/><circle cx="39" cy="38" r="3.5" fill="#e8413c" stroke="#1b2a44" stroke-width="1"/>`
    : J==="jardin" ? `<path d="M26 31h13l-2 8h-9z" fill="#c98b4a" stroke="#6b4423" stroke-width="1.5" stroke-linejoin="round"/>`
    : `<rect x="27" y="29" width="12" height="10" fill="#c98b4a" stroke="#6b4423" stroke-width="1.5"/><path d="M33 29v10" stroke="#6b4423" stroke-width="1.2"/>`;
  s+=`<g class="lbot" id="lbot"><g transform="translate(${-CELL/2} ${-CELL/2})">${ROBOT}${acc}</g></g>`;
  return s+"</svg>"+(J==="peintre"&&L.cache&&L.cible?`<div class="lmodbox"><span>Le modèle à reproduire :</span>${modeleSVG(L)}</div>`:"")+`<p class="lctr" id="lctr"></p>`;
}
function compteur(L, n, extra){
  const el=document.getElementById("lctr"); if(!el || !L.jeu || L.type==="prevois") { if(el) el.textContent=""; return; }
  const tot = L.jeu==="peintre" ? Object.keys(L.cible).length : L.jeu==="jardin" ? L.map.join("").replace(/[^AQ]/g,"").length : L.map.join("").replace(/[^1-9]/g,"").length;
  el.innerHTML = L.jeu==="peintre" ? `Cases du modèle bien peintes : <b>${n}</b> / ${tot}` : L.jeu==="jardin" ? `Pommes ramassées : <b>${n}</b> / ${tot}${L.panier?` · dans le panier : <b>${extra||0}</b> (au plus ${L.panier})`:""}` : `Colis livrés : <b>${n}</b> / ${tot}`;
}
function mazeSVG(L){
  if(L.jeu) return gameSVG(L);
  const W=L.map[0].length, H=L.map.length; const {G,F,doors}=parse(L);
  let s=`<svg class="lmaze" viewBox="0 0 ${W*CELL} ${H*CELL}" role="img" aria-label="Labyrinthe du niveau">`;
  s+=`<rect width="${W*CELL}" height="${H*CELL}" fill="#7cb86a"/>`;
  L.map.forEach((row,y)=>[...row].forEach((c,x)=>{ const X=x*CELL, Y=y*CELL;
    if(c==="#"){ s+=`<rect x="${X+3}" y="${Y+3}" width="${CELL-6}" height="${CELL-6}" rx="9" fill="#4f9a45"/><circle cx="${X+14}" cy="${Y+15}" r="5" fill="#5fae53"/><circle cx="${X+29}" cy="${Y+27}" r="6" fill="#5fae53"/>`; }
    else s+=`<rect x="${X}" y="${Y}" width="${CELL}" height="${CELL}" fill="#f3e3b5"/><rect x="${X}" y="${Y}" width="${CELL}" height="${CELL}" fill="none" stroke="#e6d39d" stroke-width="1"/>`; }));
  const flag=(x,y,col,lab)=>{ const gx=x*CELL, gy=y*CELL; return `<g class="lflag"><line x1="${gx+15}" y1="${gy+8}" x2="${gx+15}" y2="${gy+38}" stroke="#5a4632" stroke-width="3" stroke-linecap="round"/><path d="M${gx+16} ${gy+9} L${gx+35} ${gy+15} L${gx+16} ${gy+22} Z" fill="${col}"/>${lab?`<text x="${gx+30}" y="${gy+38}" text-anchor="middle" style="font:800 15px Arial;fill:#1b2a44">${lab}</text>`:""}</g>`; };
  if(G) s+=flag(G[0],G[1],"#e8413c");
  const FC={A:"#e8413c",B:"#2c7be5",C:"#7a3fd0"}; for(const k in F) s+=flag(F[k][0],F[k][1],FC[k],k);
  for(const k in doors){ const [x,y]=k.split(",").map(Number), X=x*CELL, Y=y*CELL, code=doors[k];
    s+=`<g class="ldoor" data-k="${k}"><rect x="${X+5}" y="${Y+3}" width="${CELL-10}" height="${CELL-6}" rx="4" fill="#9a6a3a" stroke="#6b4423" stroke-width="2"/><circle cx="${X+CELL-12}" cy="${Y+CELL/2+2}" r="2.4" fill="#f5d36b"/>
      <rect x="${X+8}" y="${Y+9}" width="${CELL-16}" height="18" rx="3" fill="#fff8e1"/><text class="ldcode" x="${X+CELL/2}" y="${Y+23}" text-anchor="middle" style="font:800 13px Arial;fill:#5a3a1a">${code==="f"?"?":fmtN(code)}</text></g>`; }
  if(L.noir){ s+=`<g class="lfog" aria-hidden="true">`; L.map.forEach((row,y)=>[...row].forEach((c,x)=>{ s+=`<rect id="fg-${x}-${y}" class="lfogc" x="${x*CELL-0.5}" y="${y*CELL-0.5}" width="${CELL+1}" height="${CELL+1}" fill="#0c1430" stroke="#18224a" stroke-width="1"/>`; })); s+="</g>"; }
  s+=`<g class="lbot" id="lbot"><g transform="translate(${-CELL/2} ${-CELL/2})">
     <rect x="9" y="11" width="24" height="22" rx="7" fill="#4C97FF" stroke="#2c5fb3" stroke-width="2"/>
     <rect x="31" y="17" width="6" height="10" rx="2" fill="#2c5fb3"/>
     <circle cx="25" cy="18" r="3.4" fill="#fff"/><circle cx="25" cy="26" r="3.4" fill="#fff"/><circle cx="26.2" cy="18" r="1.6" fill="#1b2a44"/><circle cx="26.2" cy="26" r="1.6" fill="#1b2a44"/>
     <line x1="14" y1="11" x2="12" y2="5" stroke="#2c5fb3" stroke-width="2"/><circle cx="12" cy="5" r="2.4" fill="#FFBF00"/></g></g>`;
  if(L.v0!==undefined || L.type==="coffre" || L.type==="formule") s+=`<g class="lval" id="lval"><rect x="-22" y="-40" width="44" height="22" rx="7" fill="#1b2a44"/><text id="lvalt" x="0" y="-24" text-anchor="middle" style="font:800 14px Arial;fill:#fff">?</text></g>`;
  return s+"</svg>";
}

/* ------------------------------------------------------------------
   Page du jeu
------------------------------------------------------------------ */
let P=null, LEVELS=null, WS=null, WS2=null, THEME=null, cur=0, timer=null, angle=0, RO=null;
/* séance : SUB = numéros (dans LEVELS) des niveaux de la séance, dans l'ordre ; OPT = options données par la page (niv, onChange, onFin, fin) */
let SUB=[], OPT={};
const numero = i => SUB.indexOf(i)+1;
const store = { get(k){ try{ return localStorage.getItem(P.key+k); }catch(e){ return null; } }, set(k,v){ try{ localStorage.setItem(P.key+k, v); }catch(e){} }, del(k){ try{ localStorage.removeItem(P.key+k); }catch(e){} } };
function done(){ try{ return JSON.parse(store.get("done")||"[]"); }catch(e){ return []; } }
/* fabrique la carte d'un niveau des jeux en autonomie à partir de sa solution (parcours libre, sans murs) */
function trace(L, prog){
  const st={x:L.x, y:L.y, d:DIRS[L.dir]}, key=(x,y)=>x+","+y, path={}, paint={}, picks=[], vid=[], drops=[]; path[key(st.x,st.y)]=1; let g=0;
  const run=l=>l.forEach(n=>{ if(++g>20000) throw new Error("boucle : "+L.titre);
    if(n[0]==="avancer"){ st.x+=D[st.d][0]; st.y+=D[st.d][1]; path[key(st.x,st.y)]=1; }
    else if(n[0]==="gauche") st.d=(st.d+3)%4; else if(n[0]==="droite") st.d=(st.d+1)%4;
    else if(n[0]==="peindre") paint[key(st.x,st.y)]=n[1];
    else if(n[0]==="ramasser") picks.push(key(st.x,st.y));
    else if(n[0]==="vider") vid.push(key(st.x,st.y));
    else if(n[0]==="deposer") drops.push([st.x,st.y,st.d]);
    else if(n[0]==="repeter") for(let i=0;i<n[1];i++) run(n[2]); });
  run(prog); return {path, paint, picks, vid, drops};
}
function prepare(L, jeu){
  L.jeu=jeu; if(L.map) return L;
  const W=L.w||8, H=L.h||8, T=trace(L, L.sol||L.prog), m=[...Array(H)].map(()=>Array(W).fill(jeu==="peintre"?".":"#"));
  const put=(k,c)=>{ const [x,y]=String(k).split(",").map(Number); if(x<0||y<0||x>=W||y>=H) throw new Error("hors de la grille : "+L.titre); m[y][x]=c; };
  if(jeu==="peintre"){ L.cible=T.paint; Object.keys(T.path).forEach(k=>put(k,".")); }
  else { Object.keys(T.path).forEach(k=>put(k,".")); (L.ouvert||[]).forEach(q=>put(q.join(","),".")); }
  if(jeu==="jardin"){ T.picks.forEach(k=>put(k,"A")); (L.pommes||[]).forEach(q=>put(q.join(","),"A")); T.vid.forEach(k=>put(k,"C")); }
  if(jeu==="livreur") T.drops.forEach(([x,y,d],i)=>{ const q=[(d+3)%4,(d+1)%4,d,(d+2)%4].map(r=>[x+D[r][0],y+D[r][1]]).find(([a,b])=>a>=0&&b>=0&&a<W&&b<H&&m[b][a]==="#");
    if(!q) throw new Error("pas de place pour la maison "+(i+1)+" : "+L.titre); if(i>8) throw new Error("9 maisons au plus : "+L.titre); m[q[1]][q[0]]=String(i+1); });
  const c0=m[L.y][L.x]; m[L.y][L.x] = c0==="A"?"Q":c0==="C"?"K":"R";
  L.map=m.map(r=>r.join("")); return L;
}
const premCouleur = prog => { let c=null; const w=l=>l.forEach(n=>{ if(c) return; if(n[0]==="peindre") c=n[1]; else if(n[0]==="repeter") w(n[2]); }); w(prog); return c; };
/* ==================================================================
   JEUX EN AUTONOMIE : le robot peintre, le jardinier, le livreur (6e et 5e, 20 niveaux chacun, du plus facile au plus difficile)
   La carte de chaque niveau est fabriquée à partir de sa solution (prepare) : les cases à peindre, les allées du jardin
   et les pommes, les routes et les maisons. x, y : départ du robot ; w, h : taille de la grille (8 × 8 par défaut).
   types : jeu (par défaut) · bug (programme à corriger) · prevois (prévoir un nombre) ; cache : modèle hors de la grille ;
   panier : nombre maximal de pommes dans le panier ; ouvert : cases d'allée en plus ; pommes : pommes en plus.
================================================================== */
const AV=["avancer"], TG=["gauche"], TD=["droite"], RA=["ramasser"], VI=["vider"], DE=["deposer"];
const PE=c=>["peindre",c], REP=(n,...l)=>["repeter",n,l];
const BP0=["avancer","peindre"], BP=["avancer","gauche","droite","peindre"], BPR0=["avancer","peindre","repeter"], BPR=[...BP,"repeter"];
const BJ0=["avancer","ramasser"], BJ=["avancer","gauche","droite","ramasser"], BJR0=["avancer","ramasser","repeter"], BJR=[...BJ,"repeter"], BJV=[...BJR,"vider"];
const BL0=["avancer","deposer"], BL=["avancer","gauche","droite","deposer"], BLR0=["avancer","deposer","repeter"], BLR=[...BL,"repeter"];
const QP="Nombre de cases peintes :", QJ="Nombre de pommes ramassées :", QC="Nombre de pommes dans la caisse :";

/* Les élèves arrivent en autonomie APRÈS les séances : en 6e, ils connaissent déjà les instructions et la boucle « répéter »
   (y compris une boucle dans une boucle) ; en 5e, ils sont à l'aise avec les boucles. Les niveaux démarrent donc
   directement avec des boucles et deviennent vite exigeants (peu de blocs autorisés). */
const SOL_SERPENT=[REP(2,REP(4,AV,RA),TD,AV,TD,REP(4,AV,RA),TG,AV,TG)];
const SOL_CARREF=[REP(4,REP(2,AV,RA),TG,TG,REP(2,AV),VI,TD)];
const SOL_4CAISSES=[REP(4,REP(4,AV,RA),AV,VI,TD)];
const SOL_TOURNEE=[REP(2,REP(6,AV),DE,TD,AV,AV,TD,REP(6,AV),DE,TG,AV,AV,TG)];
const SOL_GSPIRALE=[REP(2,REP(6,AV),DE,TD),REP(2,REP(4,AV),DE,TD),REP(2,REP(2,AV),DE,TD)];
const SOL_CROIX=[REP(4,REP(2,REP(2,AV),DE),TG,TG,REP(4,AV),TD)];
const SOL_PEIGNE=[REP(3,AV,TD,AV,AV,DE,TG,TG,AV,AV,TD,AV)];
const SOL_PLEIN=[REP(2,REP(3,PE("v"),AV),PE("v"),TD,AV,TD,REP(3,PE("v"),AV),PE("v"),TG,AV,TG)];
const SOL_DAMIER=[REP(2,REP(3,PE("r"),AV,PE("b"),AV),TD,AV,TD,AV)];
const SOL_DGEANT=[REP(2,REP(2,PE("r"),AV,PE("b"),AV),TD,AV,TD,AV,REP(2,PE("r"),AV,PE("b"),AV),TG,AV,TG,AV)];
const SOL_SPIR=[REP(2,REP(6,PE("r"),AV),TD),REP(2,REP(4,PE("r"),AV),TD),REP(2,REP(2,PE("r"),AV),TD),PE("r")];
const SOL_CIBLE=[REP(4,REP(6,PE("r"),AV),TD),AV,TD,AV,TG,REP(4,REP(4,PE("b"),AV),TD),AV,TD,AV,TG,REP(4,REP(2,PE("j"),AV),TD)];
const PREV = "Sans lancer le programme, prévois ";

const P6 = [
 {titre:"Échauffement", x:1, y:2, dir:"E", blocs:BPR0, max:3, sol:[REP(6,PE("r"),AV)],
  aide:"Une boucle « répéter » avec « peindre » et « avancer » à l'intérieur."},
 {titre:"La frise bicolore", x:1, y:3, dir:"E", blocs:BPR0, max:5, sol:[REP(3,PE("b"),AV,PE("j"),AV)],
  aide:"Le motif bleu-jaune se répète : mets-le dans la boucle."},
 {titre:"Le crayon", x:0, y:3, dir:"E", blocs:BPR0, max:6, sol:[PE("v"),AV,REP(5,PE("j"),AV),PE("r")],
  aide:"La gomme verte, le corps jaune, la pointe rouge : des blocs avant, pendant et après la boucle."},
 {titre:"Le pointillé", w:9, x:0, y:4, dir:"E", blocs:BPR0, max:4, sol:[REP(4,PE("b"),AV,AV)],
  aide:"Dans la boucle : peindre, puis avancer de deux cases."},
 {titre:"Le chiffre 7", x:1, y:1, dir:"E", blocs:BPR, max:7, sol:[REP(4,PE("b"),AV),TD,REP(5,PE("b"),AV)],
  aide:"Une boucle pour la barre du haut, un virage, une boucle pour la barre qui descend."},
 {titre:"Trouve l'erreur !", type:"bug", x:1, y:6, dir:"E", blocs:BPR, max:7, sol:[REP(4,PE("b"),AV),TG,REP(3,PE("b"),AV)], depart:[REP(4,PE("b"),AV),TD,REP(3,PE("b"),AV)],
  aide:"Lance le programme et regarde où part le robot. Un seul bloc est faux."},
 {titre:"Le drapeau à deux bandes", x:1, y:2, dir:"E", blocs:BPR, max:10, sol:[REP(6,PE("b"),AV),TD,AV,TD,AV,REP(6,PE("r"),AV)],
  aide:"Une boucle pour la bande bleue, un demi-tour (tourner, avancer, tourner, avancer), une boucle pour la bande rouge."},
 {titre:"Le cadre en une boucle", x:2, y:2, dir:"E", blocs:BPR, max:5, sol:[REP(4,REP(3,PE("r"),AV),TD)],
  aide:"Un côté puis tourner : ce motif se répète 4 fois. Il faut une boucle dans une boucle."},
 {titre:"Prévois !", type:"prevois", x:1, y:1, dir:"E", prog:[REP(3,REP(4,PE("b"),AV),TD)], qlab:QP,
  consigne:PREV+"combien de cases le robot va peindre.",
  aide:"La boucle intérieure peint 4 cases. Combien de fois est-elle répétée ?"},
 {titre:"L'escalier peint", x:1, y:6, dir:"E", blocs:BPR, max:8, sol:[REP(3,PE("r"),AV,PE("r"),TG,AV,TD),PE("r")],
  aide:"Une marche : peindre, avancer, peindre, tourner, monter, tourner. Elle se répète."},
 {titre:"Le grand escalier", x:0, y:7, dir:"E", blocs:BPR, max:9, sol:[REP(3,REP(2,PE("j"),AV),TG,REP(2,PE("j"),AV),TD)],
  aide:"Une marche : deux cases vers la droite, deux cases vers le haut. Répète la marche."},
 {titre:"Trouve les erreurs !", type:"bug", x:2, y:5, dir:"E", blocs:BPR, max:5, sol:[REP(4,REP(3,PE("v"),AV),TG)], depart:[REP(4,REP(2,PE("v"),AV),TD)],
  aide:"Deux erreurs : le nombre de répétitions d'une boucle et le sens d'un virage."},
 {titre:"Le damier", x:1, y:2, dir:"E", blocs:BPR, max:10, sol:SOL_DAMIER,
  aide:"Une ligne rouge-bleu, un demi-tour (tourner, avancer, tourner, avancer), et ça recommence : une boucle dans une boucle."},
 {titre:"Prévois : combien de rouges ?", type:"prevois", compte:"r", x:1, y:3, dir:"E", prog:[REP(5,PE("r"),AV),TG,TG,REP(3,AV,PE("b"))], qlab:"Nombre de cases rouges :",
  consigne:PREV+"combien de cases seront <b>rouges</b> à la fin. Attention : une case peinte deux fois garde la dernière couleur.",
  aide:"Le robot peint 5 cases en rouge, fait demi-tour, puis repeint certaines cases en bleu. Lesquelles ?"},
 {titre:"La frise des créneaux", x:0, y:5, dir:"E", blocs:BPR, max:12, sol:[REP(3,PE("r"),TG,AV,PE("r"),TG,TG,AV,TG,AV,PE("r"),AV)],
  aide:"Le motif : peindre, monter peindre la tour, redescendre, peindre la case suivante, avancer. Il se répète 3 fois."},
 {titre:"Le modèle caché", cache:true, x:1, y:1, dir:"S", blocs:BPR, max:11, sol:[REP(4,PE("b"),AV),TG,REP(3,PE("b"),AV),TG,REP(5,PE("b"),AV)],
  aide:"Le modèle est sous la grille : compte les cases de chaque côté de la lettre avant d'écrire tes boucles."},
 {titre:"Les rayures", x:1, y:1, dir:"S", blocs:BPR, max:12, sol:[REP(3,REP(5,PE("b"),AV),TG,AV,AV,TG,REP(5,AV),TG,TG)],
  aide:"Une rayure : peindre en descendant, puis remonter tout en haut deux colonnes plus loin, sans peindre. Combien de rayures ?"},
 {titre:"Défi : les deux cadres", defi:true, x:1, y:1, dir:"E", blocs:BPR, max:14, sol:[REP(4,REP(5,PE("r"),AV),TD),AV,TD,AV,TG,REP(4,REP(3,PE("b"),AV),TD)],
  aide:"D'abord le grand cadre rouge, puis déplace le robot d'une case en diagonale, et le petit cadre bleu."},
 {titre:"Défi : le carré plein", defi:true, x:2, y:2, dir:"E", blocs:BPR, max:15, sol:SOL_PLEIN,
  aide:"Une ligne vers la droite, descendre, une ligne vers la gauche, descendre : ces deux lignes forment le motif qui se répète."},
 {titre:"Défi : la croix cachée", defi:true, cache:true, x:3, y:1, dir:"S", blocs:BPR, max:14, sol:[REP(5,PE("v"),AV),TG,AV,AV,TG,REP(3,AV),TG,REP(5,PE("v"),AV)],
  aide:"Commence par la barre verticale. Ensuite, déplace le robot sans peindre jusqu'au bout de la barre horizontale."},
];

const P5 = [
 {titre:"Le cadre en une boucle", x:2, y:2, dir:"E", blocs:BPR, max:5, sol:[REP(4,REP(3,PE("r"),AV),TD)],
  aide:"Un côté puis tourner, 4 fois : une boucle dans une boucle."},
 {titre:"Le damier", x:1, y:2, dir:"E", blocs:BPR, max:10, sol:SOL_DAMIER,
  aide:"Une ligne rouge-bleu, un demi-tour, et ça recommence."},
 {titre:"Les trois carrés", w:10, x:0, y:2, dir:"E", blocs:BPR, max:7, sol:[REP(3,REP(4,PE("b"),AV,TD),REP(3,AV))],
  aide:"Un petit carré de 4 cases : peindre, avancer, tourner, 4 fois. Puis on se décale pour le carré suivant."},
 {titre:"Prévois : les cadres qui se chevauchent", type:"prevois", x:2, y:2, dir:"E", prog:[REP(2,REP(4,REP(3,PE("v"),AV),TD),AV,AV)], qlab:QP,
  consigne:PREV+"combien de cases seront peintes. Attention : une case peinte deux fois ne compte qu'une fois.",
  aide:"Chaque cadre peint 12 cases. Le deuxième cadre commence deux cases plus loin : quelles cases ont-ils en commun ?"},
 {titre:"Les deux cadres", x:1, y:1, dir:"E", blocs:BPR, max:14, sol:[REP(4,REP(5,PE("r"),AV),TD),AV,TD,AV,TG,REP(4,REP(3,PE("b"),AV),TD)],
  aide:"Le grand cadre, un déplacement en diagonale, puis le petit cadre."},
 {titre:"Trouve les erreurs !", type:"bug", x:2, y:5, dir:"E", blocs:BPR, max:5, sol:[REP(4,REP(3,PE("v"),AV),TG)], depart:[REP(4,REP(2,PE("v"),AV),TD)],
  aide:"Deux erreurs : un nombre de répétitions et le sens d'un virage."},
 {titre:"Le carré plein", x:2, y:2, dir:"E", blocs:BPR, max:15, sol:SOL_PLEIN,
  aide:"Deux lignes (une aller, une retour) forment le motif qui se répète."},
 {titre:"Prévois : combien de rouges ?", type:"prevois", compte:"r", x:2, y:2, dir:"E", prog:[REP(4,REP(3,PE("r"),AV),TD),REP(2,REP(3,PE("b"),AV),TD)], qlab:"Nombre de cases rouges :",
  consigne:PREV+"combien de cases seront <b>rouges</b> à la fin. Une case peinte deux fois garde la dernière couleur.",
  aide:"Où se trouve le robot à la fin du cadre rouge ? Quelles cases la deuxième boucle repeint-elle en bleu ?"},
 {titre:"Le serpent", x:1, y:1, dir:"E", blocs:BPR, max:15, sol:[REP(3,REP(5,PE("v"),AV),PE("v"),TD,AV,TD,REP(5,PE("v"),AV),PE("v"),TG,AV,TG)],
  aide:"Comme le carré plein, avec des lignes de 6 cases et 6 lignes."},
 {titre:"Trouve l'erreur : le carré plein", type:"bug", x:2, y:2, dir:"E", blocs:BPR, max:15, sol:SOL_PLEIN, depart:[REP(2,REP(3,PE("v"),AV),PE("v"),TD,AV,TD,REP(3,PE("v"),AV),PE("v"),TD,AV,TD)],
  aide:"Après la deuxième ligne, le robot part-il vers le haut ou vers le bas ?"},
 {titre:"La lettre cachée", cache:true, x:1, y:5, dir:"N", blocs:BPR, max:20, sol:[REP(5,PE("b"),AV),TG,TG,REP(3,AV),TG,REP(3,AV,PE("b")),TG,AV,AV,TG,TG,REP(5,PE("b"),AV)],
  aide:"Peins la barre de gauche en montant, fais demi-tour, redescends jusqu'à la barre du milieu."},
 {titre:"Le damier géant", x:1, y:1, dir:"E", blocs:BPR, max:19, sol:SOL_DGEANT,
  aide:"Une ligne vers la droite, une ligne vers la gauche : ces deux lignes se répètent."},
 {titre:"La spirale", x:1, y:1, dir:"E", blocs:BPR, max:16, sol:SOL_SPIR,
  aide:"Les côtés raccourcissent de 2 cases tous les deux virages : 6, 6, 4, 4, 2, 2."},
 {titre:"Trouve l'erreur : la spirale", type:"bug", x:1, y:1, dir:"E", blocs:BPR, max:16, sol:SOL_SPIR, depart:[REP(2,REP(6,PE("r"),AV),TD),REP(2,REP(4,PE("r"),AV),TD),REP(2,REP(3,PE("r"),AV),TD),PE("r")],
  aide:"Compte les cases des derniers côtés de la spirale."},
 {titre:"Le damier caché", cache:true, x:1, y:2, dir:"E", blocs:BPR, max:10, sol:SOL_DAMIER,
  aide:"Regarde bien le modèle : par quelle couleur commence chaque ligne ?"},
 {titre:"Défi : l'étoile", defi:true, x:4, y:4, dir:"N", blocs:BPR, max:10, sol:[REP(4,REP(3,AV,PE("v")),TG,TG,REP(3,AV),TD),PE("v")],
  aide:"Une branche : partir du centre, peindre 3 cases, revenir au centre, tourner. Il y a 4 branches. Et le centre ?"},
 {titre:"Défi : la cible", defi:true, x:0, y:0, dir:"E", blocs:BPR, max:23, sol:SOL_CIBLE,
  aide:"Trois cadres de plus en plus petits : rouge, bleu, jaune. Entre deux cadres, le robot se déplace d'une case en diagonale."},
 {titre:"Défi : prévois la cible", defi:true, type:"prevois", compte:"b", x:0, y:0, dir:"E", prog:SOL_CIBLE, qlab:"Nombre de cases bleues :",
  consigne:PREV+"combien de cases seront <b>bleues</b> à la fin.",
  aide:"Le cadre bleu a des côtés de 4 pas. Combien de cases forment son contour ?"},
 {titre:"Défi : le damier géant caché", defi:true, cache:true, x:1, y:1, dir:"E", blocs:BPR, max:19, sol:SOL_DGEANT,
  aide:"Quatre lignes de damier. Observe la première case de chaque ligne sur le modèle."},
 {titre:"Défi : le moulin", defi:true, x:4, y:4, dir:"N", blocs:BPR, max:14, sol:[REP(4,REP(3,AV,PE("r")),TD,AV,PE("r"),TD,TD,AV,TG,REP(3,AV),TG)],
  aide:"Une pale : 3 cases depuis le centre, puis une case sur le côté. Reviens au centre et tourne vers la pale suivante."},
];

const J6 = [
 {titre:"Une pomme sur deux", x:0, y:4, dir:"E", blocs:BJR0, max:4, sol:[REP(3,AV,AV,RA)],
  aide:"Dans la boucle : avancer deux fois, puis ramasser."},
 {titre:"Le tour du bosquet", x:2, y:2, dir:"E", blocs:BJR, max:5, sol:[REP(3,AV,AV,RA,TD)], ouvert:[[2,3]],
  aide:"Avancer, avancer, ramasser, tourner : ce motif se répète autour du bosquet."},
 {titre:"L'aller-retour", x:1, y:2, dir:"E", blocs:BJR, max:9, sol:[REP(3,AV,RA),TD,AV,TD,REP(3,AV,RA)],
  aide:"Une boucle pour la première rangée, un demi-tour (tourner, avancer, tourner), une boucle pour la deuxième."},
 {titre:"Avant et après la boucle", x:1, y:6, dir:"E", blocs:BJR, max:8, sol:[AV,TG,REP(4,AV,RA),TD,AV,RA],
  aide:"Place d'abord le robot au pied de la rangée, puis la boucle, puis la dernière pomme."},
 {titre:"Le zigzag", x:1, y:6, dir:"E", blocs:BJR, max:7, sol:[REP(3,AV,RA,TG,AV,RA,TD)],
  aide:"Une marche : avancer, ramasser, tourner, monter, ramasser, tourner."},
 {titre:"Trouve les erreurs !", type:"bug", x:1, y:6, dir:"E", blocs:BJR, max:7, sol:[REP(3,AV,RA,TG,AV,RA,TD)], depart:[REP(2,AV,RA,TD,AV,RA,TG)],
  aide:"Deux erreurs : le sens des virages et le nombre de marches."},
 {titre:"Le grand tour", x:1, y:1, dir:"E", blocs:BJR, max:7, sol:[REP(4,AV,AV,RA,AV,AV,TD)],
  aide:"Sur chaque côté, la pomme est au milieu. Écris un côté, puis répète-le."},
 {titre:"Une boucle dans une boucle", x:1, y:1, dir:"E", blocs:BJR, max:5, sol:[REP(4,REP(3,AV,RA),TD)],
  aide:"Un côté, puis tourner, 4 fois. La dernière pomme est sous le robot au départ !"},
 {titre:"Prévois : le tour", type:"prevois", x:2, y:2, dir:"E", prog:[REP(4,AV,RA,AV,TD)], pommes:[[4,2],[4,4]], qlab:QJ,
  consigne:PREV+"combien de pommes le robot aura dans son panier à la fin.",
  aide:"À chaque tour de boucle, le robot ramasse une seule pomme. Combien de tours ?"},
 {titre:"Les quatre coins", x:1, y:1, dir:"E", blocs:BJR, max:6, sol:[REP(4,REP(2,AV,AV,RA),TD)],
  aide:"Une pomme toutes les deux cases, 2 par côté, 4 côtés."},
 {titre:"Le serpent du potager", x:1, y:1, dir:"E", blocs:BJR, max:13, sol:SOL_SERPENT,
  aide:"Deux rangées font le motif : une vers la droite, demi-tour, une vers la gauche, demi-tour."},
 {titre:"Trouve les erreurs : le serpent", type:"bug", x:1, y:1, dir:"E", blocs:BJR, max:13, sol:SOL_SERPENT, depart:[REP(2,REP(4,AV,RA),TG,AV,TG,REP(4,AV,RA),TD,AV,TD)],
  aide:"Les demi-tours sont-ils dans le bon sens ? Mets-toi à la place du robot."},
 {titre:"Le panier", panier:3, x:1, y:3, dir:"E", blocs:BJV, max:5, sol:[REP(3,AV,RA),AV,VI],
  aide:"Nouveau : le panier ne contient que 3 pommes. Ramasse-les, puis vide le panier sur la caisse."},
 {titre:"La caisse au milieu", panier:3, x:4, y:3, dir:"O", blocs:BJV, max:9, sol:[REP(2,REP(3,AV,RA),TG,TG,REP(3,AV),VI)],
  aide:"Va chercher les pommes de gauche, reviens les vider, puis celles de droite. Un aller-retour se répète."},
 {titre:"Prévois : la caisse", type:"prevois", compte:"caisse", panier:3, x:4, y:3, dir:"O", prog:[REP(3,AV,RA),TG,TG,REP(3,AV),VI,REP(2,AV,RA)], qlab:QC,
  consigne:PREV+"combien de pommes seront <b>dans la caisse</b> à la fin (pas dans le panier).",
  aide:"Seules les pommes vidées avec le bloc « vider le panier » sont dans la caisse."},
 {titre:"Le long escalier", x:0, y:7, dir:"E", blocs:BJR, max:7, sol:[REP(5,AV,RA,TG,AV,RA,TD)],
  aide:"Une seule boucle suffit : combien de marches ?"},
 {titre:"Le carrefour", panier:2, x:4, y:4, dir:"N", blocs:BJV, max:10, sol:SOL_CARREF,
  aide:"Un voyage : aller chercher 2 pommes dans une allée, revenir, vider, tourner vers l'allée suivante. Il y a 4 allées."},
 {titre:"Défi : la spirale", defi:true, x:1, y:1, dir:"E", blocs:BJR, max:20, sol:[REP(2,REP(5,AV,RA),TD),REP(2,REP(4,AV,RA),TD),REP(2,REP(3,AV,RA),TD),REP(2,REP(2,AV,RA),TD)],
  aide:"La longueur des côtés diminue tous les deux côtés : 5, 5, 4, 4, 3, 3, 2, 2."},
 {titre:"Défi : le grand carrefour", defi:true, panier:3, x:4, y:4, dir:"N", blocs:BJV, max:10, sol:[REP(4,REP(3,AV,RA),TG,TG,REP(3,AV),VI,TD)],
  aide:"Comme le carrefour, avec 3 pommes par allée et un panier de 3."},
 {titre:"Défi : le grand panier", defi:true, panier:4, x:4, y:4, dir:"N", blocs:BJV, max:11, sol:[REP(2,REP(2,REP(2,AV,RA),TG,TG,REP(2,AV),TD),VI)],
  aide:"Le panier contient 4 pommes : on peut visiter deux allées avant de vider. Il faut trois boucles, les unes dans les autres."},
];

const J5 = [
 {titre:"Le carrefour", panier:2, x:4, y:4, dir:"N", blocs:BJV, max:10, sol:SOL_CARREF,
  aide:"Un voyage : 2 pommes, retour, vider, tourner. 4 allées."},
 {titre:"Le serpent", x:1, y:1, dir:"E", blocs:BJR, max:13, sol:SOL_SERPENT,
  aide:"Deux rangées font le motif : une vers la droite, demi-tour, une vers la gauche, demi-tour."},
 {titre:"Prévois : le carrefour", type:"prevois", compte:"caisse", panier:2, x:4, y:4, dir:"N", prog:[REP(3,REP(2,AV,RA),TG,TG,REP(2,AV),VI,TD)], ouvert:[[5,4],[6,4]], pommes:[[5,4],[6,4]], qlab:QC,
  consigne:PREV+"combien de pommes seront <b>dans la caisse</b> à la fin.",
  aide:"Chaque voyage rapporte 2 pommes. Combien de voyages ?"},
 {titre:"Le grand tour", panier:4, x:1, y:1, dir:"E", blocs:BJV, max:13, sol:[REP(2,AV,AV,RA,AV,AV,RA,TD),REP(2,REP(4,AV),TD),VI],
  aide:"Les pommes sont sur deux côtés. Ramasse-les, puis termine le tour pour revenir à la caisse."},
 {titre:"Trouve l'erreur : le carrefour", type:"bug", panier:2, x:4, y:4, dir:"N", blocs:BJV, max:10, sol:SOL_CARREF, depart:[REP(4,REP(2,AV,RA),TG,TG,REP(3,AV),VI,TD)],
  aide:"Combien de cases le robot doit-il faire pour revenir sur la caisse ?"},
 {titre:"Les quatre caisses", panier:4, x:1, y:1, dir:"E", blocs:BJV, max:7, sol:SOL_4CAISSES,
  aide:"Sur chaque côté : 4 pommes, puis une caisse dans le coin. Ce motif se répète 4 fois."},
 {titre:"Prévois : les quatre caisses", type:"prevois", compte:"caisse", panier:4, x:1, y:1, dir:"E", sol:SOL_4CAISSES, prog:[REP(3,REP(4,AV,RA),AV,VI,TD),REP(3,AV,RA)], qlab:QC,
  consigne:PREV+"combien de pommes seront <b>dans la caisse</b> à la fin.",
  aide:"Combien de côtés complets le robot fait-il avant la dernière boucle ? Les pommes de la dernière boucle restent dans le panier."},
 {titre:"Deux voyages", panier:3, x:1, y:3, dir:"E", blocs:BJV, max:20, sol:[REP(3,AV,RA),TG,TG,REP(3,AV),VI,TG,TG,REP(3,AV),REP(3,AV,RA),TG,TG,REP(6,AV),VI],
  aide:"Premier voyage : les 3 pommes les plus proches. Deuxième voyage : passe devant les cases vides, ramasse les 3 suivantes, reviens."},
 {titre:"La spirale", x:1, y:1, dir:"E", blocs:BJR, max:20, sol:[REP(2,REP(5,AV,RA),TD),REP(2,REP(4,AV,RA),TD),REP(2,REP(3,AV,RA),TD),REP(2,REP(2,AV,RA),TD)],
  aide:"Les côtés diminuent tous les deux virages : 5, 5, 4, 4, 3, 3, 2, 2."},
 {titre:"Trouve l'erreur : les quatre caisses", type:"bug", panier:4, x:1, y:1, dir:"E", blocs:BJV, max:7, sol:SOL_4CAISSES, depart:[REP(4,REP(4,AV,RA),VI,AV,TD)],
  aide:"Où le robot essaie-t-il de vider son panier ? Est-il sur une caisse ?"},
 {titre:"Le grand panier", panier:4, x:4, y:4, dir:"N", blocs:BJV, max:11, sol:[REP(2,REP(2,REP(2,AV,RA),TG,TG,REP(2,AV),TD),VI)],
  aide:"Le panier contient 4 pommes : deux allées avant de vider. Trois boucles, les unes dans les autres."},
 {titre:"Trouve l'erreur : le grand panier", type:"bug", panier:4, x:4, y:4, dir:"N", blocs:BJV, max:11, sol:[REP(2,REP(2,REP(2,AV,RA),TG,TG,REP(2,AV),TD),VI)], depart:[REP(4,REP(2,AV,RA),TG,TG,REP(2,AV),TD),VI],
  aide:"Le panier peut-il contenir toutes les pommes d'un coup ?"},
 {titre:"Le serpent aux caisses", panier:4, x:1, y:1, dir:"E", blocs:BJV, max:17, sol:[REP(2,REP(4,AV,RA),AV,VI,TD,AV,TD,REP(4,AV,RA),AV,VI,TG,AV,TG)],
  aide:"Au bout de chaque rangée, une caisse : vide le panier avant de faire demi-tour."},
 {titre:"Le grand zigzag", x:0, y:7, dir:"E", blocs:BJR, max:6, sol:[REP(6,AV,TG,AV,RA,TD)],
  aide:"Il n'y a une pomme qu'en haut de chaque marche. Une seule boucle suffit."},
 {titre:"Le grand carrefour", panier:3, x:4, y:4, dir:"N", blocs:BJV, max:10, sol:[REP(4,REP(3,AV,RA),TG,TG,REP(3,AV),VI,TD)],
  aide:"4 allées de 3 pommes, un panier de 3."},
 {titre:"Défi : la spirale à trous", defi:true, x:1, y:1, dir:"E", blocs:BJR, max:15, sol:[REP(2,REP(6,AV,RA),TD),REP(2,REP(4,AV,RA),TD),REP(2,REP(2,AV,RA),TD)],
  aide:"Les côtés raccourcissent de 2 cases tous les deux virages : 6, 6, 4, 4, 2, 2."},
 {titre:"Défi : prévois le serpent", defi:true, type:"prevois", compte:"caisse", panier:4, x:1, y:1, dir:"E", sol:[REP(2,REP(4,AV,RA),AV,VI,TD,AV,TD,REP(4,AV,RA),AV,VI,TG,AV,TG)], prog:[REP(2,REP(4,AV,RA),AV,VI,TD,AV,TD,REP(4,AV,RA),TG,AV,TG)], qlab:QC,
  consigne:PREV+"combien de pommes seront <b>dans la caisse</b> quand le robot s'arrêtera.",
  aide:"Ce programme oublie de vider le panier à un endroit. Que se passe-t-il quand le panier est plein ?"},
 {titre:"Défi : le double carrefour", defi:true, w:9, h:9, panier:2, x:4, y:4, dir:"N", blocs:BJV, max:22, sol:[REP(4,REP(2,AV,RA),TG,TG,REP(2,AV),VI,TG,TG,REP(2,AV),REP(2,AV,RA),TG,TG,REP(4,AV),VI,TD)],
  aide:"4 pommes par allée et un panier de 2 : deux voyages par allée. Le deuxième voyage va plus loin."},
 {titre:"Défi : deux allées par voyage", defi:true, panier:6, x:4, y:4, dir:"N", blocs:BJV, max:11, sol:[REP(2,REP(2,REP(3,AV,RA),TG,TG,REP(3,AV),TD),VI)],
  aide:"Le panier contient 6 pommes : deux allées de 3 avant de vider."},
 {titre:"Défi : le verger géant", defi:true, x:0, y:0, dir:"E", blocs:BJR, max:20, sol:[REP(2,REP(7,AV,RA),TD),REP(2,REP(5,AV,RA),TD),REP(2,REP(3,AV,RA),TD),REP(2,REP(1,AV,RA),TD)],
  aide:"Une spirale : 7, 7, 5, 5, 3, 3, 1, 1."},
];

const L6R = [
 {titre:"Une maison sur deux", x:0, y:3, dir:"E", blocs:BLR0, max:4, sol:[REP(3,AV,AV,DE)],
  aide:"Avancer deux fois, déposer : ce motif se répète."},
 {titre:"Le tour du pâté de maisons", x:1, y:1, dir:"E", blocs:BLR, max:6, sol:[REP(3,AV,AV,DE,AV,TD)],
  aide:"Sur chaque rue : avancer, avancer, déposer, avancer, tourner."},
 {titre:"Deux boucles à la suite", x:0, y:1, dir:"E", blocs:BLR, max:7, sol:[REP(5,AV),DE,TD,REP(4,AV),DE],
  aide:"Une boucle pour la première rue, déposer, tourner, une boucle pour la deuxième rue."},
 {titre:"La rue en escalier", x:0, y:7, dir:"E", blocs:BLR, max:7, sol:[REP(3,AV,TG,AV,TD,DE)],
  aide:"Une marche, puis déposer : ce motif se répète."},
 {titre:"Trouve l'erreur : le pâté", type:"bug", x:1, y:1, dir:"E", blocs:BLR, max:6, sol:[REP(3,AV,AV,DE,AV,TD)], depart:[REP(3,AV,AV,DE,AV,TG)],
  aide:"Le robot tourne-t-il du bon côté au coin de la rue ?"},
 {titre:"Le livreur pressé", x:1, y:1, dir:"E", blocs:BLR, max:5, sol:[REP(3,AV,AV,DE,TD)],
  aide:"5 blocs seulement : quel est le motif entre deux maisons ?"},
 {titre:"Une boucle dans une boucle", x:1, y:1, dir:"E", blocs:BLR, max:5, sol:[REP(4,REP(3,AV),TD,DE)],
  aide:"Avancer 3 fois, tourner, déposer : 4 fois."},
 {titre:"Trouve les erreurs !", type:"bug", x:1, y:1, dir:"E", blocs:BLR, max:5, sol:[REP(4,REP(3,AV),TD,DE)], depart:[REP(4,REP(2,AV),TD,DE)],
  aide:"Compte les cases entre deux virages."},
 {titre:"Le quartier en L", x:0, y:1, dir:"E", blocs:BLR, max:9, sol:[REP(2,REP(3,AV),DE),TD,REP(2,REP(3,AV),DE)],
  aide:"Sur chaque rue : avancer 3 fois puis déposer, deux fois. Des boucles dans des boucles."},
 {titre:"Les quatre coins", x:1, y:1, dir:"E", blocs:BLR, max:6, sol:[REP(4,REP(2,AV,AV,DE),TD)],
  aide:"Deux maisons par rue, quatre rues."},
 {titre:"Trouve l'erreur : les quatre coins", type:"bug", x:1, y:1, dir:"E", blocs:BLR, max:6, sol:[REP(4,REP(2,AV,AV,DE),TD)], depart:[REP(4,REP(2,AV,DE,AV),TD)],
  aide:"Où le robot dépose-t-il le premier colis ? Est-il juste à côté de la maison 1 ?"},
 {titre:"La spirale", x:1, y:1, dir:"E", blocs:BLR, max:10, sol:[REP(2,REP(5,AV),DE,TD),REP(2,REP(3,AV),DE,TD)],
  aide:"Deux longues rues de 5 cases, puis deux rues de 3 cases."},
 {titre:"La grande tournée", h:10, x:0, y:1, dir:"E", blocs:BLR, max:15, sol:SOL_TOURNEE,
  aide:"Deux rues forment le motif : une vers la droite, descendre, une vers la gauche, descendre."},
 {titre:"Trouve les erreurs : la tournée", type:"bug", h:10, x:0, y:1, dir:"E", blocs:BLR, max:15, sol:SOL_TOURNEE, depart:[REP(2,REP(6,AV),DE,TG,AV,AV,TG,REP(6,AV),DE,TD,AV,AV,TD)],
  aide:"Les demi-tours sont-ils dans le bon sens ?"},
 {titre:"La boucle triple", x:1, y:1, dir:"E", blocs:BLR, max:6, sol:[REP(2,REP(2,REP(3,AV),DE),TD)],
  aide:"Deux maisons par rue, deux rues : une boucle dans une boucle dans une boucle."},
 {titre:"Le peigne", x:0, y:1, dir:"E", blocs:BLR, max:12, sol:SOL_PEIGNE,
  aide:"Une dent du peigne : descendre la petite rue, déposer, remonter. Puis on passe à la dent suivante."},
 {titre:"Le grand carré", w:9, h:9, x:1, y:1, dir:"E", blocs:BLR, max:7, sol:[REP(4,REP(2,REP(3,AV),DE),TD)],
  aide:"Deux maisons par côté, toutes les 3 cases, et 4 côtés."},
 {titre:"Défi : le double escalier", defi:true, x:0, y:7, dir:"E", blocs:BLR, max:14, sol:[REP(3,AV,TG,AV,TD),DE,REP(3,AV,TD,AV,TG),DE],
  aide:"On monte trois marches, on livre, on descend trois marches, on livre."},
 {titre:"Défi : le double peigne", defi:true, x:0, y:4, dir:"E", blocs:BLR, max:15, sol:[REP(3,AV,AV,TD,AV,DE,TG,TG,AV,AV,DE,TG,TG,AV,TG)],
  aide:"À chaque carrefour, une maison en bas puis une maison en haut."},
 {titre:"Défi : la ville aux 9 maisons", defi:true, w:9, h:9, x:1, y:1, dir:"E", blocs:BLR, max:6, sol:[REP(3,REP(3,AV,AV,DE),TD)],
  aide:"Une maison toutes les deux cases, 3 maisons par rue, 3 rues."},
];

const L5R = [
 {titre:"Les quatre coins", x:1, y:1, dir:"E", blocs:BLR, max:6, sol:[REP(4,REP(2,AV,AV,DE),TD)],
  aide:"Deux maisons par rue, quatre rues."},
 {titre:"La spirale", x:1, y:1, dir:"E", blocs:BLR, max:10, sol:[REP(2,REP(5,AV),DE,TD),REP(2,REP(3,AV),DE,TD)],
  aide:"Deux rues de 5 cases, puis deux rues de 3 cases."},
 {titre:"La grande tournée", h:10, x:0, y:1, dir:"E", blocs:BLR, max:15, sol:SOL_TOURNEE,
  aide:"Deux rues forment le motif : une vers la droite, descendre, une vers la gauche, descendre."},
 {titre:"Trouve les erreurs !", type:"bug", h:10, x:0, y:1, dir:"E", blocs:BLR, max:15, sol:SOL_TOURNEE, depart:[REP(2,REP(6,AV),DE,TG,AV,AV,TG,REP(6,AV),DE,TD,AV,AV,TD)],
  aide:"Les demi-tours sont-ils dans le bon sens ?"},
 {titre:"La boucle triple", x:1, y:1, dir:"E", blocs:BLR, max:6, sol:[REP(2,REP(2,REP(3,AV),DE),TD)],
  aide:"Une boucle dans une boucle dans une boucle."},
 {titre:"Le peigne", x:0, y:1, dir:"E", blocs:BLR, max:12, sol:SOL_PEIGNE,
  aide:"Une dent : descendre la petite rue, déposer, remonter, passer à la suivante."},
 {titre:"Trouve l'erreur : le peigne", type:"bug", x:0, y:1, dir:"E", blocs:BLR, max:12, sol:SOL_PEIGNE, depart:[REP(3,AV,TD,AV,AV,DE,TG,TG,AV,AV,TG,AV)],
  aide:"Après être remonté, le robot repart-il dans la bonne direction ?"},
 {titre:"Le grand carré", w:9, h:9, x:1, y:1, dir:"E", blocs:BLR, max:7, sol:[REP(4,REP(2,REP(3,AV),DE),TD)],
  aide:"Deux maisons par côté, toutes les 3 cases, 4 côtés."},
 {titre:"Prévois : la tournée", type:"prevois", h:10, x:0, y:1, dir:"E", sol:SOL_TOURNEE, prog:[REP(2,REP(6,AV),DE,TD,AV,AV,TD,REP(5,AV),DE,TG,AV,AV,TG)], qlab:"Nombre de colis livrés :",
  consigne:"Ce programme contient une erreur. "+PREV+"combien de colis seront livrés avant que le robot s'arrête.",
  aide:"Compare les deux boucles de la tournée : vont-elles aussi loin l'une que l'autre ?"},
 {titre:"Le double peigne", x:0, y:4, dir:"E", blocs:BLR, max:15, sol:[REP(3,AV,AV,TD,AV,DE,TG,TG,AV,AV,DE,TG,TG,AV,TG)],
  aide:"À chaque carrefour, une maison en bas puis une maison en haut."},
 {titre:"Les collines", w:9, x:0, y:6, dir:"E", blocs:BLR, max:13, sol:[REP(2,REP(2,AV,TG,AV,TD),DE,REP(2,AV,TD,AV,TG),DE)],
  aide:"Monter deux marches, livrer, descendre deux marches, livrer : deux fois."},
 {titre:"Le double escalier", x:0, y:7, dir:"E", blocs:BLR, max:14, sol:[REP(3,AV,TG,AV,TD),DE,REP(3,AV,TD,AV,TG),DE],
  aide:"Trois marches vers le haut, livrer, trois marches vers le bas, livrer."},
 {titre:"La grande spirale", w:9, h:9, x:1, y:1, dir:"E", blocs:BLR, max:15, sol:SOL_GSPIRALE,
  aide:"Les rues raccourcissent de 2 cases tous les deux virages : 6, 6, 4, 4, 2, 2."},
 {titre:"Trouve l'erreur : la grande spirale", type:"bug", w:9, h:9, x:1, y:1, dir:"E", blocs:BLR, max:15, sol:SOL_GSPIRALE, depart:[REP(2,REP(6,AV),DE,TD),REP(2,REP(4,AV),DE,TD),REP(2,REP(3,AV),DE,TD)],
  aide:"Compte les cases des deux dernières rues."},
 {titre:"La ville aux 9 maisons", w:9, h:9, x:1, y:1, dir:"E", blocs:BLR, max:6, sol:[REP(3,REP(3,AV,AV,DE),TD)],
  aide:"Une maison toutes les deux cases, 3 par rue, 3 rues."},
 {titre:"Défi : prévois la spirale", defi:true, type:"prevois", w:9, h:9, x:1, y:1, dir:"E", sol:SOL_GSPIRALE, prog:[REP(2,REP(6,AV),DE,TD),REP(4,REP(4,AV),DE,TD)], qlab:"Nombre de colis livrés :",
  consigne:"Ce programme contient une erreur. "+PREV+"combien de colis seront livrés avant que le robot s'arrête.",
  aide:"Suis le robot rue par rue : où se trouve-t-il quand il dépose le 5e colis ?"},
 {titre:"Défi : le quartier en croix", defi:true, w:9, h:9, x:4, y:4, dir:"N", blocs:BLR, max:10, sol:SOL_CROIX,
  aide:"Une rue : deux maisons, toutes les deux cases, puis retour au carrefour et virage. Il y a 4 rues."},
 {titre:"Défi : prévois la croix", defi:true, type:"prevois", w:9, h:9, x:4, y:4, dir:"N", sol:SOL_CROIX, prog:[REP(4,REP(2,REP(2,AV),DE),TG,TG,REP(4,AV),TG)], qlab:"Nombre de colis livrés :",
  consigne:"Ce programme contient une erreur. "+PREV+"combien de colis seront livrés avant que le robot s'arrête.",
  aide:"Après la première rue, le robot tourne-t-il vers la rue de la maison 3 ?"},
 {titre:"Défi : le grand peigne", defi:true, w:9, x:0, y:1, dir:"E", blocs:BLR, max:12, sol:[REP(4,AV,TD,AV,AV,DE,TG,TG,AV,AV,TD,AV)],
  aide:"Un peigne à 4 dents : même motif qu'avant, répété une fois de plus."},
 {titre:"Défi : le grand serpentin", defi:true, h:10, x:0, y:1, dir:"E", blocs:BLR, max:17, sol:[REP(2,REP(2,REP(3,AV),DE),TD,AV,AV,TD,REP(2,REP(3,AV),DE),TG,AV,AV,TG)],
  aide:"Deux maisons par rue, toutes les 3 cases. Une rue vers la droite, descendre, une rue vers la gauche, descendre : deux fois."},
];
[["peintre",P6],["peintre",P5],["jardin",J6],["jardin",J5],["livreur",L6R],["livreur",L5R]].forEach(([j,T])=>T.forEach(L=>{ prepare(L, j); if(!L.defi && L.type!=="prevois") L.voir=true; }));

const PACKS = {
  "6e": {key:"staal-laby6-", levels:L6, start:"l_start"},
  "5e": {key:"staal-nombres5-", levels:L5, start:"l_start5"},
  "peintre6": {key:"staal-peintre6-", levels:P6, start:"l_start"}, "peintre5": {key:"staal-peintre5-", levels:P5, start:"l_start"},
  "jardin6": {key:"staal-jardin6-", levels:J6, start:"l_start"}, "jardin5": {key:"staal-jardin5-", levels:J5, start:"l_start"},
  "livreur6": {key:"staal-livreur6-", levels:L6R, start:"l_start"}, "livreur5": {key:"staal-livreur5-", levels:L5R, start:"l_start"}
};

function init(root, pack, opts){
  defineBlocks(); P=PACKS[pack]; LEVELS=P.levels; OPT=opts||{};
  SUB=(OPT.niv||LEVELS.map((_,i)=>i)).filter(i=>i>=0 && i<LEVELS.length);
  root.innerHTML = `<div class="laby">
    <div class="lhead"><div class="llevels" id="llevels"></div><p class="where" id="lleg"></p></div>
    <div class="lgrid">
      <div class="lleft"><h2 id="ltitre"></h2><p id="lconsigne" class="lconsigne"></p><div id="lmaze"></div>
        <div class="lbtns" id="lbtns"></div>
        <p class="lcount" id="lcount"></p><div class="lmsg" id="lmsg" hidden></div>
        <details class="lhelp"><summary>Besoin d'aide ?</summary><p id="laide"></p><div id="lsol"></div></details></div>
      <div class="lright"><div id="lws" class="lws"></div><div id="lstatic" class="lstatic" hidden></div></div>
    </div></div>`;
  const nd = SUB.filter(i=>LEVELS[i].defi).length;
  document.getElementById("lleg").innerHTML = !nd ? "" : OPT.niv ? `Les niveaux en orange sont des <b>défis</b> pour aller plus loin.` : `Les ${nd} derniers niveaux (en orange) sont des <b>défis</b> pour aller plus loin.`;
  WS = Blockly.inject(document.getElementById("lws"), {
    renderer:"zelos", media:"lib/blockly/media/", sounds:false, trashcan:true, scrollbars:true,
    zoom:{controls:true, wheel:false, startScale:(window.innerWidth<600?0.66:0.82), maxScale:1.4, minScale:0.5},
    move:{scrollbars:true, drag:true, wheel:true},
    theme: THEME = THEME || Blockly.Theme.defineTheme("staal", {base:Blockly.Themes.Classic, fontStyle:{family:"Arial, Helvetica, sans-serif", size:12, weight:"600"}, startHats:true,
      componentStyles:{workspaceBackgroundColour:"#f9f9fb", flyoutBackgroundColour:"#eef0f5", flyoutOpacity:1}}),
    toolbox:{kind:"flyoutToolbox", contents:[{kind:"block",type:"l_avancer"}]}
  });
  WS.addChangeListener(Blockly.Events.disableOrphans);
  WS.addChangeListener(e=>{ if(e.isUiEvent) return; count(); if(!timer && e.type!==Blockly.Events.FINISHED_LOADING) save(); });
  let start = +(store.get("niveau")||0); if(!SUB.includes(start)){ const d=done(); start=SUB.find(i=>!d.includes(i)); if(start===undefined) start=SUB[0]; }
  load(start);
  RO=new ResizeObserver(()=>{ if(WS) Blockly.svgResize(WS); }); RO.observe(document.getElementById("lws"));
}
function levelsBar(){
  const d=done();
  document.getElementById("llevels").innerHTML = SUB.map((i,j)=>{ const L=LEVELS[i]; return `<button class="lnum${i===cur?" on":""}${d.includes(i)?" ok":""}${L.defi?" defi":""}" data-i="${i}" aria-label="Niveau ${j+1}${L.defi?" (défi)":""}${d.includes(i)?" (réussi)":""}">${j+1}</button>`; }).join("");
  document.querySelectorAll("#llevels .lnum").forEach(b=>b.onclick=()=>{ stop(); load(+b.dataset.i); });
}
const TB = k => { const t={kind:"block", type:"l_"+k}; const L=LEVELS[cur];
  if(k==="repeter") t.fields={N:3};
  if(k==="peindre") t.fields={C: L.c0 || premCouleur(L.sol||L.prog||[]) || "r"};
  if(CALC.includes(k)){ const f=L.fixe&&L.fixe[k]; t.fields={N: f!==undefined?f:(k==="multiplier"?2:k==="ajouter"?3:1)}; }
  return t; };
const statique = L => ["prevois","coffre"].includes(L.type);
function consigneJeu(L){
  if(L.jeu==="peintre") return L.cache ? "Reproduis le modèle (dessiné sous la grille) : peins exactement ces cases, avec les bonnes couleurs, sans rien peindre en trop." : "Peins exactement les cases en pointillés, avec la bonne couleur, sans rien peindre en trop.";
  if(L.jeu==="jardin") return L.panier ? `Range toutes les pommes dans la caisse. Attention : le panier ne contient que <b>${L.panier} pommes</b> ; vide-le sur la caisse avant qu'il déborde !` : "Ramasse toutes les pommes du jardin, dans l'ordre que tu veux.";
  const n=L.map.join("").replace(/[^1-9]/g,"").length;
  return `Livre les ${n} colis dans l'ordre : ${[...Array(n)].map((_,i)=>"maison "+(i+1)).join(", puis ")}. Pour déposer un colis, le robot doit être sur la route, juste à côté de la maison.`;
}
function consigne(L){
  if(L.consigne) return L.consigne;
  if(L.jeu) return (L.type==="bug" ? "<b>Ce programme ne marche pas : corrige-le.</b> " : "") + consigneJeu(L);
  if(L.type==="prevois") return L.v0!==undefined ? "Sans lancer le programme, prévois le nombre qu'affichera le robot en arrivant au drapeau." : "Sans lancer le programme, prévois sur quel drapeau (A, B ou C) le robot va s'arrêter.";
  if(L.type==="coffre") return "Le programme est déjà écrit. Trouve avec quel nombre le robot doit partir pour ouvrir la porte.";
  if(L.type==="bug") return "Ce programme ne marche pas. Corrige-le pour que le robot arrive au drapeau.";
  if(L.type==="formule") return `La porte s'ouvre si le robot affiche <b>${L.formule}</b>. Ton programme sera essayé avec les nombres de départ ${L.tests.join(", ")} : le « ? » du bloc de départ représente ce nombre.`;
  return L.v0!==undefined ? `Le robot part avec le nombre <b>${L.v0}</b>. Ouvre la porte et amène-le au drapeau.` : "Amène le robot jusqu'au drapeau.";
}
function load(i){
  cur=i; store.set("niveau", i); const L=LEVELS[i];
  document.getElementById("ltitre").textContent = `Niveau ${numero(i)}${OPT.niv?" sur "+SUB.length:""}${L.defi?" · Défi":""} · ${L.titre.replace(/^Défi : /,"")}`;
  if(OPT.onChange) OPT.onChange(i, done());
  document.getElementById("lconsigne").innerHTML = consigne(L);
  document.getElementById("lmaze").innerHTML = mazeSVG(L);
  document.getElementById("laide").textContent = L.aide;
  document.getElementById("lsol").innerHTML = (L.voir && L.sol) ? `<details class="lsolbox"><summary>Toujours bloqué ? Voir une solution possible</summary><p class="where">Essaie d'abord avec l'aide ! Voici <b>une</b> solution (il en existe parfois d'autres) :</p>${progHTML(L.sol, L.v0)}</details>`
     : (L.voir && statique(L)) ? `<details class="lsolbox"><summary>Toujours bloqué ? Voir la réponse</summary><p>Le robot doit partir avec <b>${fmtN(L.rep)}</b>. Vérifie en refaisant le calcul dans l'ordre du programme.</p></details>` : "";
  const h=document.querySelector(".laby details.lhelp"); if(h) h.open=false;
  levelsBar(); msg("");
  /* boutons */
  let btns="";
  if(L.type==="prevois" && L.jeu) btns = `<label class="lask" for="lin">${L.qlab}</label><input id="lin" class="lin" inputmode="numeric" autocomplete="off"><button class="btn primary" id="lgo">Vérifier en lançant</button>`;
  else if(L.type==="prevois" && L.v0===undefined) btns = `<span class="lask">Ma réponse :</span>${["A","B","C"].map(k=>`<button class="btn lchoice" data-k="${k}">Drapeau ${k}</button>`).join("")}`;
  else if(L.type==="prevois") btns = `<label class="lask" for="lin">Le robot affichera :</label><input id="lin" class="lin" inputmode="text" autocomplete="off"><button class="btn primary" id="lgo">Vérifier en lançant</button>`;
  else if(L.type==="coffre") btns = `<label class="lask" for="lin">Le robot part avec :</label><input id="lin" class="lin" inputmode="text" autocomplete="off"><button class="btn primary" id="lgo">⚑ Lancer</button>`;
  else btns = `<button class="btn primary" id="lrun">⚑ Lancer le programme</button><button class="btn" id="lreset">↺ Remettre le robot</button>${L.type==="bug"?`<button class="btn" id lrestart>Reprendre le programme du début</button>`:""}`;
  document.getElementById("lbtns").innerHTML = btns.replace("id lrestart",'id="lrestart"');
  const $=id=>document.getElementById(id);
  if($("lrun")) $("lrun").onclick = run;
  if($("lreset")) $("lreset").onclick = ()=>{ stop(); place(); msg(""); };
  if($("lrestart")) $("lrestart").onclick = ()=>{ stop(); store.del("prog-"+cur); load(cur); };
  document.querySelectorAll(".lchoice").forEach(b=>b.onclick=()=>check(b.dataset.k));
  if($("lgo")) $("lgo").onclick = ()=>check(($("lin").value||"").trim());
  if($("lin")) $("lin").onkeydown = e=>{ if(e.key==="Enter") $("lgo").click(); };
  /* zone de droite : blocs ou programme affiché */
  const st=$("lstatic"), ws=$("lws");
  if(statique(L)){ ws.hidden=true; st.hidden=false; $("lcount").innerHTML=""; blocsFixes(L); place(); return; }
  ws.hidden=false; st.hidden=true;
  if(WS2){ const w=WS2; WS2=null; w.dispose(); st.innerHTML=""; }
  if(Blockly.common && Blockly.common.setMainWorkspace) Blockly.common.setMainWorkspace(WS);
  WS.options.maxBlocks = L.max + 1;
  WS.updateToolbox({kind:"flyoutToolbox", contents:L.blocs.map(TB)});
  Blockly.Events.disable();
  WS.clear();
  let ok=false; const saved=store.get("prog-"+i);
  if(saved){ try{ Blockly.serialization.workspaces.load(JSON.parse(saved), WS); ok=WS.getBlocksByType(P.start).length===1; }catch(e){ WS.clear(); } }
  if(!ok){ WS.clear(); const s=WS.newBlock(P.start); s.initSvg(); s.render(); if(L.depart) build(s, L.depart); }
  const s0=WS.getBlocksByType(P.start)[0]; s0.setDeletable(false);
  if(P.start==="l_start5"){ s0.setFieldValue(L.type==="formule"?"?":String(L.v0), "V"); }
  Blockly.Events.enable();
  WS.updateToolbox({kind:"flyoutToolbox", contents:L.blocs.map(TB)});   /* la palette est recalculée une fois l'espace vidé (sinon elle peut rester grisée) */
  Blockly.svgResize(WS); showStart();
  WS.getAllBlocks(false).forEach(b=>{ if(b.type!==P.start) b.setEnabled(!!b.getRootBlock() && b.getRootBlock().type===P.start); });
  count(); place();
}
/* niveaux « prévois » et « coffre-fort » : le programme est affiché avec les MÊMES blocs que d'habitude, mais on ne peut pas le modifier */
function blocsFixes(L){
  const st=document.getElementById("lstatic");
  if(WS2){ const w=WS2; WS2=null; w.dispose(); }
  st.innerHTML=`<p class="lstatic-t">Le programme <span class="lstatic-s">(déjà écrit, on ne peut pas le modifier)</span> :</p><div id="lws2" class="lws2"></div>`;
  const sc=window.innerWidth<600?0.75:0.9;
  WS2=Blockly.inject(document.getElementById("lws2"), {readOnly:true, renderer:"zelos", media:"lib/blockly/media/", sounds:false, scrollbars:false,
    zoom:{controls:false, wheel:false, startScale:sc}, move:{scrollbars:false, drag:false, wheel:false}, theme:THEME});
  Blockly.Events.disable();
  const s=WS2.newBlock(P.start); s.initSvg();
  if(P.start==="l_start5") s.setFieldValue(L.type==="coffre"?"?":String(L.v0), "V");
  s.render(); build(s, L.prog, WS2);
  Blockly.Events.enable();
  const bb=WS2.getBlocksBoundingBox(), div=document.getElementById("lws2");
  div.style.height=Math.ceil((bb.bottom-bb.top)*sc+36)+"px"; div.style.width=Math.ceil((bb.right-bb.left)*sc+36)+"px";
  Blockly.svgResize(WS2);
  const vm=WS2.getMetricsManager().getViewMetrics(true), p=s.getRelativeToSurfaceXY();
  Blockly.Events.disable(); s.moveBy(vm.left+16/sc-p.x, vm.top+16/sc-p.y); Blockly.Events.enable();
}
/* construit un programme (arbre) sous un bloc */
function build(parent, list, ws){
  ws=ws||WS;
  const mk=n=>{ const b=ws.newBlock("l_"+n[0]); b.initSvg();
    if(n[0]==="repeter"){ b.setFieldValue(n[1],"N"); chain(b.getInput("DO").connection, n[2]); }
    else if(CALC.includes(n[0])) b.setFieldValue(n[1],"N");
    else if(n[0]==="peindre") b.setFieldValue(n[1],"C");
    b.render(); return b; };
  const chain=(conn,l)=>{ let c=conn; l.forEach(n=>{ const b=mk(n); c.connect(b.previousConnection); c=b.nextConnection; }); };
  chain(parent.nextConnection, list);
}
function showStart(){
  const st=WS.getBlocksByType(P.start)[0]; if(!st) return;
  const vm=WS.getMetricsManager().getViewMetrics(true), p=st.getRelativeToSurfaceXY();
  Blockly.Events.disable(); st.moveBy(vm.left+20/WS.scale-p.x, vm.top+20/WS.scale-p.y); Blockly.Events.enable();
}
function save(){ if(!WS || statique(LEVELS[cur])) return; try{ store.set("prog-"+cur, JSON.stringify(Blockly.serialization.workspaces.save(WS))); }catch(e){} }
function nb(){ return WS.getAllBlocks(false).filter(b=>b.type!==P.start).length; }
function count(){ if(!WS) return; const L=LEVELS[cur]; if(statique(L)) return; const el=document.getElementById("lcount"); if(el) el.innerHTML = `Blocs utilisés : <b>${nb()}</b> sur ${L.max} au maximum`; }
function place(x, y, d, anim){
  const L=LEVELS[cur], {R}=parse(L); if(x===undefined){ x=R[0]; y=R[1]; d=DIRS[L.dir]; angle=d*90; if(L.jeu){ document.getElementById("lmaze").innerHTML=mazeSVG(L); compteur(L,0,0); } setVal(L.type==="coffre"||L.type==="formule"?"?":L.v0); doorsReset(); }
  if(L.noir) eclaire(x, y);
  const bot=document.getElementById("lbot"); if(!bot) return;
  const tr = anim ? "transform .32s ease-in-out" : "none";
  bot.style.transition = tr; bot.style.transform = `translate(${x*CELL+CELL/2}px, ${y*CELL+CELL/2}px) rotate(${angle}deg)`;
  const val=document.getElementById("lval"); if(val){ val.style.transition=tr; val.style.transform=`translate(${x*CELL+CELL/2}px, ${y*CELL+CELL/2}px)`; }
}
/* niveaux « dans le noir » : les cases autour du robot s'éclairent, et restent éclairées (gardées pour ce niveau) */
function eclaire(x, y){
  const ici=[]; for(let dy=-1; dy<=1; dy++) for(let dx=-1; dx<=1; dx++) ici.push((x+dx)+"-"+(y+dy));
  if(LEVELS[cur].noir==="oubli"){ document.querySelectorAll(".lfogc.vu").forEach(r=>r.classList.remove("vu")); ici.forEach(k=>{ const r=document.getElementById("fg-"+k); if(r) r.classList.add("vu"); }); return; }
  let vu; try{ vu=JSON.parse(store.get("vu2-"+cur)||"[]"); }catch(e){ vu=[]; } let neuf=false;
  ici.forEach(k=>{ if(!vu.includes(k)){ vu.push(k); neuf=true; } });
  vu.forEach(k=>{ const r=document.getElementById("fg-"+k); if(r) r.classList.add("vu"); }); if(neuf) store.set("vu2-"+cur, JSON.stringify(vu)); }
function setVal(v){ const t=document.getElementById("lvalt"); if(t) t.textContent = (v===undefined?"":fmtN(v)); }
function doorsReset(){ document.querySelectorAll(".ldoor").forEach(g=>g.classList.remove("open","shut")); }
function msg(h, kind){ const el=document.getElementById("lmsg"); if(!el) return; el.hidden=!h; el.className="lmsg "+(kind||""); el.innerHTML=h; }
function stop(){ if(timer){ clearTimeout(timer); timer=null; } if(WS) WS.highlightBlock(null); setBusy(false); }
function setBusy(b){ document.querySelectorAll("#lbtns button, #lbtns input").forEach(x=>x.disabled=b); }

/* anime une liste d'actions, puis appelle fin() */
function animate(res, fin, fast){
  let k=0; setBusy(true);
  const step=()=>{
    if(k>=res.acts.length){ timer=null; if(WS) WS.highlightBlock(null); setBusy(false); fin(); return; }
    const a=res.acts[k++]; if(WS && a.id) WS.highlightBlock(a.id);
    if(a.t==="look"){ timer=setTimeout(step, fast?40:90); return; }
    if(a.t==="calc"){ setVal(a.v); const v=document.getElementById("lval"); if(v){ v.classList.remove("pop"); void v.getBBox(); v.classList.add("pop"); } timer=setTimeout(step, fast?250:520); return; }
    if(a.t==="paint"){ const g=document.getElementById("lpaint"); if(g){ const old=document.getElementById(`pt-${a.x}-${a.y}`); if(old) old.remove();
        g.insertAdjacentHTML("beforeend", `<rect id="pt-${a.x}-${a.y}" class="lpt" x="${a.x*CELL+3}" y="${a.y*CELL+3}" width="${CELL-6}" height="${CELL-6}" rx="5" fill="${COUL[a.c]}"/>`); }
      compteur(LEVELS[cur], a.ok); timer=setTimeout(step, fast?160:300); return; }
    if(a.t==="pick"||a.t==="empty"){ if(a.t==="pick"){ const ap=document.getElementById("ap-"+a.k.replace(",","-")); if(ap) ap.classList.add("pris"); }
      else { const c=document.getElementById("lcrate"); if(c) c.textContent=a.c; }
      compteur(LEVELS[cur], a.n, a.b); timer=setTimeout(step, fast?200:420); return; }
    if(a.t==="drop"){ const h=document.getElementById("lh-"+a.h); if(h) h.classList.add("livre"); compteur(LEVELS[cur], a.n); timer=setTimeout(step, fast?220:480); return; }
    if(a.t==="rien"){ const bot=document.getElementById("lbot"); bot.classList.remove("lnon"); void bot.getBBox(); bot.classList.add("lnon"); timer=setTimeout(step, 500); return; }
    if(a.t==="open"){ const g=document.querySelector(`.ldoor[data-k="${a.k}"]`); if(g) g.classList.add("open"); timer=setTimeout(step, 260); return; }
    if(a.t==="turn") angle += a.k*90;
    if(a.t==="bump"||a.t==="locked"){ const bot=document.getElementById("lbot"); const dx=D[a.d][0]*10, dy=D[a.d][1]*10; bot.style.transition="transform .15s"; bot.style.transform=`translate(${a.x*CELL+CELL/2+dx}px, ${a.y*CELL+CELL/2+dy}px) rotate(${angle}deg)`;
      if(a.t==="locked"){ const kk=(a.x+D[a.d][0])+","+(a.y+D[a.d][1]); const g=document.querySelector(`.ldoor[data-k="${kk}"]`); if(g) g.classList.add("shut"); }
      timer=setTimeout(()=>{ place(a.x,a.y,a.d,true); timer=setTimeout(step,250); },160); return; }
    place(a.x, a.y, a.d, true); timer=setTimeout(step, fast?220:380);
  };
  step();
}
function win(extra){
  const d=done(), avant=SUB.every(i=>d.includes(i)); if(!d.includes(cur)){ d.push(cur); store.set("done", JSON.stringify(d)); } levelsBar();
  const nxt=SUB[SUB.indexOf(cur)+1];
  msg(`<b>Bravo, niveau réussi !</b>${extra||""}${nxt!==undefined?` <br><button class="btn primary" id="lnext">Niveau suivant →</button>`:OPT.onFin?` <br><button class="btn primary" id="lfin">${OPT.fin||"Terminer la séance"} →</button>`:" <br>Tu as terminé tous les niveaux : bravo !"}`, "ok");
  const nx=document.getElementById("lnext"); if(nx) nx.onclick=()=>load(nxt);
  const fb=document.getElementById("lfin"); if(fb) fb.onclick=()=>OPT.onFin(done());
  if(OPT.onChange) OPT.onChange(cur, d);
  if(!avant && SUB.every(i=>d.includes(i)) && OPT.onFin) OPT.onFin(d);
}
function failMsg(res){
  const L=LEVELS[cur], I=res.info||{}, pl=(n,m)=>`${n} ${m}${n>1?"s":""}`;
  if(L.jeu){
    if(res.end==="mur") return L.jeu==="livreur" ? "<b>Attention !</b> Le robot ne peut rouler que sur la route grise. Regarde où il s'est arrêté, puis corrige ton programme." : L.jeu==="jardin" ? "<b>Aïe !</b> Le robot s'est cogné contre une haie. Regarde où il s'est arrêté, puis corrige ton programme." : "<b>Aïe !</b> Le robot est sorti de la toile. Regarde où il s'est arrêté, puis corrige ton programme.";
    if(res.end==="dessin"){ const t=[]; if(I.manque) t.push(`${pl(I.manque,"case")} du modèle ${I.manque>1?"ne sont pas peintes":"n'est pas peinte"}`); if(I.couleur) t.push(`${pl(I.couleur,"case")} ${I.couleur>1?"ont":"a"} la mauvaise couleur`); if(I.trop) t.push(`${pl(I.trop,"case")} ${I.trop>1?"sont peintes":"est peinte"} en trop (hors du modèle)`);
      return `<b>Presque !</b> Le dessin n'est pas encore exactement le modèle : ${t.join(", ")}.`; }
    if(res.end==="rien") return "<b>Il n'y a pas de pomme ici !</b> Le robot a voulu ramasser sur une case vide. Regarde où il s'est arrêté.";
    if(res.end==="plein") return `<b>Le panier est plein !</b> Il ne contient que ${L.panier} pommes : va d'abord le vider dans la caisse.`;
    if(res.end==="pascaisse") return "<b>Il n'y a pas de caisse ici !</b> Le panier se vide seulement quand le robot est sur la caisse.";
    if(res.end==="pasmaison") return "<b>Aucune maison à côté !</b> Pour déposer un colis, le robot doit être sur la route, juste à côté de la maison.";
    if(res.end==="mauvaise") return `<b>Mauvaise maison !</b> Ce colis était pour la maison n° ${I.attendu} : il faut livrer les maisons dans l'ordre.`;
    if(res.end==="boucle") return "<b>Le programme est beaucoup trop long !</b> Vérifie le nombre de répétitions.";
    if(L.jeu==="jardin") return I.panier ? `<b>Presque !</b> Il reste des pommes dans le panier : vide-le dans la caisse.` : `<b>Presque !</b> Le programme est fini, mais il reste des pommes dans le jardin.`;
    return "<b>Presque !</b> Le programme est fini, mais il reste des colis à livrer.";
  }
  if(res.end==="mur") return "<b>Aïe !</b> Le robot s'est cogné contre une haie. Regarde où il s'est arrêté, puis corrige ton programme.";
  if(res.end==="porte"){ const a=res.acts[res.acts.length-1]; if(LEVELS[cur].muet) return `<b>La porte reste fermée !</b> Le robot affiche ${fmtN(a.v)}, mais ce n'est pas le code. Relis l'indice gravé sur la porte.`; return `<b>La porte reste fermée !</b> Le robot affiche ${fmtN(a.v)}, mais le code de la porte est ${fmtN(a.code)}.`; }
  if(res.end==="boucle") return "<b>Le programme est beaucoup trop long !</b> Vérifie le nombre de répétitions.";
  return "<b>Presque !</b> Le programme est fini, mais le robot n'est pas sur le drapeau. Il manque des blocs ?";
}
function run(){
  stop(); place(); msg("");
  const L=LEVELS[cur], starts=WS.getBlocksByType(P.start); const prog = starts.length ? tree(starts[0].getNextBlock()) : [];
  if(!prog.length){ msg("Ton programme est vide : accroche des blocs sous « quand le drapeau vert est cliqué ».", "ko"); return; }
  if(L.fixe){ const bad=[]; const walk=l=>l.forEach(n=>{ if(n[0] in L.fixe && n[1]!==L.fixe[n[0]]) bad.push(n[0]); if(n[0]==="repeter") walk(n[2]); }); walk(prog);
    if(bad.length){ msg(`Dans ce niveau, tu dois utiliser exactement ${Object.entries(L.fixe).map(([k,v])=>`« ${k==="ajouter"?"ajouter "+v:k==="enlever"?"enlever "+v:"multiplier par "+v} »`).join(" et ")}, sans changer les nombres.`, "ko"); return; } }
  if(L.type==="formule"){ runTests(L, prog, 0, []); return; }
  const res=simulate(L, prog, L.v0);
  animate(res, ()=>{
    if(res.end==="ok"){ const n=nb(), opt=blocksIn(L.sol); win(` Tu as utilisé ${n} bloc${n>1?"s":""}.${L.type!=="bug" && n>opt?` <br>Défi : c'est possible avec seulement ${opt} bloc${opt>1?"s":""}. Essaie de faire plus court !`:""}`); }
    else msg(failMsg(res), "ko");
  });
}
function runTests(L, prog, i, lines){
  if(i>=L.tests.length){ win(`<br>${lines.join("<br>")}<br>Ton programme marche pour n'importe quel nombre de départ : c'est la formule !`); return; }
  const v0=L.tests[i]; place(); setVal(v0);
  document.querySelectorAll(".ldcode").forEach(t=>t.textContent=fmtN(L.fn(v0)));
  msg(`Essai ${i+1} sur ${L.tests.length} : le robot part avec ${v0}, la porte demande ${fmtN(L.fn(v0))}.`, "");
  const res=simulate(L, prog, v0);
  animate(res, ()=>{
    if(res.end==="ok"){ lines.push(`Essai ${i+1} : départ ${v0} → code ${fmtN(L.fn(v0))} ✓`); timer=setTimeout(()=>runTests(L, prog, i+1, lines), 500); }
    else { lines.push(`Essai ${i+1} : départ ${v0} → ✗`); msg(`${failMsg(res)}<br>${lines.join("<br>")}`, "ko"); }
  }, true);
}
/* niveaux « prévois » et « coffre-fort » */
function check(ans){
  stop(); place(); msg("");
  const L=LEVELS[cur];
  if(L.type==="prevois" && L.jeu){
    const v=Number(ans.replace(",",".")); if(ans==="" || !isFinite(v)){ msg("Écris un nombre.", "ko"); return; }
    const res=simulate(L, L.prog);
    animate(res, ()=>{ if(v===res.v) win(` Tu avais prévu ${fmtN(v)} : c'est exact.`); else msg(`<b>Raté !</b> Tu avais prévu ${fmtN(v)}, mais la bonne réponse est ${fmtN(res.v)}. Relis le programme bloc par bloc en suivant le robot avec ton doigt.`, "ko"); });
    return;
  }
  if(L.type==="prevois" && L.v0===undefined){
    const res=simulate(L, L.prog);
    animate(res, ()=>{ if(ans===res.flag) win(` Le robot s'est bien arrêté sur le drapeau ${res.flag}.`); else msg(`<b>Raté !</b> Tu avais choisi le drapeau ${ans}, mais le robot s'est arrêté sur le drapeau ${res.flag}. Relis le programme bloc par bloc en suivant le robot.`, "ko"); });
    return;
  }
  const v=Number(ans.replace(/[−–]/g,"-").replace(",","."));
  if(ans==="" || !isFinite(v)){ msg("Écris un nombre.", "ko"); return; }
  if(L.type==="prevois"){
    const res=simulate(L, L.prog, L.v0);
    animate(res, ()=>{ if(v===res.v) win(` Le robot affiche bien ${fmtN(res.v)}.`); else msg(`<b>Raté !</b> Tu avais prévu ${fmtN(v)}, mais le robot affiche ${fmtN(res.v)}. Refais le calcul bloc par bloc.`, "ko"); });
    return;
  }
  /* coffre */
  setVal(v); const res=simulate(L, L.prog, v);
  animate(res, ()=>{ if(res.end==="ok") win(` Avec ${fmtN(v)} au départ, la porte s'ouvre.`); else msg(failMsg(res)+" Essaie un autre nombre de départ.", "ko"); });
}
function levels(pack){ return PACKS[pack].levels.map(L=>({t:L.titre, defi:!!L.defi})); }
function destroy(){ OPT={}; stop(); if(WS2){ const w=WS2; WS2=null; w.dispose(); } if(RO){ RO.disconnect(); RO=null; } if(WS){ const w=WS; WS=null; w.dispose(); } }
return {init, destroy, levels, L6, L5, simulate, blocksIn, PACKS, parse, trace};
})();
