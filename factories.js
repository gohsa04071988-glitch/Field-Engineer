function buildSweet() {
  var src = mkCell('src', 'source', null, 1, 0, 0); var strA = mkCell('strA', 'node', 'straight', 1, 1, 0);
  var tB = mkCell('tB', 'node', 'turn', 2, 2, 0); var strC = mkCell('strC', 'node', 'straight', 2, 2, 1);
  var tD = mkCell('tD', 'node', 'turn', 0, 2, 2); var strE = mkCell('strE', 'node', 'straight', 1, 3, 2);
  var slJ = mkCell('slJ', 'slot', null, 0, 4, 2); slJ.piece = { kind: 'straight', dir: 1 };
  var teeT = mkCell('teeT', 'node', 'tee', 1, 5, 2); var slG = mkCell('slG', 'slot', null, 0, 6, 2); slG.piece = { kind: 'straight', dir: 1 };
  var blH = mkCell('blH', 'bulb', null, 0, 7, 2); var blI = mkCell('blI', 'bulb', null, 0, 5, 3);
  linkCells(src, strA); linkCells(strA, tB); linkCells(tB, strC); linkCells(strC, tD); linkCells(tD, strE);
  linkCells(strE, slJ); linkCells(slJ, teeT); linkCells(teeT, slG); linkCells(slG, blH); linkCells(teeT, blI);
  return src;
}
var FACTORY_SWEET = {
  id: 'sweet', title: 'СЛАДКИЙ ШТАМП', short: 'ШТАМП', rank: 1, reward: 'Магнитный захват', unlock: 'hronos',
  story: 'Линия глазировки встала: контур разомкнут по всей длине. Семь разных повреждений.',
  lockedText: 'Первый объект — открыт с самого начала.', petrovichFirst: 'Молодой, тут не один узел с ума сошёл. Читай чертёж как лестницу — сверху вниз.',
  petrovichWin: 'Глазировка пошла! Награда ждёт на складе.', note: '', mechNote: 'Механика: поворот узлов гаечным ключом и вставка секций из наряда в слоты.',
  gridW: 8, gridH: 4, slotPiece: { kind: 'straight', dir: 1 }, build: function () { return buildSweet(); },
  levels: {
    l1: { slack: 6, faults: { src: 'src', strA: 'rot', tB: 'rot', teeT: 'rot', tD: 'rust', slG: 'empty', slJ: 'wrong' } },
    l4: { slack: 2, faults: { src: 'src', strE: 'rot', tD: 'rot', teeT: 'rot', tB: 'rust', slJ: 'empty', slG: 'wrong' } },
    l7: { slack: 0, faults: { src: 'src', strC: 'rot', tB: 'rot', teeT: 'rot', tD: 'rust', slG: 'empty', slJ: 'wrong' } }
  }
};
function buildHronos() {
  var src = mkCell('src', 'source', null, 1, 0, 4); var slP = mkCell('slP', 'slot', null, 0, 1, 4); slP.piece = { kind: 'straight', dir: 1 };
  var strP = mkCell('strP', 'node', 'straight', 1, 2, 4); var tA = mkCell('tA', 'node', 'turn', 3, 3, 4);
  var strB = mkCell('strB', 'node', 'straight', 2, 3, 3); var teeT = mkCell('teeT', 'node', 'tee', 1, 3, 2);
  var slS = mkCell('slS', 'slot', null, 0, 4, 2); slS.piece = { kind: 'straight', dir: 1 };
  var blR = mkCell('blR', 'bulb', null, 0, 5, 2); var tL = mkCell('tL', 'node', 'turn', 1, 2, 2);
  var tL2 = mkCell('tL2', 'node', 'turn', 3, 2, 3); var blL = mkCell('blL', 'bulb', null, 0, 1, 3);
  linkCells(src, slP); linkCells(slP, strP); linkCells(strP, tA); linkCells(tA, strB); linkCells(strB, teeT);
  linkCells(teeT, slS); linkCells(slS, blR); linkCells(teeT, tL); linkCells(tL, tL2); linkCells(tL2, blL);
  return src;
}
var FACTORY_HRONOS = {
  id: 'hronos', title: 'ХРОНОС-М', short: 'ХРОНОС', rank: 2, reward: 'Разводной ключ', unlock: 'volt',
  story: 'Ток идёт змейкой через весь цех, а слоты не принимают готовых секций — их надо перебирать.',
  lockedText: 'Откроется после сдачи объекта «Сладкий Штамп».', petrovichFirst: 'Тут слоты — как каталог запчастей: тапаешь — листаются варианты. Выбери верную секцию.',
  petrovichWin: 'Реле щёлкнуло! А на обороте чертежа — чья-то записка…', note: 'НА ОБОРОТЕ ЧЕРТЕЖА, чужим почерком: «Не всё сломалось само. Сверяй контуры. — М.»',
  mechNote: 'Механика СЛОТ-ЛИСТОК: тап по слоту перебирает секции по кругу — пусто, прямая, угол.',
  gridW: 6, gridH: 5, cycleSlot: true, slotPiece: { kind: 'straight', dir: 1 }, build: function () { return buildHronos(); },
  levels: {
    l1: { slack: 6, faults: { src: 'src', tA: 'rot', strP: 'rot', teeT: 'rot', tL2: 'rust', slP: 'empty', slS: 'wrong' } },
    l4: { slack: 2, faults: { src: 'src', tA: 'rot', strB: 'rot', teeT: 'rot', tL: 'rust', slS: 'empty', slP: 'wrong' } },
    l7: { slack: 0, faults: { src: 'src', tA: 'rot', strB: 'rot', teeT: 'rot', tL: 'rust', slS: 'empty', slP: 'wrong' } }
  }
};
function buildVolt() {
  var src = mkCell('src', 'source', null, 1, 0, 3); var strM = mkCell('strM', 'node', 'straight', 1, 1, 3);
  var teeT = mkCell('teeT', 'node', 'tee', 1, 2, 3); var slA = mkCell('slA', 'slot', null, 0, 3, 3); slA.piece = { kind: 'straight', dir: 1 };
  var tA2 = mkCell('tA2', 'node', 'turn', 3, 4, 3); var tA3 = mkCell('tA3', 'node', 'turn', 2, 4, 2);
  var blA2 = mkCell('blA2', 'bulb', null, 0, 3, 2); var tB = mkCell('tB', 'node', 'turn', 0, 2, 4);
  var strB = mkCell('strB', 'node', 'straight', 1, 3, 4); var slB = mkCell('slB', 'slot', null, 0, 4, 4); slB.piece = { kind: 'straight', dir: 1 };
  var blB = mkCell('blB', 'bulb', null, 0, 5, 4);
  linkCells(src, strM); linkCells(strM, teeT); linkCells(teeT, slA); linkCells(slA, tA2); linkCells(tA2, tA3); linkCells(tA3, blA2);
  linkCells(teeT, tB); linkCells(tB, strB); linkCells(strB, slB); linkCells(slB, blB);
  return src;
}
var FACTORY_VOLT = {
  id: 'volt', title: 'ВОЛЬТАЖ-9', short: 'ВОЛЬТАЖ', rank: 3, reward: 'Индикатор фазы', unlock: 'milk',
  story: 'Тройник раздаёт ток на две ветки разной длины. Гореть должны ОБЕ колбы.',
  lockedText: 'Откроется после сдачи объекта «Хронос-М».', petrovichFirst: 'Шина одна — потребителя два. Длинная ветка — через два колена. Обе колбы или никак.',
  petrovichWin: 'Оба контура держат! Слушай… на распределителе следы чужого ключа.', note: 'ЗАПИСКА В ПАНЕЛИ ВОЛЬТАЖА-9: «Тройник крутили не случайно. Приходил человек в жёлтой каске. — М.»',
  mechNote: 'Механика: две ветки от одного тройника — длинная и короткая, без защиты ни одна колба не считается.',
  gridW: 6, gridH: 5, slotPiece: { kind: 'straight', dir: 1 }, build: function () { return buildVolt(); },
  levels: {
    l1: { slack: 6, faults: { src: 'src', strM: 'rot', tA2: 'rot', teeT: 'rot', tB: 'rust', slA: 'empty', slB: 'wrong' } },
    l4: { slack: 2, faults: { src: 'src', tB: 'rot', strB: 'rot', teeT: 'rot', tA2: 'rust', slB: 'empty', slA: 'wrong' } },
    l7: { slack: 0, faults: { src: 'src', strM: 'rot', tA3: 'rot', teeT: 'rot', tA2: 'rust', slA: 'empty', slB: 'wrong' } }
  }
};
function buildMilk() {
  var src = mkCell('src', 'source', null, 1, 0, 0); var strM = mkCell('strM', 'node', 'straight', 1, 1, 0);
  var teeT = mkCell('teeT', 'node', 'tee', 1, 2, 0); var slS = mkCell('slS', 'slot', null, 0, 3, 0); slS.piece = { kind: 'straight', dir: 1 };
  var blS = mkCell('blS', 'bulb', null, 0, 4, 0); var tC1 = mkCell('tC1', 'node', 'turn', 0, 2, 1);
  var strC = mkCell('strC', 'node', 'straight', 1, 3, 1); var tC2 = mkCell('tC2', 'node', 'turn', 2, 4, 1);
  var tC3 = mkCell('tC3', 'node', 'turn', 0, 4, 2); var slH = mkCell('slH', 'slot', null, 0, 5, 2); slH.piece = { kind: 'straight', dir: 1 };
  var blH = mkCell('blH', 'bulb', null, 0, 6, 2);
  linkCells(src, strM); linkCells(strM, teeT); linkCells(teeT, slS); linkCells(slS, blS);
  linkCells(teeT, tC1); linkCells(tC1, strC); linkCells(strC, tC2); linkCells(tC2, tC3); linkCells(tC3, slH); linkCells(slH, blH);
  return src;
}
var FACTORY_MILK = {
  id: 'milk', title: 'МОЛОЧНЫЙ ДВОР', short: 'МОЛОКО', rank: 4, reward: 'Пресс-насадка', unlock: 'steel',
  story: 'Холодная ветка уходит каскадом углов вниз, и узлы на ней стоят на электрозащёлках.',
  lockedText: 'Откроется после сдачи объекта «Вольтаж-9».', petrovichFirst: 'Защёлки, молодой. Пока по соседней ветке не пойдёт ток, узел не провернёшь. Порядок — всё.',
  petrovichWin: 'Молоко пошло чистое. Охрана говорит: на записи склада — человек в жёлтой каске.', note: 'ПРИМЕЧАНИЕ ОХРАНЫ: «Человек в жёлтой каске — Сергей, бывший мастер второй смены. Уволился в пятницу. — М.»',
  mechNote: 'Механика ЭЛЕКТРОЗАЩЁЛКИ: узлы с молнией поддаются, только когда соседняя ветка уже под током.',
  gridW: 7, gridH: 3, slotPiece: { kind: 'straight', dir: 1 }, build: function () { return buildMilk(); },
  levels: {
    l1: { slack: 6, latches: { tC2: 1, tC3: 1 }, faults: { src: 'src', strM: 'rot', tC1: 'rot', teeT: 'rot', tC2: 'rust', slS: 'empty', slH: 'wrong' } },
    l4: { slack: 2, latches: { tC2: 1, tC3: 1 }, faults: { src: 'src', strM: 'rot', tC1: 'rot', teeT: 'rot', tC3: 'rust', slH: 'empty', slS: 'wrong' } },
    l7: { slack: 0, latches: { tC2: 1, tC3: 1 }, faults: { src: 'src', strM: 'rot', tC1: 'rust', teeT: 'rot', strC: 'rot', slH: 'empty', slS: 'wrong' } }
  }
};
function buildSteel() {
  var src = mkCell('src', 'source', null, 1, 0, 0); var str0 = mkCell('str0', 'node', 'straight', 1, 1, 0);
  var tee1 = mkCell('tee1', 'node', 'tee', 1, 2, 0); var slA = mkCell('slA', 'slot', null, 0, 3, 0); slA.piece = { kind: 'straight', dir: 1 };
  var blA = mkCell('blA', 'bulb', null, 0, 4, 0); var tB1 = mkCell('tB1', 'node', 'turn', 0, 2, 1);
  var strB = mkCell('strB', 'node', 'straight', 1, 3, 1); var tee2 = mkCell('tee2', 'node', 'tee', 1, 4, 1);
  var slC = mkCell('slC', 'slot', null, 0, 5, 1); slC.piece = { kind: 'straight', dir: 1 }; var blC = mkCell('blC', 'bulb', null, 0, 6, 1);
  var tD = mkCell('tD', 'node', 'turn', 0, 4, 2); var blD = mkCell('blD', 'bulb', null, 0, 5, 2);
  linkCells(src, str0); linkCells(str0, tee1); linkCells(tee1, slA); linkCells(slA, blA);
  linkCells(tee1, tB1); linkCells(tB1, strB); linkCells(strB, tee2); linkCells(tee2, slC); linkCells(slC, blC);
  linkCells(tee2, tD); linkCells(tD, blD);
  return src;
}
var FACTORY_STEEL = {
  id: 'steel', title: 'СТАЛЬГРАД', short: 'СТАЛЬ', rank: 5, reward: 'Золотой гаечный ключ', unlock: '',
  story: 'Шина делится дважды: валки, ножницы и подача. Узлы заклинены — крутятся против часовой.',
  lockedText: 'Откроется после сдачи объекта «Молочный Двор».', petrovichFirst: 'Последний наряд. Тут узлы заклинены: ключ ходит назад. Считай тапы — их ровно столько, сколько нужно.',
  petrovichWin: 'Стан гудит как живой. У ворот стоит человек в жёлтой каске. Он ждёт тебя.', note: 'ФИНАЛ. Человек в жёлтой каске — Мария Сомова, диспетчер до Петровича. Все эти годы она проверяла контуры и оставляла записки тем, кто придёт после. Теперь твоя очередь оставлять записи на обороте чертежей.',
  mechNote: 'Механика ОБРАТНЫЕ УЗЛЫ: тап крутит узел назад — повёрнутый узел требует трёх тапов. Плюс защёлки.',
  gridW: 7, gridH: 3, reverseNodes: true, slotPiece: { kind: 'straight', dir: 1 }, build: function () { return buildSteel(); },
  levels: {
    l1: { slack: 6, latches: { tB1: 1, tD: 1 }, faults: { src: 'src', str0: 'rot', tee1: 'rot', tB1: 'rot', tD: 'rust', slA: 'empty', slC: 'wrong' } },
    l4: { slack: 2, latches: { tB1: 1, tD: 1 }, faults: { src: 'src', str0: 'rot', tee2: 'rot', tB1: 'rust', tD: 'rot', slA: 'wrong', slC: 'empty' } },
    l7: { slack: 0, latches: { tB1: 1, tD: 1 }, faults: { src: 'src', str0: 'rot', tee1: 'rot', tee2: 'rot', tB1: 'rust', slA: 'empty', slC: 'wrong' } }
  }
};
window.FACTORY_LIB = { sweet: FACTORY_SWEET, hronos: FACTORY_HRONOS, volt: FACTORY_VOLT, milk: FACTORY_MILK, steel: FACTORY_STEEL };