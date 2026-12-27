/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { where } from 'firebase/firestore';
import { UserProfile, SupportedLocale } from '../../../types/glorio';
import { getBiblicalTrail } from '../../../lib/globalSettings';
import { queryDocuments } from '../../../lib/repository';
import { getStoredLocale } from '../../../lib/i18n';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface BiblicalTrailScreenProps {
  user: UserProfile;
  onBack: () => void;
}

interface BiblicalEntry {
  stage?: string;
  ageRange?: string;
  keywords?: string;
  verse?: string;
  analysis?: string;
}

interface AgeRangeDef {
  index: number;
  start: number;
  end: number;
  labels: Record<SupportedLocale, string>;
  verseRef: Record<SupportedLocale, string>;
  fullVerse: Record<SupportedLocale, string>;
  needsKeywords: Record<SupportedLocale, string>;
  needsAnalysis: Record<SupportedLocale, string>;
}

const AGE_RANGES: AgeRangeDef[] = [
  {
    index: 0,
    start: 0,
    end: 3,
    labels: { 'pt-BR': '0–3 ANOS', 'en-US': '0–3 YEARS', 'es-ES': '0–3 AÑOS' },
    verseRef: { 'pt-BR': 'Salmos 23:1–4', 'en-US': 'Psalm 23:1–4', 'es-ES': 'Salmos 23:1–4' },
    fullVerse: {
      'pt-BR': 'O Senhor é o meu pastor; nada me faltará. Deitar-me faz em verdes pastos, guia-me mansamente a águas tranquilas. Refrigera a minha alma; guia-me pelas veredas da justiça, por amor do seu nome. Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque tu estás comigo; a tua vara e o teu cajado me consolam.',
      'en-US': 'The Lord is my shepherd; I shall not want. He makes me lie down in green pastures. He leads me beside still waters. He restores my soul. He leads me in paths of righteousness for his name’s sake. Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me; your rod and your staff, they comfort me.',
      'es-ES': 'Jehová es mi pastor; nada me faltará. En lugares de delicados pastos me hará descansar; junto a aguas de reposo me pastoreará. Confortará mi alma; me guiará por sendas de justicia por amor de su nombre. Aunque ande en valle de sombra de muerte, no temeré mal alguno, porque tú estarás conmigo; tu vara y tu cayado me infundirán aliento.'
    },
    needsKeywords: {
      'pt-BR': 'Segurança, Abrigo, Cuidado, Presença constante',
      'en-US': 'Safety, Shelter, Care, Constant presence',
      'es-ES': 'Seguridad, Refugio, Cuidado, Presencia constante'
    },
    needsAnalysis: {
      'pt-BR': 'Nesta primeira faixa de vida, as necessidades básicas centrais são proteção física e afetiva, previsibilidade, acolhimento ao choro, toque seguro e presença estável dos cuidadores. Quando o ambiente não supre essa base com constância, o homem tende a desenvolver um estado de alerta permanente ou dificuldade para descansar em paz. O texto de Salmos 23 apresenta o cuidado paternal contínuo: provisão garantida, descanso real, condução serena e companhia fiel mesmo na escuridão.',
      'en-US': 'In this first stage of life, the core basic needs are physical and emotional protection, predictability, calm responsiveness, safe touch, and steady presence from caregivers. When these foundations are inconsistent, a man often grows up hyper-alert and unable to rest at peace. Psalm 23 reveals continuous fatherly care: assured provision, genuine rest, gentle guidance, and faithful companionship even in the dark.',
      'es-ES': 'En esta primera etapa de la vida, las necesidades básicas centrales son protección física y afectiva, previsibilidad, acogida serena, contacto seguro y presencia estable de los cuidadores. Cuando esa base falla, el hombre suele crecer en estado de alerta constante y con dificultad para descansar en paz. El Salmo 23 muestra un cuidado paternal continuo: provisión segura, descanso real, dirección tranquila y compañía fiel aun en la oscuridad.'
    }
  },
  {
    index: 1,
    start: 4,
    end: 6,
    labels: { 'pt-BR': '4–6 ANOS', 'en-US': '4–6 YEARS', 'es-ES': '4–6 AÑOS' },
    verseRef: { 'pt-BR': 'Salmos 91:1–2', 'en-US': 'Psalm 91:1–2', 'es-ES': 'Salmos 91:1–2' },
    fullVerse: {
      'pt-BR': 'Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará. Direi do Senhor: Ele é o meu Deus, o meu refúgio, a minha fortaleza, e nele confiarei.',
      'en-US': 'He who dwells in the shelter of the Most High will abide in the shadow of the Almighty. I will say to the Lord, “My refuge and my fortress, my God, in whom I trust.”',
      'es-ES': 'El que habita al abrigo del Altísimo morará bajo la sombra del Omnipotente. Diré yo a Jehová: Esperanza mía, y castillo mío; mi Dios, en quien confiaré.'
    },
    needsKeywords: {
      'pt-BR': 'Acolhimento, Confiança, Limites claros, Afeto',
      'en-US': 'Acceptance, Trust, Clear boundaries, Affection',
      'es-ES': 'Acogida, Confianza, Límites claros, Afecto'
    },
    needsAnalysis: {
      'pt-BR': 'Entre os 4 e 6 anos, a criança necessita de pertencimento seguro, limites firmes sem humilhação, incentivo para explorar o mundo e confirmação verbal de que é amada e protegida. A ausência dessas referências gera insegurança para se posicionar ou medo excessivo de errar. Este salmo reafirma o abrigo inabalável: um refúgio onde o temor cede lugar à confiança madura e à paz de estar sob guarda firme.',
      'en-US': 'Between ages 4 and 6, a child needs secure belonging, firm boundaries without humiliation, encouragement to explore, and clear reassurance of love and protection. When lacking, hesitation and fear of making mistakes take root. This psalm anchors an unshakable shelter where fear gives way to mature trust and steady protection.',
      'es-ES': 'Entre los 4 y 6 años, el niño necesita pertenencia segura, límites firmes sin humillación, estímulo para explorar y confirmación clara de amor y protección. Si faltan estas bases, surgen inseguridad y miedo excesivo a equivocarse. Este salmo reafirma un refugio firme donde el temor cede paso a la confianza madura.'
    }
  },
  {
    index: 2,
    start: 7,
    end: 10,
    labels: { 'pt-BR': '7–10 ANOS', 'en-US': '7–10 YEARS', 'es-ES': '7–10 AÑOS' },
    verseRef: { 'pt-BR': 'Deuteronômio 6:5–7', 'en-US': 'Deuteronomy 6:5–7', 'es-ES': 'Deuteronomio 6:5–7' },
    fullVerse: {
      'pt-BR': 'Amarás, pois, o Senhor teu Deus de todo o teu coração, e de toda a tua alma, e de todas as tuas forças. E estas palavras, que hoje te ordeno, estarão no teu coração; e as ensinarás a teus filhos e delas falarás assentado em tua casa, e andando pelo caminho, e deitando-te e levantando-te.',
      'en-US': 'You shall love the Lord your God with all your heart and with all your soul and with all your might. And these words that I command you today shall be on your heart. You shall teach them diligently to your children, and shall talk of them when you sit in your house, and when you walk by the way, and when you lie down, and when you rise.',
      'es-ES': 'Y amarás a Jehová tu Dios de todo tu corazón, y de toda tu alma, y con todas tus fuerzas. Y estas palabras que yo te mando hoy, estarán sobre tu corazón; y las repetirás a tus hijos, y hablarás de ellas estando en tu casa, y andando por el camino, y al acostarte, y cuando te levantes.'
    },
    needsKeywords: {
      'pt-BR': 'Instrução, Exemplo, Valor pessoal, Pertencimento',
      'en-US': 'Guidance, Example, Self-worth, Belonging',
      'es-ES': 'Instrucción, Ejemplo, Valor personal, Pertenencia'
    },
    needsAnalysis: {
      'pt-BR': 'Nessa faixa, as necessidades essenciais envolvem referência moral coerente, acompanhamento nas tarefas, reconhecimento do esforço e senso de competência dentro da família e da escola. Sem instrução amorosa e presença no cotidiano, o menino passa a buscar aprovação a qualquer custo ou a carregar cobrança excessiva por perfeição. O trecho bíblico aponta para o ensino diário e paciente, na casa e no caminho, formando caráter sólido com segurança.',
      'en-US': 'In this phase, essential needs include consistent moral example, guidance through daily tasks, recognition of effort, and a sense of competence. Without loving daily instruction, a boy begins chasing approval or demanding perfection of himself. This passage highlights patient, everyday guidance that builds steady character with security.',
      'es-ES': 'En esta etapa, las necesidades esenciales incluyen ejemplo coherente, acompañamiento en las tareas diarias, reconocimiento del esfuerzo y sentido de capacidad. Sin guía cotidiana, el niño busca aprobación constante o se exige perfección. Este pasaje destaca la enseñanza diaria que forma carácter sólido con seguridad.'
    }
  },
  {
    index: 3,
    start: 11,
    end: 14,
    labels: { 'pt-BR': '11–14 ANOS', 'en-US': '11–14 YEARS', 'es-ES': '11–14 AÑOS' },
    verseRef: { 'pt-BR': 'Josué 1:9', 'en-US': 'Joshua 1:9', 'es-ES': 'Josué 1:9' },
    fullVerse: {
      'pt-BR': 'Não to mandei eu? Esforça-te, e tem bom ânimo; não temas, nem te espantes; porque o Senhor teu Deus é contigo, por onde quer que andares.',
      'en-US': 'Have I not commanded you? Be strong and courageous. Do not be frightened, and do not be dismayed, for the Lord your God is with you wherever you go.',
      'es-ES': 'Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas.'
    },
    needsKeywords: {
      'pt-BR': 'Coragem, Identidade, Respeito, Validação paterna',
      'en-US': 'Courage, Identity, Respect, Fatherly affirmation',
      'es-ES': 'Coraje, Identidad, Respeto, Validación paterna'
    },
    needsAnalysis: {
      'pt-BR': 'Na entrada da adolescência, o jovem precisa de afirmação da própria identidade, respeito às suas transformações, escuta sem zombaria e encorajamento diante de desafios novos. A falta desse respaldo alimenta retração, comparação constante ou reatividade defensiva. A ordem de Josué 1:9 entrega firmeza e propósito: coragem não é ausência de medo, mas a certeza de caminhar sustentado pela presença constante de Deus.',
      'en-US': 'Entering adolescence, a young man needs affirmation of his identity, respect during his changes, attentive listening without mockery, and encouragement for new challenges. Without that backing, withdrawal, comparison, or defensiveness grows. Joshua 1:9 establishes firmness and purpose: courage is walking forward backed by God’s constant presence.',
      'es-ES': 'Al entrar en la adolescencia, el joven necesita afirmación de identidad, respeto por sus cambios, escucha sin burlas y ánimo ante los nuevos desafíos. Sin ese respaldo crecen la retracción, la comparación o la reactividad. Josué 1:9 entrega firmeza y propósito: valentía sostenida por la presencia fiel de Dios.'
    }
  },
  {
    index: 4,
    start: 15,
    end: 18,
    labels: { 'pt-BR': '15–18 ANOS', 'en-US': '15–18 YEARS', 'es-ES': '15–18 AÑOS' },
    verseRef: { 'pt-BR': '1 Timóteo 4:12', 'en-US': '1 Timothy 4:12', 'es-ES': '1 Timoteo 4:12' },
    fullVerse: {
      'pt-BR': 'Ninguém despreze a tua mocidade; mas sê o exemplo dos fiéis, na palavra, no trato, no amor, no espírito, na fé, na pureza.',
      'en-US': 'Let no one despise you for your youth, but set the believers an example in speech, in conduct, in love, in faith, in purity.',
      'es-ES': 'Ninguno tenga en poco tu juventud, sino sé ejemplo de los creyentes en palabra, conducta, amor, espíritu, fe y pureza.'
    },
    needsKeywords: {
      'pt-BR': 'Autonomia guiada, Honra, Propósito, Responsabilidade',
      'en-US': 'Guided autonomy, Honor, Purpose, Responsibility',
      'es-ES': 'Autonomía guiada, Honra, Propósito, Responsabilidad'
    },
    needsAnalysis: {
      'pt-BR': 'Nessa fase de transição para a vida adulta, as necessidades básicas incluem confiança gradual nas próprias escolhas, mentoria firme, honra pela palavra dada e direção clara sobre caráter e limites. Quando isso falta, surgem impulsividade, busca por validação externa ou omissão diante da responsabilidade. A exortação a Timóteo convida à postura de exemplo consciente: firmeza na fala, coerência no agir e pureza de propósito.',
      'en-US': 'In this transition to adulthood, basic needs include graded trust in decision-making, firm mentorship, honor in one’s word, and clear direction on character. Without these, impulsivity, external approval-seeking, or avoidance of responsibility appears. The charge to Timothy calls for deliberate leadership through speech, conduct, love, faith, and purity.',
      'es-ES': 'En la transición a la vida adulta, las necesidades básicas incluyen confianza gradual en las decisiones, mentoría firme, honra de la palabra y claridad sobre el carácter. Cuando faltan, surgen impulsividad o evasión de la responsabilidad. La exhortación a Timoteo convoca a ser ejemplo en palabra, conducta, amor, fe y pureza.'
    }
  },
  {
    index: 5,
    start: 19,
    end: 25,
    labels: { 'pt-BR': '19–25 ANOS', 'en-US': '19–25 YEARS', 'es-ES': '19–25 AÑOS' },
    verseRef: { 'pt-BR': 'Provérbios 3:5–6', 'en-US': 'Proverbs 3:5–6', 'es-ES': 'Proverbios 3:5–6' },
    fullVerse: {
      'pt-BR': 'Confia no Senhor de todo o teu coração, e não te estribes no teu próprio entendimento. Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas.',
      'en-US': 'Trust in the Lord with all your heart, and do not lean on your own understanding. In all your ways acknowledge him, and he will make straight your paths.',
      'es-ES': 'Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia. Reconócelo en todos tus caminos, y él enderezará tus veredas.'
    },
    needsKeywords: {
      'pt-BR': 'Direção, Conselho sábio, Disciplina, Alinhamento',
      'en-US': 'Direction, Wise counsel, Discipline, Alignment',
      'es-ES': 'Dirección, Consejo sabio, Disciplina, Alineación'
    },
    needsAnalysis: {
      'pt-BR': 'Na construção dos primeiros alicerces adultos, são essenciais direção clara, disciplina financeira e física, amizades que edificam e sabedoria para decidir sem precipitação. A falta de referências leva ao orgulho solitário ou à paralisia diante das escolhas. Provérbios 3:5–6 estabelece o eixo de autogoverno: reconhecer limites humanos e caminhar com direção reta e fundamentada.',
      'en-US': 'While laying early adult foundations, clear direction, physical and financial discipline, constructive friendships, and wise decision-making are essential. Missing these leads to isolated pride or paralysis. Proverbs 3:5–6 sets the axis of self-government: recognizing human limits and walking straight paths.',
      'es-ES': 'Al construir los primeros cimientos adultos, son esenciales dirección clara, disciplina física y financiera, amistades constructivas y prudencia al decidir. Sin referencias surgen aislamiento o parálisis. Proverbios 3:5–6 establece el eje del autogobierno: caminar con dirección firme y fundada.'
    }
  },
  {
    index: 6,
    start: 26,
    end: 35,
    labels: { 'pt-BR': '26–35 ANOS', 'en-US': '26–35 YEARS', 'es-ES': '26–35 AÑOS' },
    verseRef: { 'pt-BR': 'Efésios 5:15–17', 'en-US': 'Ephesians 5:15–17', 'es-ES': 'Efesios 5:15–17' },
    fullVerse: {
      'pt-BR': 'Portanto, vede prudentemente como andais, não como néscios, mas como sábios, remindo o tempo, porquanto os dias são maus. Por isso não sejais insensatos, mas entendei qual seja a vontade do Senhor.',
      'en-US': 'Look carefully then how you walk, not as unwise but as wise, making the best use of the time, because the days are evil. Therefore do not be foolish, but understand what the will of the Lord is.',
      'es-ES': 'Mirad, pues, con diligencia cómo andéis, no como necios sino como sabios, aprovechando bien el tiempo, porque los días son malos. Por tanto, no seáis insensatos, sino entendidos de cuál sea la voluntad del Señor.'
    },
    needsKeywords: {
      'pt-BR': 'Prudência, Gestão do tempo, Presença no lar, Prioridades',
      'en-US': 'Prudence, Time stewardship, Home presence, Priorities',
      'es-ES': 'Prudencia, Gestión del tiempo, Presencia en el hogar, Prioridades'
    },
    needsAnalysis: {
      'pt-BR': 'Com o aumento de responsabilidades profissionais e familiares, as necessidades dessa faixa incluem ordem nas prioridades, descanso adequado, presença intencional em casa e alianças saudáveis. Sem essa estrutura, o homem esgota sua energia no urgente e negligencia o essencial. A passagem convoca ao andar prudente: administrar o tempo com sabedoria e clareza de propósito.',
      'en-US': 'With growing career and family duties, needs in this range center on clear priorities, proper rest, intentional presence at home, and healthy accountability. Without structure, urgent tasks drain what is essential. This passage calls for careful walking, wise stewardship of time, and clear purpose.',
      'es-ES': 'Con mayores responsabilidades profesionales y familiares, las necesidades incluyen orden en las prioridades, descanso adecuado, presencia intencional en casa y alianzas sanas. Sin estructura, lo urgente desplaza lo esencial. Este pasaje llama a caminar con prudencia y administrar bien el tiempo.'
    }
  },
  {
    index: 7,
    start: 36,
    end: 50,
    labels: { 'pt-BR': '36–50 ANOS', 'en-US': '36–50 YEARS', 'es-ES': '36–50 AÑOS' },
    verseRef: { 'pt-BR': 'Gálatas 6:9–10', 'en-US': 'Galatians 6:9–10', 'es-ES': 'Gálatas 6:9–10' },
    fullVerse: {
      'pt-BR': 'E não nos cansemos de fazer bem, porque a seu tempo ceifaremos, se não houvermos desfalecido. Então, enquanto temos tempo, façamos bem a todos, mas principalmente aos domésticos da fé.',
      'en-US': 'And let us not grow weary of doing good, for in due season we will reap, if we do not give up. So then, as we have opportunity, let us do good to everyone, and especially to those who are of the household of faith.',
      'es-ES': 'No nos cansemos, pues, de hacer bien; porque a su tiempo segaremos, si no desmayamos. Así que, según tengamos oportunidad, hagamos bien a todos, y mayormente a los de la familia de la fe.'
    },
    needsKeywords: {
      'pt-BR': 'Constância, Vigor físico, Legado, Cuidado da casa',
      'en-US': 'Consistency, Physical vigor, Legacy, Care for household',
      'es-ES': 'Constancia, Vigor físico, Legado, Cuidado del hogar'
    },
    needsAnalysis: {
      'pt-BR': 'Na maturidade produtiva, as necessidades envolvem constância sem cinismo, preservação da disposição física, alívio de cargas antigas e cuidado fiel com a própria família. Sem renovação de forças, o cansaço acumulado pode endurecer o coração. Gálatas 6:9–10 reafirma o valor da perseverança mansa: continuar plantando o bem com firmeza até o tempo da colheita.',
      'en-US': 'In mature productivity, needs include steady perseverance without cynicism, preserving physical vitality, releasing old burdens, and faithful care for one’s household. Without renewal, accumulated fatigue hardens the heart. Galatians 6:9–10 affirms patient persistence in doing good until harvest.',
      'es-ES': 'En la madurez productiva, las necesidades comprenden constancia sin cinismo, cuidado de la disposición física, alivio de cargas antiguas y fidelidad hacia el hogar. Sin renovación, el cansancio endurece el corazón. Gálatas 6:9–10 reafirma la perseverancia en hacer el bien hasta la cosecha.'
    }
  },
  {
    index: 8,
    start: 51,
    end: 65,
    labels: { 'pt-BR': '51–65 ANOS', 'en-US': '51–65 YEARS', 'es-ES': '51–65 AÑOS' },
    verseRef: { 'pt-BR': 'Salmos 92:12–14', 'en-US': 'Psalm 92:12–14', 'es-ES': 'Salmos 92:12–14' },
    fullVerse: {
      'pt-BR': 'O justo florescerá como a palmeira; crescerá como o cedro no Líbano. Os que estão plantados na casa do Senhor florescerão nos átrios do nosso Deus. Na velhice ainda darão frutos; serão viçosos e florescentes.',
      'en-US': 'The righteous flourish like the palm tree and grow like a cedar in Lebanon. They are planted in the house of the Lord; they flourish in the courts of our God. They still bear fruit in old age; they are ever full of sap and green.',
      'es-ES': 'El justo florecerá como la palmera; crecerá como cedro en el Líbano. Plantados en la casa de Jehová, en los atrios de nuestro Dios florecerán. Aun en la vejez fructificarán; estarán vigorosos y verdes.'
    },
    needsKeywords: {
      'pt-BR': 'Sabedoria, Transmissão de legado, Paz, Frutificação',
      'en-US': 'Wisdom, Legacy transfer, Peace, Fruitfulness',
      'es-ES': 'Sabiduría, Legado, Paz, Fructificación'
    },
    needsAnalysis: {
      'pt-BR': 'Nesta etapa de consolidação, as necessidades básicas passam por honra à história vivida, espaço para aconselhar os mais jovens, manutenção da saúde do corpo e paz com o próprio tempo. A falta desse reconhecimento gera isolamento ou sensação de perda de propósito. O salmo promete raízes profundas e frutos contínuos mesmo no avançar dos anos.',
      'en-US': 'In this stage of consolidation, needs center on honoring lived history, mentoring younger generations, maintaining bodily strength, and resting at peace with the season of life. Without it, isolation or loss of purpose can arise. The psalm promises deep roots and lasting fruitfulness.',
      'es-ES': 'En esta etapa de consolidación, las necesidades se centran en honrar la historia vivida, aconsejar a los más jóvenes, cuidar el cuerpo y vivir en paz con el tiempo presente. El salmo promete raíces firmes y frutos continuos.'
    }
  },
  {
    index: 9,
    start: 66,
    end: 120,
    labels: { 'pt-BR': '65+ ANOS', 'en-US': '65+ YEARS', 'es-ES': '65+ AÑOS' },
    verseRef: { 'pt-BR': 'Isaías 46:4', 'en-US': 'Isaiah 46:4', 'es-ES': 'Isaías 46:4' },
    fullVerse: {
      'pt-BR': 'E até à velhice eu serei o mesmo, e ainda até às cãs eu vos carregarei; eu o fiz, e eu vos levarei, e eu vos trarei, e vos livrarei.',
      'en-US': 'Even to your old age I am he, and to gray hairs I will carry you. I have made, and I will bear; I will carry and will save.',
      'es-ES': 'Y hasta la vejez yo mismo, y hasta las canas os soportaré yo; yo hice, yo llevaré, yo soportaré y guardaré.'
    },
    needsKeywords: {
      'pt-BR': 'Amparo, Dignidade, Comunhão, Descanso seguro',
      'en-US': 'Support, Dignity, Fellowship, Secure rest',
      'es-ES': 'Amparo, Dignidad, Comunión, Descanso seguro'
    },
    needsAnalysis: {
      'pt-BR': 'Na plenitude dos anos, as necessidades essenciais são amparo próximo, preservação da dignidade, escuta respeitosa, comunhão verdadeira e serenidade diante da finitude. Quando ausentes, aparecem abandono ou angústia silenciosa. Isaías 46:4 assegura fidelidade imutável: o mesmo cuidado que sustentou o começo da vida permanece firme até o fim.',
      'en-US': 'In the fullness of years, essential needs are close support, preserved dignity, respectful listening, true fellowship, and peace. Isaiah 46:4 promises unchanging faithfulness: the same care that carried the beginning of life holds firm until the end.',
      'es-ES': 'En la plenitud de los años, las necesidades esenciales son amparo cercano, dignidad, escucha respetuosa, comunión y serenidad. Isaías 46:4 asegura fidelidad constante: el mismo cuidado que sostuvo el inicio permanece firme hasta el final.'
    }
  }
];

