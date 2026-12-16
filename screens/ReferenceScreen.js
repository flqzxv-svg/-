import React, { useMemo, useState } from 'react';
import {
  View, Text as NativeText, TextInput, ScrollView, TouchableOpacity,
  StyleSheet, Image
} from 'react-native';
import AppText from '../components/AppText';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme/colors';
import { places } from '../data/places';
import { museums } from '../data/museums';
import { hotels } from '../data/hotels';

const Text = AppText;

const articles = {
  'Ленские столбы': {
    intro: 'Ленские столбы — протяжённый природный комплекс высоких скальных образований на берегах Лены. Вертикальные утёсы формируют узнаваемый ландшафт речной долины и являются одной из наиболее известных природных достопримечательностей Якутии.',
    importance: 'Объект представляет интерес для знакомства с геологической историей региона, речными ландшафтами и природным наследием. В исходных данных приложения отмечен статус объекта Всемирного наследия ЮНЕСКО.',
    observe: 'Во время знакомства с объектом обратите внимание на силуэт скал, их расположение вдоль реки, различия форм и панораму долины.',
    note: 'Для посещения природных территорий заранее уточняйте сезонность маршрутов, правила доступа, погодные условия и требования администрации охраняемой территории.'
  },
  'Якутск': {
    intro: 'Якутск — столица Республики Саха (Якутия), один из главных административных, культурных, образовательных и транспортных центров региона. В данных приложения указано основание города в 1632 году.',
    importance: 'Город помогает понять современную жизнь республики: здесь сосредоточены учреждения культуры, образования, музеи и городская инфраструктура. Якутск также служит отправной точкой для многих путешествий по региону.',
    observe: 'При знакомстве с городом можно сочетать прогулки по общественным пространствам с посещением музеев и изучением истории освоения бассейна Лены.',
    note: 'Планируя поездку, учитывайте большие расстояния внутри республики и сезонные особенности транспортного сообщения.'
  },
  'Вилюйск': {
    intro: 'Вилюйск — исторический город на реке Вилюй. В приложении он представлен как один из старейших городов Якутии с богатым историческим и культурным наследием.',
    importance: 'Город связан с историей Вилюйского региона и позволяет рассматривать развитие поселений за пределами столицы республики. Это важная точка для знакомства с историей западной части Якутии.',
    observe: 'Отдельное внимание стоит уделить краеведческому музею, истории города и роли реки Вилюй в жизни местных населённых пунктов.',
    note: 'Перед посещением музеев уточняйте режим работы и возможность проведения экскурсий.'
  },
  'Оймякон': {
    intro: 'Оймякон известен как Полюс холода — одно из наиболее холодных постоянно населённых мест планеты. Его образ тесно связан с суровым климатом и приспособлением человека к жизни в условиях экстремально низких температур.',
    importance: 'Оймякон интересен не только климатическими особенностями, но и повседневной жизнью местных жителей, традициями и способами организации быта в холодном регионе.',
    observe: 'Знакомясь с местностью, обращайте внимание на природную среду, особенности поселения и рассказы местных жителей о сезонном укладе жизни.',
    note: 'Поездки требуют тщательной подготовки. Проверяйте прогноз, состояние дорог, транспорт и рекомендации местных служб; не отправляйтесь в путь без подходящей экипировки.'
  },
  'Ледник Булуус': {
    intro: 'Булуус — природная наледь, известная тем, что отдельные участки льда сохраняются в тёплый сезон. В описании приложения это явление связывается с подземными источниками и местными климатическими условиями.',
    importance: 'Объект наглядно показывает разнообразие природных процессов Якутии и то, как вода, рельеф и температура формируют необычные ландшафты.',
    observe: 'Интерес представляют фактура и слоистость льда, сочетание ледяных участков с летним природным окружением.',
    note: 'Лёд может быть скользким и непрочным. Соблюдайте ограждения и указания на территории, не выходите на опасные участки.'
  },
  'Музей-заповедник Дружба': {
    intro: 'Музей-заповедник «Дружба» расположен в Соттинцах Усть-Алданского улуса. В базе приложения он описан как историко-архитектурный комплекс с традиционными постройками, предметами быта и памятниками истории народов Якутии.',
    importance: 'Музейная территория помогает представить традиционную архитектуру, повседневную жизнь и исторические контакты народов региона. Это не просто собрание предметов, а пространство, где историческая среда становится частью рассказа.',
    observe: 'Обратите внимание на устройство традиционных построек, назначение предметов быта и пояснения экскурсоводов о культурном контексте экспонатов.',
    note: 'Уточняйте график работы, сезонность открытых площадок и условия экскурсионного обслуживания.'
  },
  'Кимберлитовая трубка Мир': {
    intro: 'Кимберлитовая трубка «Мир» — известный объект, связанный с историей открытия и освоения алмазных месторождений Якутии. В приложении он отнесён к категории промышленного наследия.',
    importance: 'Объект позволяет рассказать о роли алмазодобывающей промышленности в развитии Мирного и всей республики, а также о взаимосвязи природных ресурсов, технологий и жизни города.',
    observe: 'В справочном контексте важны история освоения месторождения, значение алмазной отрасли и изменения, которые промышленное развитие принесло региону.',
    note: 'Не следует воспринимать карьер как обычную смотровую площадку: доступ к промышленным территориям регулируется. Посещение возможно только при наличии официально разрешённого маршрута.'
  },
  'Токинский Становик': {
    intro: 'Токинский Становик — горная территория Южной Якутии, которую приложение описывает через высокие вершины, горные озёра и природные ландшафты.',
    importance: 'Территория представляет интерес для знакомства с горной природой юга республики и разнообразием ландшафтов Якутии — от речных долин до высокогорных участков.',
    observe: 'Внимание привлекают рельеф, смена высотных природных поясов, горные водоёмы и удалённость природных участков от крупных населённых пунктов.',
    note: 'Маршруты в горной местности требуют подготовки, проверки доступности дорог и троп, погодных условий и сопровождения опытных специалистов.'
  },
  'Алданский краеведческий музей': {
    intro: 'Алданский краеведческий музей знакомит с историей Алданского района, природой Южной Якутии и развитием золотодобычи.',
    importance: 'Музей помогает увидеть, как природные ресурсы и промышленное освоение повлияли на формирование населённых пунктов, экономику и культурную историю района.',
    observe: 'При осмотре экспозиций полезно обращать внимание на местные исторические документы, предметы быта, природные коллекции и материалы о развитии золотодобычи.',
    note: 'Состав экспозиций и доступность экскурсий могут меняться. Актуальную информацию следует уточнять у музея.'
  },
  'Музей Полюс холода': {
    intro: 'Музей Полюс холода в Верхоянском районе посвящён истории Верхоянска, климатическим особенностям региона и жизни людей в условиях сурового северного климата.',
    importance: 'Экспозиция помогает связать климатические сведения с человеческим опытом: жилищем, одеждой, транспортом, хозяйством и повседневными решениями жителей Севера.',
    observe: 'Особенно интересны материалы о климате, истории населённого пункта и способах адаптации человека к длительным холодным периодам.',
    note: 'Перед поездкой в Верхоянский район проверяйте транспортную доступность, сезонные условия и режим работы музея.'
  },
  'Улахан-Тарын': {
    intro: 'Улахан-Тарын — крупная наледь в долине реки Момы. Наледи возникают, когда вода выходит на поверхность и замерзает при отрицательных температурах, формируя ледяные пласты.',
    importance: 'Объект показывает особенности водного режима и зимних природных процессов в северных районах Якутии. Наледи являются характерным природным явлением для ряда территорий Сибири.',
    observe: 'Можно рассматривать масштаб ледяного поля, его поверхность и связь с долиной реки и окружающим рельефом.',
    note: 'Не выходите на лёд без оценки безопасности: состояние поверхности и водных потоков может быть неоднородным.'
  },
  'Усть-Ленский заповедник': {
    intro: 'Усть-Ленский заповедник расположен в арктической части Якутии, в районе дельты реки Лены. В данных приложения подчёркнута его роль в сохранении арктических экосистем, водно-болотных угодий, животных и птиц.',
    importance: 'Заповедные территории нужны для сохранения природных комплексов и научного наблюдения за ними. Дельта Лены важна как сложная система островов, проток, водоёмов и сезонных местообитаний.',
    observe: 'В справочном описании особенно важны арктические ландшафты, водные пространства, сезонные изменения и разнообразие птиц и других животных.',
    note: 'Заповедник имеет особый режим охраны. Посещение возможно только по правилам администрации и при наличии необходимых разрешений.'
  },
  'Кисиляхские скалы': {
    intro: 'Кисиляхские скалы — природные останцы необычной формы, которые издали могут напоминать человеческие фигуры. Их очертания формируются длительными процессами разрушения и выветривания горных пород.',
    importance: 'Кисиляхи интересны как геологический и визуальный феномен, а также как часть культурного восприятия северных горных ландшафтов.',
    observe: 'Рассматривайте силуэты с разных безопасных точек и обращайте внимание на то, как форма скал меняется в зависимости от ракурса и освещения.',
    note: 'Участки могут быть удалёнными и труднодоступными. Планируйте посещение с учётом погоды, маршрута и рекомендаций местных проводников.'
  },
  'Природный парк Синяя': {
    intro: 'Природный парк «Синяя» связан с долиной реки Синей и известен скальными образованиями, речными ландшафтами и природным разнообразием.',
    importance: 'Парк представляет интерес для изучения речной долины и процессов, которые формируют скальные берега и окружающие ландшафты. Он также важен для бережного природного туризма.',
    observe: 'Обратите внимание на сочетание реки, скал, растительности и панорам долины. Соблюдайте правила посещения природной территории.',
    note: 'Уточняйте сезонность водных и пеших маршрутов, состояние подъездов и требования администрации парка.'
  },
  'Черкехский музей': {
    intro: 'Черкехский историко-мемориальный музей в Таттинском улусе знакомит посетителей с историей Якутии, традиционным бытом и культурным наследием народа саха.',
    importance: 'Музейная экспозиция помогает увидеть связь семейной памяти, истории населённых пунктов и культурных традиций. Такие музеи сохраняют предметы и свидетельства местной истории.',
    observe: 'При посещении полезно обращать внимание на назначение бытовых предметов, традиционные занятия, семейные истории и пояснения сотрудников музея.',
    note: 'Уточняйте часы работы и возможность экскурсии заранее.'
  },
};

const culture = [
  { title: 'История Якутии', category: 'История и культура', description: 'История региона складывалась на протяжении многих столетий. Важную роль в жизни территории играли реки, сезонные пути, традиционное хозяйство, торговые и культурные связи. Современная Республика Саха (Якутия) объединяет многочисленные районы и города с различной историей и природными условиями.', sections: [
    ['Исторический контекст', 'Река Лена и её притоки служили важными путями сообщения. История населённых пунктов связана с природными ресурсами, перемещениями людей, развитием торговли, административных центров и промышленности.'],
    ['Что изучать', 'Для более глубокого знакомства сопоставляйте историю отдельных городов, музейные коллекции, памятники и устные рассказы жителей. История региона многослойна и не сводится к одной дате или событию.']
  ]},
  { title: 'Ысыах', category: 'Традиции', description: 'Ысыах — традиционный летний праздник народа саха, связанный с обновлением природы, встречей лета, благопожеланиями и единением людей. Праздник объединяет обрядовые, музыкальные, танцевальные и спортивные элементы.', sections: [
    ['Обрядовая часть', 'В традиционной программе может присутствовать алгыс — благопожелание, обращённое к силам природы и благополучию людей. Конкретные формы проведения различаются в зависимости от места и традиции.'],
    ['Осуохай', 'Круговой танец осуохай сопровождается пением и движением участников по кругу. Он символизирует общность, преемственность и коллективное участие.'],
    ['Современное значение', 'Сегодня Ысыах остаётся важным культурным событием, объединяющим традиционные элементы, встречи семей и общественные празднования.']
  ]},
  { title: 'Олонхо', category: 'Устное наследие', description: 'Олонхо — героический эпос народа саха и одна из значимых форм его устного художественного наследия. Произведения олонхо исполняются сказителями — олонхосутами — и передают представления о мире, героях, долге, борьбе и гармонии.', sections: [
    ['Исполнение', 'Традиционное исполнение сочетает повествование, выразительную речь и разные интонационные способы передачи персонажей. Мастерство сказителя играет важную роль в сохранении эпоса.'],
    ['Темы', 'В сюжетах часто отражаются противостояние добра и зла, защита родной земли, ответственность героя, отношения между мирами и представления о справедливости.'],
    ['Культурная ценность', 'Олонхо сохраняет язык, образную систему, историческую память и мировоззренческие представления народа саха.']
  ]},
  { title: 'Традиционная культура народа саха', category: 'Традиции', description: 'Традиционная культура народа саха включает язык, устное творчество, музыку, ремёсла, одежду, украшения, обычаи и знания о жизни в условиях северной природы.', sections: [
    ['Материальная культура', 'Предметы быта, одежда, жилище, инструменты и украшения отражают климатические условия, доступные материалы и практические потребности людей.'],
    ['Нематериальное наследие', 'Язык, песни, благопожелания, эпические сказания, семейные обычаи и праздничные практики передаются между поколениями.'],
    ['Бережное знакомство', 'При посещении культурных площадок важно уважать местные правила, корректно обращаться с экспонатами и уточнять значение обрядов у специалистов и носителей традиции.']
  ]}
];