const UI_COPY: Record<SupportedLocale, {
  title: string;
  close: string;
  currentStepBadge: string;
  verseHeading: string;
  needsHeading: string;
  keywordsLabel: string;
}> = {
  'pt-BR': {
    title: 'TRILHA BÍBLICA CONTÍNUA',
    close: 'Fechar',
    currentStepBadge: 'Passo Atual',
    verseHeading: 'Texto Bíblico Sugerido',
    needsHeading: 'Análise frente às necessidades básicas da faixa',
    keywordsLabel: 'Necessidades centrais'
  },
  'en-US': {
    title: 'CONTINUOUS BIBLICAL TRAIL',
    close: 'Close',
    currentStepBadge: 'Current Step',
    verseHeading: 'Suggested Biblical Passage',
    needsHeading: 'Analysis of the core basic needs for this stage',
    keywordsLabel: 'Core needs'
  },
  'es-ES': {
    title: 'SENDA BÍBLICA CONTINUA',
    close: 'Cerrar',
    currentStepBadge: 'Paso Actual',
    verseHeading: 'Texto Bíblico Sugerido',
    needsHeading: 'Análisis frente a las necesidades básicas de la etapa',
    keywordsLabel: 'Necesidades centrales'
  }
};

function calculateCurrentAge(birthDate?: string): number {
  if (!birthDate) return 35;
  try {
    let year: number | null = null;
    if (birthDate.includes('/')) {
      const parts = birthDate.split('/');
      if (parts.length === 3) year = Number(parts[2]);
    } else if (birthDate.includes('-')) {
      const parts = birthDate.split('-');
      if (parts.length === 3) year = Number(parts[0]);
    }
    if (!year || isNaN(year)) {
      const d = new Date(birthDate);
      if (!isNaN(d.getFullYear())) year = d.getFullYear();
    }
    if (year && year > 1900 && year <= new Date().getFullYear()) {
      return Math.max(1, new Date().getFullYear() - year);
    }
  } catch {
    // Fallback below
  }
  return 35;
}