const placeEntries = places.map((p) => {
  const article = articles[p.name] || {};
  return {
    id: `place-${p.id}`, title: p.name, category: p.category || 'Достопримечательность',
    location: p.ulus || p.city || '', description: p.description || '',
    image: p.image, kind: 'place',
    sections: [
      ['Подробно об объекте', article.intro || p.description || 'Описание объекта будет дополнено.'],
      ['Значение и особенности', article.importance || 'Материал поможет познакомиться с объектом и его местом в истории и природе Якутии.'],
      ['На что обратить внимание', article.observe || 'Изучите особенности объекта и информацию на месте.'],
      ['Полезно знать', article.note || 'Перед поездкой уточните режим посещения, доступность и местные правила.']
    ],
    coordinates: Number.isFinite(p.latitude) && Number.isFinite(p.longitude) ? `${p.latitude}, ${p.longitude}` : ''
  };
});

const museumEntries = museums.map(m => ({
  id: `museum-${m.id}`, title: m.name, category: 'Музей',
  location: m.city || '', description: m.description || '',
  image: m.image, kind: 'museum',
  price: `${m.price} ₽`,
  sections: [
    ['О музее', m.description || 'Музей знакомит с историей и культурой региона.'],
    ['Какую тему раскрывает', `Экспозиция связана с историей, природой или культурным наследием территории ${m.city || 'Якутии'}.`],
    ['Как подготовиться к посещению', 'Перед визитом уточните часы работы, стоимость билетов, наличие экскурсий, правила фото- и видеосъёмки.']
  ]
}));