function normalizeText(value?: string): string {
  return (value || '')
    .toLowerCase()
    .replace(/[–—−]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function isTruncatedVerse(text?: string): boolean {
  if (!text) return true;
  const trimmed = text.trim();
  return trimmed.length === 0 || trimmed.endsWith('...') || trimmed.endsWith('…');
}

export const BiblicalTrailScreen: React.FC<BiblicalTrailScreenProps> = ({ user, onBack }) => {
  const locale: SupportedLocale = user.preferred_locale || getStoredLocale() || 'pt-BR';
  const copy = UI_COPY[locale] || UI_COPY['pt-BR'];

  const [loading, setLoading] = useState(true);
  const [activeRange, setActiveRange] = useState<AgeRangeDef>(AGE_RANGES[0]);
  const [matchedEntry, setMatchedEntry] = useState<BiblicalEntry | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCurrentRangeData() {
      setLoading(true);
      try {
        const [trailEntries, blocksRes] = await Promise.all([
          getBiblicalTrail(locale),
          queryDocuments<{ range_index: number; status: string; user_id: string }>(
            'timeline_blocks',
            [where('user_id', '==', user.id)]
          )
        ]);

        const currentAge = calculateCurrentAge(user.birth_date);
        const eligibleRanges = AGE_RANGES.filter(r => r.start < currentAge);
        const completedIndices = (blocksRes.data || [])
          .filter(doc => doc.status === 'completed' && typeof doc.range_index === 'number')
          .map(doc => doc.range_index);

        const nextPending = eligibleRanges.find(r => !completedIndices.includes(r.index));
        const selectedRange =
          nextPending ||
          eligibleRanges[eligibleRanges.length - 1] ||
          AGE_RANGES[0];

        const rangePrefix = `${selectedRange.start}-${selectedRange.end === 120 ? '' : selectedRange.end}`.replace(/-$/, '');
        const entryList: BiblicalEntry[] = Array.isArray(trailEntries) ? trailEntries : [];
        const found =
          entryList.find(item => {
            const norm = normalizeText(item.ageRange);
            if (!norm) return false;
            if (selectedRange.index === 9) {
              return norm.includes('65+') || norm.includes('66');
            }
            return norm.includes(rangePrefix);
          }) || null;

        if (!cancelled) {
          setActiveRange(selectedRange);
          setMatchedEntry(found);
        }
      } catch {
        if (!cancelled) {
          setActiveRange(AGE_RANGES[0]);
          setMatchedEntry(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCurrentRangeData();
    return () => {
      cancelled = true;
    };
  }, [user.id, user.birth_date, locale]);

  const displayAgeRange = activeRange.labels[locale] || activeRange.labels['pt-BR'];
  const fullVerse = !isTruncatedVerse(matchedEntry?.verse)
    ? matchedEntry!.verse!.trim()
    : activeRange.fullVerse[locale] || activeRange.fullVerse['pt-BR'];
  const verseReference = activeRange.verseRef[locale] || activeRange.verseRef['pt-BR'];
  const needsKeywords = matchedEntry?.keywords?.trim()
    ? matchedEntry.keywords.trim()
    : activeRange.needsKeywords[locale] || activeRange.needsKeywords['pt-BR'];
  const needsAnalysis = matchedEntry?.analysis?.trim()
    ? matchedEntry.analysis.trim()
    : activeRange.needsAnalysis[locale] || activeRange.needsAnalysis['pt-BR'];

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-28">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] light:bg-[#F8F9FA] border-b border-[#2A2E39] light:border-slate-300 px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          {copy.title}
        </span>
        <button
          type="button"
          onClick={() => {
            stopNarration();
            screenReaderTts.stopScreenReader();
            onBack();
          }}
          className="p-2 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-[#F8FAFC] light:text-[#0B132B] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
        >
          <span>{copy.close}</span>
          <span className="text-[#CDAE83] font-bold text-sm">×</span>
        </button>
      </div>

      <div className="max-w-xl mx-auto px-4 py-6">
        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="w-8 h-8 border-3 border-[#CDAE83] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="bg-[#14161C] light:bg-white border border-[#CDAE83]/40 light:border-[#CDAE83]/50 rounded-3xl p-6 space-y-6 shadow-xl">
            {/* Faixa Etária Atual */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-2xl bg-[#1C1F26] light:bg-[#FAF9F6] border border-[#232731] light:border-slate-200 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4 text-[#CDAE83]" />
                </div>
                <h2 className="text-sm font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
                  {displayAgeRange}
                </h2>
              </div>
              <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#CDAE83] bg-[#CDAE83]/15 px-2.5 py-1 rounded-lg border border-[#CDAE83]/30">
                {copy.currentStepBadge}
              </span>
            </div>

            {/* Texto Bíblico Completo Sugerido */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#94A3B8] light:text-slate-500">
                  {copy.verseHeading}
                </span>
                <span className="text-[11px] font-semibold text-[#CDAE83]">
                  {verseReference}
                </span>
              </div>
              <blockquote className="bg-[#1C1F26] light:bg-[#FAF9F6] border-l-4 border-[#CDAE83] rounded-r-2xl p-5 italic text-sm text-[#F8FAFC] light:text-[#0B132B] leading-relaxed">
                &ldquo;{fullVerse}&rdquo;
              </blockquote>
            </div>

            {/* Análise frente às necessidades básicas da faixa */}
            <div className="bg-[#1C1F26] light:bg-[#FAF9F6] border border-[#232731] light:border-slate-200 rounded-2xl p-5 space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83] block">
                {copy.needsHeading}
              </span>
              <p className="text-xs font-semibold text-[#F8FAFC] light:text-[#0B132B]">
                <span className="text-[#94A3B8] light:text-slate-500 font-normal">{copy.keywordsLabel}: </span>
                {needsKeywords}
              </p>
              <p className="text-xs text-[#94A3B8] light:text-slate-700 leading-relaxed">
                {needsAnalysis}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