const hotelEntries = hotels.map(h => ({
  id: `hotel-${h.id}`, title: h.name, category: 'Размещение',
  location: h.city || '', description: h.description || '',
  image: h.image, kind: 'hotel',
  price: `${h.price} ₽ / ночь`, rating: h.rating ? `${h.rating}/5 · демонстрационные данные` : '',
  sections: [
    ['Описание из базы приложения', h.description || 'Описание размещения не заполнено.'],
    ['Параметры в приложении', `Город или район: ${h.city || 'не указан'}. Указанная тестовая цена: ${h.price} ₽ за ночь.`],
    ['Перед бронированием', 'Уточните точный адрес, наличие свободных номеров, итоговую стоимость, условия отмены, включённые услуги и способы оплаты непосредственно у объекта размещения.']
  ]
}));

const cultureEntries = culture.map((c, i) => ({
  id: `culture-${i}`, title: c.title, category: c.category,
  description: c.description, sections: c.sections, kind: 'culture'
}));

const entries = [...placeEntries, ...museumEntries, ...hotelEntries, ...cultureEntries];
const filters = ['Все', 'Достопримечательности', 'Музеи', 'Размещение', 'История и культура'];

function matches(item, filter) {
  if (filter === 'Все') return true;
  if (filter === 'Достопримечательности') return item.kind === 'place';
  if (filter === 'Музеи') return item.kind === 'museum';
  if (filter === 'Размещение') return item.kind === 'hotel';
  return item.kind === 'culture';
}

export default function ReferenceScreen() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Все');
  const [expanded, setExpanded] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('ru');
    return entries.filter(item => matches(item, filter) &&
      (!q || [item.title, item.category, item.location, item.description,
        ...(item.sections || []).flat()].join(' ').toLocaleLowerCase('ru').includes(q)));
  }, [query, filter]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <Ionicons name="library-outline" size={29} color={colors.accent} />
            <Text style={styles.logo}>Справочник</Text>
          </View>
        </View>

        <Text style={styles.eyebrow}>ЭНЦИКЛОПЕДИЯ / РЕСПУБЛИКА САХА</Text>
        <Text style={styles.heading}>Узнайте Якутию</Text>
        <Text style={styles.lead}>
          Подробные материалы о природных местах, городах, музеях, традициях и культуре региона.
        </Text>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Содержание справочника</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}><Text style={styles.summaryNumber}>{places.length}</Text><Text style={styles.summaryLabel}>объектов</Text></View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}><Text style={styles.summaryNumber}>{museums.length}</Text><Text style={styles.summaryLabel}>музеев</Text></View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}><Text style={styles.summaryNumber}>{hotels.length}</Text><Text style={styles.summaryLabel}>размещения</Text></View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}><Text style={styles.summaryNumber}>{culture.length}</Text><Text style={styles.summaryLabel}>темы</Text></View>
          </View>
        </View>

        <View style={styles.search}>
          <Ionicons name="search-outline" size={20} color={colors.secondary} />
          <TextInput value={query} onChangeText={setQuery}
            placeholder="Найти объект, район или тему"
            placeholderTextColor={colors.secondary} style={styles.searchInput} />
          {!!query && <TouchableOpacity onPress={() => setQuery('')}><Ionicons name="close-circle" size={19} color={colors.secondary} /></TouchableOpacity>}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {filters.map(item => (
            <TouchableOpacity key={item} onPress={() => setFilter(item)}
              style={[styles.filter, filter === item && styles.filterActive]}>
              <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Материалы справочника</Text>
        <Text style={styles.result}>{filtered.length} материалов</Text>

        {filtered.map(item => {
          const open = expanded === item.id;
          const icon = item.kind === 'museum' ? 'business-outline' :
            item.kind === 'hotel' ? 'bed-outline' :
            item.kind === 'culture' ? 'book-outline' : 'compass-outline';
          return (
            <View key={item.id} style={styles.card}>
              <TouchableOpacity activeOpacity={0.8}
                onPress={() => setExpanded(open ? null : item.id)}>
                {!!item.image && <Image source={item.image} style={styles.cardImage} resizeMode="cover" />}
                <View style={styles.cardBody}>
                  <View style={styles.cardTopline}>
                    <View style={styles.iconBox}><Ionicons name={icon} size={19} color={colors.text} /></View>
                    <Text style={styles.category}>{item.category}</Text>
                    {!!item.location && <Text style={styles.location}> · {item.location}</Text>}
                    <View style={styles.flex} />
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={19} color={colors.secondary} />
                  </View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  {!!item.description && <Text style={styles.cardDescription} numberOfLines={open ? 0 : 3}>{item.description}</Text>}
                  {!!item.price && <Text style={styles.price}>{item.price}</Text>}
                  {!!item.rating && <Text style={styles.smallNote}>{item.rating}</Text>}
                </View>
              </TouchableOpacity>

              {open && (
                <View style={styles.article}>
                  {(item.sections || []).map(([title, body], index) => (
                    <View key={`${item.id}-${index}`} style={styles.articleSection}>
                      <Text style={styles.articleHeading}>{title}</Text>
                      <Text style={styles.articleText}>{body}</Text>
                    </View>
                  ))}
                  {!!item.coordinates && <View style={styles.coordinateBox}><Ionicons name="location-outline" size={16} color={colors.accent} /><Text style={styles.coordinateText}>Координаты из базы: {item.coordinates}</Text></View>}
                  {item.kind === 'hotel' && <Text style={styles.disclaimer}>Название, рейтинг и цена — демонстрационные данные приложения, а не подтверждённое предложение бронирования.</Text>}
                  {item.kind === 'museum' && <Text style={styles.disclaimer}>Стоимость перенесена из тестовой базы. Перед поездкой проверьте актуальные цены и расписание у музея.</Text>}
                </View>
              )}
              <TouchableOpacity style={styles.moreButton} onPress={() => setExpanded(open ? null : item.id)}>
                <Text style={styles.moreText}>{open ? 'Свернуть статью' : 'Читать подробнее'}</Text>
                <Ionicons name={open ? 'chevron-up' : 'arrow-forward-outline'} size={16} color={colors.accent} />
              </TouchableOpacity>
            </View>
          );
        })}

        {filtered.length === 0 && <Text style={styles.empty}>По вашему запросу ничего не найдено.</Text>}

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>Путешествуйте бережно</Text>
          <Text style={styles.footerText}>Уважайте местные традиции, соблюдайте правила охраняемых территорий и заранее проверяйте транспорт, погоду, режим работы музеев и условия посещения.</Text>
        </View>
        <Text style={styles.sourceNote}>
          Справочник сформирован на основе данных, включённых в текущую версию приложения. Цены, рейтинги и координаты требуют актуальной проверки перед использованием для планирования поездки.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 34 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 22 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { fontFamily: fonts.heading, fontSize: 29, color: colors.text },
  eyebrow: { color: colors.accent, fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  heading: { color: colors.text, fontFamily: fonts.heading, fontSize: 39, marginTop: 7 },
  lead: { color: colors.secondary, fontSize: 15, lineHeight: 22, marginTop: 5, marginBottom: 17 },
  summaryCard: { backgroundColor: colors.green, borderRadius: 16, padding: 15, marginBottom: 16 },
  summaryTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 12 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryNumber: { color: colors.text, fontFamily: fonts.heading, fontSize: 24 },
  summaryLabel: { color: colors.secondary, fontSize: 10, textAlign: 'center', marginTop: 2 },
  summaryDivider: { width: 1, height: 32, backgroundColor: colors.border },
  search: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingHorizontal: 13, minHeight: 48 },
  searchInput: { flex: 1, color: colors.text, fontSize: 14, paddingVertical: 10 },
  filters: { gap: 8, paddingVertical: 15 },
  filter: { backgroundColor: colors.chip, borderRadius: 30, paddingHorizontal: 14, paddingVertical: 9 },
  filterActive: { backgroundColor: colors.active },
  filterText: { color: colors.text, fontSize: 12, fontWeight: '600' },
  filterTextActive: { color: colors.text },
  sectionTitle: { color: colors.text, fontFamily: fonts.heading, fontSize: 26, marginTop: 4 },
  result: { color: colors.secondary, fontSize: 12, marginTop: 4, marginBottom: 11 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 18, overflow: 'hidden', marginBottom: 13 },
  cardImage: { width: '100%', height: 165, backgroundColor: colors.placeholder },
  cardBody: { paddingHorizontal: 15, paddingTop: 13, paddingBottom: 11 },
  cardTopline: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  iconBox: { width: 30, height: 30, borderRadius: 9, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  category: { color: colors.accent, fontSize: 11, fontWeight: '700' },
  location: { color: colors.secondary, fontSize: 11 },
  flex: { flex: 1 },
  cardTitle: { color: colors.text, fontFamily: fonts.heading, fontSize: 23, marginTop: 8 },
  cardDescription: { color: colors.secondary, fontSize: 14, lineHeight: 21, marginTop: 6 },
  price: { color: colors.text, fontSize: 14, fontWeight: '700', marginTop: 8 },
  smallNote: { color: colors.secondary, fontSize: 11, marginTop: 3 },
  article: { borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: 15, paddingVertical: 14, backgroundColor: colors.background },
  articleSection: { marginBottom: 14 },
  articleHeading: { color: colors.text, fontFamily: fonts.heading, fontSize: 18, marginBottom: 5 },
  articleText: { color: colors.text, fontSize: 14, lineHeight: 22 },
  coordinateBox: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.green, borderRadius: 10, padding: 10, marginTop: 2 },
  coordinateText: { color: colors.text, fontSize: 12, fontWeight: '600' },
  disclaimer: { color: colors.secondary, fontSize: 11, lineHeight: 17, marginTop: 10 },
  moreButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 13, borderTopWidth: 1, borderTopColor: colors.border },
  moreText: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  empty: { color: colors.secondary, textAlign: 'center', paddingVertical: 35, fontSize: 14 },
  footerCard: { backgroundColor: colors.green, borderRadius: 16, padding: 16, marginTop: 8 },
  footerTitle: { color: colors.text, fontFamily: fonts.heading, fontSize: 20, marginBottom: 6 },
  footerText: { color: colors.text, fontSize: 13, lineHeight: 20 },
  sourceNote: { color: colors.secondary, fontSize: 10, lineHeight: 16, marginTop: 13, paddingHorizontal: 3 }
});
