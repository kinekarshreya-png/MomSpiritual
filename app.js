/* =======================================================================
   भक्तीसाथी — app.js
   सर्व डेटा येथे वेगळा ठेवला आहे जेणेकरून पुढे कधीही खऱ्या API / Firebase
   सोबत जोडणी करणे सोपे जाईल. सध्या सर्व डेटा स्थानिक (local) आहे.
   ======================================================================= */

/* ---------- देवनागरी अंक ---------- */
const DEV_DIGITS = ['०','१','२','३','४','५','६','७','८','९'];
function toDevDigits(n){
  return String(n).replace(/[0-9]/g, d => DEV_DIGITS[d]);
}
const MONTHS_MR = ['जानेवारी','फेब्रुवारी','मार्च','एप्रिल','मे','जून','जुलै','ऑगस्ट','सप्टेंबर','ऑक्टोबर','नोव्हेंबर','डिसेंबर'];
const WEEKDAYS_MR = ['रविवार','सोमवार','मंगळवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'];

function formatDateMr(dateObj){
  return `${toDevDigits(dateObj.getDate())} ${MONTHS_MR[dateObj.getMonth()]} ${toDevDigits(dateObj.getFullYear())}`;
}
function formatDateShortMr(dateStr){
  const d = new Date(dateStr+'T00:00:00');
  return `${toDevDigits(d.getDate())} ${MONTHS_MR[d.getMonth()]}`;
}
function daysUntil(dateStr){
  const today = new Date(); today.setHours(0,0,0,0);
  const target = new Date(dateStr+'T00:00:00');
  return Math.round((target - today) / (1000*60*60*24));
}
function dayOfYear(){
  const now = new Date();
  const start = new Date(now.getFullYear(),0,0);
  return Math.floor((now - start) / (1000*60*60*24));
}

/* ===================== डेटा: सण-उत्सव (२०२६ पंचांगानुसार) ===================== */
const FESTIVALS = [
  {id:'f1', name:'आषाढी एकादशी', date:'2026-07-25', emoji:'🚩',
    importance:'देवशयनी एकादशी म्हणूनही ओळखली जाणारी ही तिथी अत्यंत पवित्र मानली जाते. या दिवसापासून चातुर्मासाला प्रारंभ होतो.',
    tradition:'लाखो वारकरी पायी वारी करत पंढरपुरात विठ्ठलाच्या दर्शनासाठी दाखल होतात.'},
  {id:'f2', name:'गुरुपौर्णिमा (व्यास पौर्णिमा)', date:'2026-07-29', emoji:'📿',
    importance:'गुरूंप्रती कृतज्ञता व्यक्त करण्याचा पवित्र दिवस. महर्षी वेदव्यास यांच्या स्मरणार्थ साजरी होते.',
    tradition:'शिष्य आपल्या गुरूंचे पूजन करून आशीर्वाद घेतात.'},
  {id:'f3', name:'रक्षाबंधन (श्रावणी पौर्णिमा)', date:'2026-08-28', emoji:'🎗️',
    importance:'भाऊ-बहिणीच्या प्रेमळ नात्याचा सण. रक्षणाचे वचन दिले जाते.',
    tradition:'बहीण भावाला राखी बांधते, भाऊ रक्षणाचे वचन देतो.'},
  {id:'f4', name:'श्रीकृष्ण जन्माष्टमी', date:'2026-09-04', emoji:'🦚',
    importance:'भगवान श्रीकृष्णाच्या जन्माचा उत्सव. मध्यरात्री जन्मोत्सव साजरा केला जातो.',
    tradition:'दहीहंडी, रासलीला व भजन-कीर्तनाने वातावरण भक्तिमय होते.'},
  {id:'f5', name:'गणेश चतुर्थी', date:'2026-09-14', emoji:'🐘',
    importance:'बुद्धीची देवता गणपती बाप्पांच्या आगमनाचा उत्सव. महाराष्ट्रातील सर्वात मोठा सण.',
    tradition:'घरोघरी व सार्वजनिक मंडळांत गणेशमूर्तीची प्रतिष्ठापना केली जाते.'},
  {id:'f6', name:'अनंत चतुर्दशी (गणेश विसर्जन)', date:'2026-09-25', emoji:'🌊',
    importance:'गणेशोत्सवाची सांगता. "गणपती बाप्पा मोरया, पुढच्या वर्षी लवकर या" म्हणत मूर्तीचे विसर्जन होते.',
    tradition:'गावोगावी मोठ्या मिरवणुका काढल्या जातात.'},
  {id:'f7', name:'घटस्थापना (नवरात्रारंभ)', date:'2026-10-11', emoji:'🌺',
    importance:'देवी दुर्गेच्या नऊ रूपांची नऊ दिवस आराधना केली जाते.',
    tradition:'घटस्थापना करून अखंड नंदादीप तेवत ठेवला जातो, गरबा-दांडिया खेळला जातो.'},
  {id:'f8', name:'दसरा (विजयादशमी)', date:'2026-10-20', emoji:'🏹',
    importance:'असत्यावर सत्याच्या विजयाचे प्रतीक. सीमोल्लंघन व शस्त्रपूजनाचा दिवस.',
    tradition:'आपट्याची पाने सोने म्हणून वाटली जातात, नवीन कामाचा शुभारंभ केला जातो.'},
  {id:'f9', name:'कोजागिरी पौर्णिमा', date:'2026-10-25', emoji:'🌕',
    importance:'शरद ऋतूतील पौर्णिमा, चंद्राच्या प्रकाशाचे विशेष महत्त्व असलेली रात्र.',
    tradition:'रात्री जागरण करून आटीव दूध प्राशन केले जाते.'},
  {id:'f10', name:'दिवाळी (लक्ष्मीपूजन)', date:'2026-11-08', emoji:'🪔',
    importance:'दीपोत्सव — अंधारावर प्रकाशाच्या विजयाचा सण. लक्ष्मीदेवीची पूजा केली जाते.',
    tradition:'घराघरात दिवे लावले जातात, फराळ व फटाक्यांची रोषणाई होते.'},
  {id:'f11', name:'भाऊबीज', date:'2026-11-11', emoji:'👫',
    importance:'दिवाळीतील भाऊ-बहिणीच्या स्नेहाचा दिवस.',
    tradition:'बहीण भावाला ओवाळते, भाऊ बहिणीला भेटवस्तू देतो.'},
  {id:'f12', name:'कार्तिकी पौर्णिमा (त्रिपुरारी पौर्णिमा)', date:'2026-11-24', emoji:'🕯️',
    importance:'कार्तिकी एकादशीनंतर येणारी पौर्णिमा, पंढरपुरात मोठी यात्रा भरते.',
    tradition:'तुळशी विवाह व दीपदानाला विशेष महत्त्व आहे.'},
];

/* ===================== डेटा: मंदिरे ===================== */
const TEMPLES = [
  {id:'t1', name:'श्री विठ्ठल-रुक्मिणी मंदिर, पंढरपूर', short:'पंढरपूर', deity:'श्री विठ्ठल व रुक्मिणी', emoji:'🚩',
    lat:17.6792, lng:75.3298,
    history:'भीमा (चंद्रभागा) नदीच्या काठी वसलेले हे मंदिर वारकरी संप्रदायाचे मुख्य श्रद्धास्थान आहे. भक्त पुंडलिकाच्या भक्तीमुळे प्रसन्न होऊन विठ्ठल येथे विटेवर उभे राहिले, अशी कथा आहे.',
    timings:'पहाटे ३:०० वाजता काकड आरतीपासून दर्शन सुरू होते, रात्री शेजारतीपर्यंत (वेळा सणानुसार बदलू शकतात).',
    location:'पंढरपूर, जिल्हा सोलापूर, महाराष्ट्र',
    festivals:['आषाढी एकादशी','कार्तिकी एकादशी','चैत्री एकादशी','माघी एकादशी']},
  {id:'t2', name:'श्री तुळजाभवानी मंदिर, तुळजापूर', short:'तुळजापूर', deity:'श्री तुळजाभवानी देवी', emoji:'⚔️',
    lat:18.0086, lng:76.0839,
    history:'महाराष्ट्राची कुलस्वामिनी मानली जाणारी तुळजाभवानी छत्रपती शिवाजी महाराजांची आराध्यदेवता होती. साडेतीन शक्तिपीठांपैकी एक पूर्ण पीठ येथे आहे.',
    timings:'पहाटे ५:०० वाजता चरणतीर्थ व काकड आरतीपासून दर्शन सुरू होते.',
    location:'तुळजापूर, जिल्हा धाराशिव (उस्मानाबाद), महाराष्ट्र',
    festivals:['शारदीय नवरात्रोत्सव','होळी','चैत्र पौर्णिमा']},
  {id:'t3', name:'श्री साईबाबा मंदिर, शिर्डी', short:'शिर्डी', deity:'श्री साईबाबा', emoji:'🕯️',
    lat:19.7645, lng:74.4769,
    history:'"सबका मालिक एक" हा संदेश देणाऱ्या साईबाबांची समाधी येथे आहे. जाती-धर्माच्या पलीकडे जाऊन लाखो भाविक येथे श्रद्धेने येतात.',
    timings:'पहाटे ४:३० काकड आरतीपासून रात्री उशिरा शेजारतीपर्यंत दर्शन सुरू असते.',
    location:'शिर्डी, जिल्हा अहिल्यानगर, महाराष्ट्र',
    festivals:['रामनवमी','गुरुपौर्णिमा','विजयादशमी (पुण्यतिथी)']},
  {id:'t4', name:'श्री सिद्धिविनायक मंदिर, मुंबई', short:'सिद्धिविनायक', deity:'श्री सिद्धिविनायक गणपती', emoji:'🐘',
    lat:19.0170, lng:72.8302,
    history:'प्रभादेवी येथील हे मंदिर मुंबईतील सर्वात प्रसिद्ध गणपती मंदिरांपैकी एक आहे. मंगळवारी येथे भाविकांची विशेष गर्दी असते.',
    timings:'पहाटे ५:३० पासून रात्री उशिरापर्यंत दर्शन सुरू असते (मंगळवारी वेळेत बदल होऊ शकतो).',
    location:'प्रभादेवी, मुंबई, महाराष्ट्र',
    festivals:['गणेश चतुर्थी','अंगारकी चतुर्थी','माघी गणेश जयंती']},
  {id:'t5', name:'श्री महालक्ष्मी मंदिर, कोल्हापूर', short:'महालक्ष्मी', deity:'श्री अंबाबाई (महालक्ष्मी)', emoji:'🌸',
    lat:16.7050, lng:74.2433,
    history:'साडेतीन शक्तिपीठांपैकी एक असलेले हे मंदिर करवीरनिवासिनी अंबाबाईचे स्थान आहे. वर्षातून दोनदा किरणोत्सव सोहळा होतो, जेव्हा सूर्यकिरण थेट देवीच्या मूर्तीवर पडतात.',
    timings:'पहाटे ४:०० वाजता काकड आरतीपासून रात्री शेजारतीपर्यंत दर्शन सुरू असते.',
    location:'कोल्हापूर, महाराष्ट्र',
    festivals:['शारदीय नवरात्रोत्सव','किरणोत्सव','ललिता पंचमी']},
  {id:'t6', name:'श्री त्र्यंबकेश्वर ज्योतिर्लिंग, नाशिक', short:'त्र्यंबकेश्वर', deity:'श्री त्र्यंबकेश्वर महादेव', emoji:'🔱',
    lat:19.9330, lng:73.5300,
    history:'बारा ज्योतिर्लिंगांपैकी एक असलेले हे मंदिर गोदावरी नदीच्या उगमस्थानाजवळ, ब्रह्मगिरी पर्वताच्या पायथ्याशी वसलेले आहे. येथे त्रिमूर्ती (ब्रह्मा-विष्णू-महेश) रूपातील शिवलिंग आहे.',
    timings:'पहाटे ५:३० पासून दुपारी व सायंकाळी ठराविक वेळेत दर्शन सुरू असते.',
    location:'त्र्यंबकेश्वर, जिल्हा नाशिक, महाराष्ट्र',
    festivals:['महाशिवरात्री','श्रावणी सोमवार','सिंहस्थ कुंभमेळा']},
  {id:'t7', name:'अष्टविनायक', short:'अष्टविनायक', deity:'श्री गणपती (आठ रूपे)', emoji:'🛕',
    lat:18.5, lng:74.2,
    history:'पुणे-अहिल्यानगर परिसरातील मोरगाव, सिद्धटेक, पाली, महड, थेऊर, लेण्याद्री, ओझर व रांजणगाव या आठ प्राचीन गणपती मंदिरांची ही यात्रा आहे. प्रत्येक मंदिराची स्वतःची पौराणिक कथा आहे.',
    timings:'प्रत्येक मंदिराच्या दर्शन वेळा वेगळ्या असतात, साधारण पहाटेपासून रात्रीपर्यंत दर्शन उपलब्ध.',
    location:'पुणे व अहिल्यानगर जिल्हा परिसर, महाराष्ट्र',
    festivals:['गणेश चतुर्थी','अंगारकी चतुर्थी','माघी गणेश जयंती']},
];

/* ===================== डेटा: बातम्या ===================== */
const NEWS = [
  {id:'n1', date:'2026-07-11', tag:'वारी', emoji:'🚩',
    title:'आषाढी एकादशीसाठी पंढरपुरात भाविकांची लगबग सुरू',
    summary:'आषाढी एकादशी जवळ आल्याने पंढरपुरात मंदिर परिसरात स्वच्छता व सजावटीची कामे वेगाने सुरू आहेत.',
    full:'आषाढी एकादशीचा मुख्य सोहळा जवळ येत असताना पंढरपूर नगरीत भक्तिमय वातावरण निर्माण झाले आहे. मंदिर परिसरात रांगेची व्यवस्था, स्वच्छता आणि सुरक्षा व्यवस्थेची तयारी प्रशासनाकडून केली जात आहे. वारकरी संप्रदायाचे हजारो भाविक चंद्रभागा नदीत स्नान करून विठ्ठलाच्या दर्शनासाठी रांगेत उभे राहतात.'},
  {id:'n2', date:'2026-07-08', tag:'पालखी सोहळा', emoji:'🚶‍♂️',
    title:'संत ज्ञानेश्वर माऊलींची पालखी आळंदीहून पंढरपूरकडे प्रस्थान',
    summary:'परंपरेप्रमाणे माऊलींची पालखी आळंदीहून पंढरपूरच्या दिशेने भक्तिभावाने मार्गस्थ झाली.',
    full:'दरवर्षीच्या परंपरेनुसार संत ज्ञानेश्वर माऊलींची पालखी आळंदीहून पंढरपूरकडे प्रस्थान करते. हजारो वारकरी अभंग, टाळ-मृदंगाच्या गजरात "ज्ञानोबा माऊली तुकाराम" असा जयघोष करत पायी वारीत सहभागी होतात. वाटेत अनेक गावांमध्ये पालखीचे भावपूर्ण स्वागत केले जाते.'},
  {id:'n3', date:'2026-07-06', tag:'पालखी सोहळा', emoji:'🚶‍♀️',
    title:'जगद्गुरु तुकाराम महाराजांची पालखी देहूहून मार्गस्थ',
    summary:'देहू येथून तुकाराम महाराजांची पालखी परंपरेप्रमाणे पंढरपूरकडे रवाना झाली.',
    full:'संत तुकाराम महाराजांच्या पालखी सोहळ्यात दरवर्षी लाखो वारकरी सहभागी होतात. देहूहून निघालेली ही पालखी अनेक गावांतून मार्गक्रमण करत आषाढी एकादशीपूर्वी पंढरपुरात दाखल होते. अभंगवाणी आणि भक्तिरसाने संपूर्ण मार्ग दुमदुमून जातो.'},
  {id:'n4', date:'2026-07-04', tag:'सण-उत्सव', emoji:'🌧️',
    title:'चातुर्मासाचे महत्त्व — आषाढी एकादशीपासून प्रारंभ',
    summary:'आषाढी एकादशीपासून सुरू होणाऱ्या चातुर्मासात व्रत-वैकल्यांना विशेष महत्त्व असते.',
    full:'देवशयनी एकादशीपासून पुढील चार महिने चातुर्मास पाळला जातो. या काळात अनेक भाविक उपवास, जप-तप आणि सात्त्विक आचरण ठेवतात. धार्मिक ग्रंथांनुसार या काळात भगवान विष्णू क्षीरसागरात योगनिद्रा घेतात, अशी श्रद्धा आहे.'},
  {id:'n5', date:'2026-07-02', tag:'मंदिर दर्शन', emoji:'🕯️',
    title:'शिर्डी साईबाबा मंदिरात दर्शन रांगेचे सुनियोजन',
    summary:'शिर्डी संस्थानाकडून भाविकांसाठी सुलभ दर्शन व्यवस्थेवर भर दिला जात आहे.',
    full:'शिर्डी येथे दररोज हजारो भाविक साईबाबांच्या दर्शनासाठी येतात. संस्थानाकडून रांगेचे योग्य नियोजन, पिण्याच्या पाण्याची व्यवस्था आणि ज्येष्ठ नागरिकांसाठी स्वतंत्र सुविधा उपलब्ध करून दिल्या जातात.'},
  {id:'n6', date:'2026-06-29', tag:'मंदिर बातमी', emoji:'🐘',
    title:'सिद्धिविनायक मंदिरात मंगळवारी भाविकांची विशेष गर्दी',
    summary:'दर मंगळवारी सिद्धिविनायक मंदिरात दर्शनासाठी मोठ्या रांगा लागतात.',
    full:'मुंबईतील प्रभादेवी येथील सिद्धिविनायक मंदिर हे मंगळवारच्या विशेष महत्त्वामुळे ओळखले जाते. या दिवशी राज्यभरातून तसेच परराज्यांतूनही भाविक दर्शनासाठी येतात. मंदिर व्यवस्थापनाकडून गर्दीचे सुनियोजित व्यवस्थापन केले जाते.'},
  {id:'n7', date:'2026-06-25', tag:'मंदिर बातमी', emoji:'🌺',
    title:'तुळजाभवानी मंदिरात नवरात्रोत्सवाच्या तयारीचे नियोजन सुरू',
    summary:'आगामी शारदीय नवरात्रोत्सवासाठी तुळजापूर मंदिर प्रशासनाने नियोजनास सुरुवात केली आहे.',
    full:'महाराष्ट्राची कुलस्वामिनी तुळजाभवानी देवीच्या नवरात्रोत्सवासाठी दरवर्षी लाखो भाविक तुळजापूरला भेट देतात. मंदिर प्रशासनाकडून सजावट, सुरक्षा आणि निवास व्यवस्थेचे नियोजन आतापासूनच सुरू केले जाते.'},
  {id:'n8', date:'2026-06-21', tag:'मंदिर बातमी', emoji:'🔱',
    title:'त्र्यंबकेश्वर येथे श्रावण महिन्याच्या तयारीला वेग',
    summary:'श्रावण सोमवारच्या पार्श्वभूमीवर त्र्यंबकेश्वर मंदिर परिसरात विशेष तयारी सुरू आहे.',
    full:'बारा ज्योतिर्लिंगांपैकी एक असलेल्या त्र्यंबकेश्वर मंदिरात श्रावण महिन्यात भाविकांची मोठी गर्दी असते. श्रावणी सोमवारी विशेष अभिषेक व रुद्राभिषेक पूजांचे आयोजन केले जाते.'},
  {id:'n9', date:'2026-06-18', tag:'आध्यात्मिक', emoji:'📿',
    title:'वारकरी संप्रदायाच्या अभंगवाणीचा गजर गावोगावी',
    summary:'वारीच्या निमित्ताने गावोगावी भजन-कीर्तन व अभंगवाणीचे कार्यक्रम रंगत आहेत.',
    full:'आषाढी वारीच्या पार्श्वभूमीवर महाराष्ट्रातील अनेक गावांमध्ये भजनी मंडळांकडून अभंगवाणीचे कार्यक्रम आयोजित केले जात आहेत. संत ज्ञानेश्वर, तुकाराम, नामदेव, एकनाथ यांच्या अभंगांनी वातावरण भक्तिमय होत आहे.'},
  {id:'n10', date:'2026-06-14', tag:'सण-उत्सव', emoji:'🌾',
    title:'आषाढ महिन्याचे धार्मिक महत्त्व',
    summary:'आषाढ महिन्यात अनेक व्रत-वैकल्ये व सण साजरे केले जातात.',
    full:'आषाढ महिना हा वारकरी संप्रदायासाठी अत्यंत पवित्र मानला जातो. या महिन्यात देवशयनी एकादशी, गुरुपौर्णिमा यांसारखे महत्त्वाचे सण येतात. शेतकरी वर्गासाठीही हा महिना पेरणीच्या दृष्टीने महत्त्वाचा असतो.'},
  {id:'n11', date:'2026-06-10', tag:'मंदिर दर्शन', emoji:'🌸',
    title:'महालक्ष्मी मंदिर कोल्हापूर येथे दैनंदिन पूजा विधी',
    summary:'करवीरनिवासिनी अंबाबाईच्या मंदिरात दररोज पाच वेळा आरती केली जाते.',
    full:'कोल्हापूरच्या महालक्ष्मी मंदिरात काकड आरतीपासून शेजारतीपर्यंत दिवसभरात पाच वेळा आरती होते. वर्षातून दोनदा होणारा किरणोत्सव सोहळा पाहण्यासाठी हजारो भाविक विशेष गर्दी करतात.'},
  {id:'n12', date:'2026-06-05', tag:'आध्यात्मिक', emoji:'🪔',
    title:'ग्रामीण भागात सत्यनारायण पूजांचे आयोजन वाढले',
    summary:'अनेक कुटुंबांमध्ये सत्यनारायणाच्या पूजेचे आयोजन श्रद्धेने केले जात आहे.',
    full:'महाराष्ट्रातील अनेक गावांमध्ये सध्या सत्यनारायणाच्या पूजांचे आयोजन मोठ्या श्रद्धेने केले जात आहे. कुटुंबातील सदस्य एकत्र येऊन पूजा, कथा श्रवण आणि प्रसाद वाटपाचा कार्यक्रम करतात.'},
  {id:'n13', date:'2026-05-30', tag:'मंदिर बातमी', emoji:'🛕',
    title:'अष्टविनायक यात्रा मार्गावर भाविकांसाठी सुविधा वाढवल्या',
    summary:'अष्टविनायक यात्रा करणाऱ्या भाविकांसाठी मार्गावर विश्रांतीगृह व स्वच्छतागृहांची व्यवस्था.',
    full:'पुणे व अहिल्यानगर परिसरातील आठही गणपती मंदिरांना भेट देणाऱ्या भाविकांची संख्या दिवसेंदिवस वाढत आहे. स्थानिक प्रशासनाकडून यात्रा मार्गावर मूलभूत सुविधा पुरवण्यावर भर दिला जात आहे.'},
  {id:'n14', date:'2026-05-24', tag:'सण-उत्सव', emoji:'🌙',
    title:'वटपौर्णिमेनिमित्त सुवासिनींची वडाच्या झाडाला फेरी',
    summary:'पतीच्या दीर्घायुष्यासाठी सुवासिनींनी वडाच्या झाडाची पूजा केली.',
    full:'ज्येष्ठ पौर्णिमेला साजरा होणारा वटपौर्णिमेचा सण महाराष्ट्रात मोठ्या श्रद्धेने साजरा केला जातो. सावित्री-सत्यवानाच्या कथेचे स्मरण करत सुवासिनी वडाच्या झाडाला फेऱ्या मारून पूजा करतात.'},
  {id:'n15', date:'2026-05-18', tag:'आध्यात्मिक', emoji:'📖',
    title:'ज्ञानेश्वरी पारायण सोहळ्यांना गावोगावी सुरुवात',
    summary:'अनेक भजनी मंडळांनी ज्ञानेश्वरी पारायणाचे आयोजन केले आहे.',
    full:'संत ज्ञानेश्वर महाराजांनी लिहिलेल्या ज्ञानेश्वरी ग्रंथाचे पारायण सोहळे राज्यभरात मोठ्या श्रद्धेने आयोजित केले जात आहेत. भाविक सामूहिकरीत्या ग्रंथाचे वाचन व श्रवण करतात.'},
  {id:'n16', date:'2026-05-10', tag:'मंदिर दर्शन', emoji:'⛰️',
    title:'त्र्यंबकेश्वर — ब्रह्मगिरी पर्वत प्रदक्षिणेला भाविकांची पसंती',
    summary:'ब्रह्मगिरी पर्वताला फेरी मारणाऱ्या भाविकांची संख्या वाढते आहे.',
    full:'गोदावरी नदीचे उगमस्थान असलेल्या ब्रह्मगिरी पर्वताला प्रदक्षिणा घालणे अत्यंत पुण्यकारक मानले जाते. अनेक भाविक पायी चालत ही प्रदक्षिणा पूर्ण करतात.'},
  {id:'n17', date:'2026-05-02', tag:'सण-उत्सव', emoji:'🌼',
    title:'अक्षय्य तृतीयेनिमित्त दानधर्माला महत्त्व',
    summary:'अक्षय्य तृतीयेला सोने खरेदी व दानधर्माला विशेष महत्त्व दिले जाते.',
    full:'साडेतीन मुहूर्तांपैकी एक असलेल्या अक्षय्य तृतीयेला केलेले पुण्यकर्म अक्षय (न संपणारे) राहते अशी श्रद्धा आहे. या दिवशी अनेक ठिकाणी अन्नदान व वस्त्रदानाचे कार्यक्रम होतात.'},
  {id:'n18', date:'2026-04-20', tag:'सण-उत्सव', emoji:'🚩',
    title:'हनुमान जयंतीनिमित्त मारुती मंदिरांत विशेष पूजा',
    summary:'राज्यभरातील मारुती मंदिरांत हनुमान जयंती भक्तिभावाने साजरी झाली.',
    full:'हनुमान जयंतीनिमित्त महाराष्ट्रातील मारुती मंदिरांमध्ये पहाटेपासून विशेष पूजा-अर्चा व कीर्तनाचे आयोजन करण्यात आले. भाविकांनी मोठ्या संख्येने दर्शनासाठी गर्दी केली.'},
];

/* ===================== डेटा: आजचे दर्शन (आठवड्याच्या दिवसानुसार) ===================== */
const DARSHAN_DEITIES = [
  {name:'श्री विठ्ठल', temple:'पंढरपूर', emoji:'🚩',
    info:'भक्त पुंडलिकासाठी विटेवर उभे राहिलेले विठुराया करुणेचा सागर आहेत. त्यांचे दर्शन मनाला शांती देते.'},
  {name:'श्री गणपती बाप्पा', temple:'सिद्धिविनायक, मुंबई', emoji:'🐘',
    info:'विघ्नहर्ता गणपती बुद्धी व समृद्धीची देवता आहे. कोणत्याही शुभ कार्याची सुरुवात त्यांच्या स्मरणाने होते.'},
  {name:'श्री महादेव', temple:'त्र्यंबकेश्वर', emoji:'🔱',
    info:'त्रिमूर्ती स्वरूपातील महादेव शांती व संहाराचे प्रतीक आहेत. त्यांचे स्मरण मनातील विकार दूर करते.'},
  {name:'श्री अंबाबाई (महालक्ष्मी)', temple:'कोल्हापूर', emoji:'🌸',
    info:'करवीरनिवासिनी अंबाबाई ही शक्तीची देवता आहे. तिचे दर्शन भक्तांना धैर्य व आशीर्वाद देते.'},
  {name:'श्री हनुमान', temple:'राज्यभरातील मारुती मंदिरे', emoji:'💪',
    info:'बलाची व भक्तीची देवता हनुमान संकटकाळी भक्तांचे रक्षण करतात. त्यांचे स्मरण निर्भयता देते.'},
  {name:'श्री कृष्ण', temple:'पंढरपूर व राज्यभर', emoji:'🦚',
    info:'योगेश्वर श्रीकृष्ण भक्तिमार्गाचे मार्गदर्शक आहेत. त्यांची बासरी मनाला आनंद व शांती देते.'},
  {name:'श्री दत्तगुरु', temple:'औदुंबर व राज्यभर', emoji:'🙏',
    info:'त्रिगुणात्मक दत्तगुरु ब्रह्मा-विष्णू-महेश यांचे एकत्रित रूप आहेत. "अवधूत चिंतन श्री गुरुदेव दत्त" हा जयघोष भक्तांना बळ देतो.'},
];

/* ===================== डेटा: सुविचार ===================== */
const QUOTES = [
  {text:'जे का रंजले गांजले, त्यासी म्हणे जो आपुले, तोचि साधु ओळखावा, देव तेथेचि जाणावा.', author:'संत तुकाराम महाराज'},
  {text:'जेथे जातो तेथे तू माझा सांगाती, चालविशी हाती धरोनिया.', author:'संत ज्ञानेश्वर माऊली'},
  {text:'मन करा रे प्रसन्न, सर्व सिद्धीचे कारण.', author:'संत तुकाराम महाराज'},
  {text:'दया, क्षमा, शांती, तेथे देवाची वसती.', author:'संत तुकाराम महाराज'},
  {text:'बोले तैसा चाले, त्याची वंदावी पाऊले.', author:'संत तुकाराम महाराज'},
  {text:'नामात राहे गुंग, नाम हा सुखाचा संग.', author:'वारकरी परंपरा'},
  {text:'तुका म्हणे उगी राहावे, जे जे होईल ते ते पाहावे.', author:'संत तुकाराम महाराज'},
  {text:'अंतरी निर्मळ, वाचेचा रसाळ, त्याचे गोड बोल ऐकतो देव.', author:'संत तुकाराम महाराज'},
  {text:'जनीं वनीं तूं मज आहेसि सोबती, म्हणोनी मी क्षणभरी नाही एकटा.', author:'संत ज्ञानेश्वर माऊली'},
  {text:'सुख पाहता जवापाडे, दुःख पर्वताएवढे.', author:'संत तुकाराम महाराज'},
  {text:'भाव तेथे देव.', author:'संत वचन'},
  {text:'अवघाची संसार सुखाचा करीन, आनंदे भरीन तिन्ही लोक.', author:'संत ज्ञानेश्वर माऊली'},
  {text:'क्षमा हेच खरे सामर्थ्य आहे.', author:'संत वचन'},
  {text:'नित्य नवा दिवस, नित्य नवी उमेद, हीच खरी भक्ती.', author:'संत वचन'},
];

/* ===================== डेटा: आरती / मंत्र / स्तोत्र / भजन ===================== */
const AARTI_CATS = [
  {id:'aarti', label:'आरती', emoji:'🪔'},
  {id:'mantra', label:'मंत्र', emoji:'📿'},
  {id:'stotra', label:'स्तोत्र', emoji:'📜'},
  {id:'bhajan', label:'भजने', emoji:'🎶'},
];

const AARTI_DATA = [
  {id:'a1', cat:'aarti', title:'सुखकर्ता दुःखहर्ता (श्री गणपती आरती)',
    text:`सुखकर्ता दुःखहर्ता वार्ता विघ्नाची
नुरवी पुरवी प्रेम कृपा जयाची
सर्वांगी सुंदर उटी शेंदुराची
कंठी झळके माळ मुक्ताफळांची

जय देव जय देव जय मंगलमूर्ती
दर्शनमात्रे मनकामना पुरती ॥ जय देव जय देव ॥

रत्नखचित फरा तुज गौरीकुमरा
चंदनाची उटी कुंकुमकेशरा
हिरेजडित मुकुट शोभतो बरा
रुणझुणती नूपुरे चरणी घागरिया

जय देव जय देव जय मंगलमूर्ती...

लंबोदर पीतांबर फणिवरबंधना
सरळ सोंड वक्रतुंड त्रिनयना
दास रामाचा वाट पाहे सदना
संकटी पावावे निर्वाणी रक्षावे सुरवरवंदना

जय देव जय देव जय मंगलमूर्ती
दर्शनमात्रे मनकामना पुरती ॥`},
  {id:'a2', cat:'aarti', title:'युगे अठ्ठावीस (श्री विठ्ठल आरती)',
    text:`युगे अठ्ठावीस विटेवरी उभा
वामांगी रखुमाई दिसे दिव्य शोभा
पुंडलिकाचे भेटी परब्रह्म आले गा
चरणी वाहे भीमा उद्धरी जगा

जय देव जय देव जय पांडुरंगा
रखुमाईवल्लभा राईच्या वल्लभा पांडुरंगा ॥ जय देव जय देव ॥

तुळसीमाळा गळा कर ठेवुनि कटी
कासे पीतांबर कस्तुरी लल्लाटी
देव सुरवर नित्य येती भेटी
गरुड हनुमंत पुढे उभे राहती

जय देव जय देव जय पांडुरंगा...

धन्य वेणूनाद अनुहात वाजती
वैष्णवांचे मेळे गातात कीर्ती
बंधुजनांसहित सोपानदेव नाचती
पूर्ण कृपा झाली संतुसमुदाया

जय देव जय देव जय पांडुरंगा
रखुमाईवल्लभा राईच्या वल्लभा पांडुरंगा ॥`},
  {id:'a3', cat:'aarti', title:'ओम जय शिव ओंकारा (श्री शिव आरती)',
    text:`ओम जय शिव ओंकारा, स्वामी जय शिव ओंकारा
ब्रह्मा विष्णु सदाशिव, अर्धांगी धारा ॥ ओम जय शिव ओंकारा ॥

एकानन चतुरानन पंचानन राजे
हंसासन गरुडासन वृषवाहन साजे

जय देव जय देव, जय शिव ओंकारा
दो भुज चार चतुर्भुज दसभुज अति सोहे ॥

अक्षमाला वनमाला मुण्डमाला धारी
त्रिपुरारी कंसारी कर माला धारी

जय देव जय देव, जय शिव ओंकारा
कर के मध्य कमंडलु चक्र त्रिशूल धरता ॥`},
  {id:'a4', cat:'aarti', title:'दुर्गे दुर्गट भारी (श्री देवी आरती)',
    text:`दुर्गे दुर्गट भारी तुजविण संसारी
अनाथनाथे अंबे करुणा विस्तारी
वारी वारी जन्ममरणाते वारी
हारी पडलो आता संकट निवारी

जय देवी जय देवी जय महिषासुरमथिनी
सुरवरईश्वरवरदे तारक संजीवनी ॥ जय देवी जय देवी ॥

त्रिभुवनी भुवनी पाहता तुज ऐसी नाही
चारी श्रमले परंतु न बोलवे काही
साही विवाद करिता पडले प्रवाही
ते तू भक्तालागी पावसि लवलाही

जय देवी जय देवी जय महिषासुरमथिनी...`},
  {id:'m1', cat:'mantra', title:'गायत्री मंत्र',
    text:`ॐ भूर्भुवः स्वः
तत्सवितुर्वरेण्यं
भर्गो देवस्य धीमहि
धियो यो नः प्रचोदयात् ॥

अर्थ: सृष्टीच्या त्या तेजस्वी परमेश्वराचे आम्ही ध्यान करतो, जो आमच्या बुद्धीला सन्मार्गाकडे प्रेरित करो.`},
  {id:'m2', cat:'mantra', title:'महामृत्युंजय मंत्र',
    text:`ॐ त्र्यंबकं यजामहे
सुगन्धिं पुष्टिवर्धनम्
उर्वारुकमिव बन्धनान्
मृत्योर्मुक्षीय मामृतात् ॥

अर्थ: त्रिनेत्रधारी शिवाची आम्ही उपासना करतो, जो आम्हाला मृत्यूच्या बंधनातून मुक्त करून अमरत्वाकडे नेतो.`},
  {id:'m3', cat:'mantra', title:'पंचाक्षरी मंत्र', text:`ॐ नमः शिवाय ॥

हा शिवाचा मूळ पंचाक्षरी मंत्र आहे. शांत मनाने याचा जप केल्यास मनःशांती लाभते असे मानले जाते.`},
  {id:'m4', cat:'mantra', title:'विष्णु मंत्र', text:`ॐ नमो भगवते वासुदेवाय ॥

हा द्वादशाक्षरी मंत्र भगवान विष्णूच्या उपासनेसाठी म्हटला जातो.`},
  {id:'s1', cat:'stotra', title:'मनाचे श्लोक (प्रारंभ) — समर्थ रामदास स्वामी',
    text:`गणाधीश जो ईश सर्वां गुणांचा
मुळारंभ आरंभ तो निर्गुणाचा
नमूं शारदा मूळ चत्वार वाचा
गमूं पंथ आनंत या राघवाचा ॥ १ ॥

मना सज्जना भक्तिपंथेचि जावे
तरी श्रीहरी पाविजेतो स्वभावे
जनीं निंद्य ते सर्व सोडूनि द्यावे
जनीं वंद्य ते सर्व भावे करावे ॥ २ ॥`},
  {id:'s2', cat:'stotra', title:'अथर्वशीर्ष (प्रारंभ) — गणपती स्तोत्र',
    text:`ॐ नमस्ते गणपतये
त्वमेव प्रत्यक्षं तत्त्वमसि
त्वमेव केवलं कर्ताऽसि
त्वमेव केवलं धर्ताऽसि
त्वमेव केवलं हर्ताऽसि
त्वमेव सर्वं खल्विदं ब्रह्मासि ॥

(पूर्ण अथर्वशीर्ष पठणासाठी गुरुजनांचे मार्गदर्शन घ्यावे.)`},
  {id:'b1', cat:'bhajan', title:'विठ्ठल नामाचा गजर',
    text:`विठ्ठल विठ्ठल जय हरि विठ्ठल
ज्ञानोबा माऊली तुकाराम
विठ्ठल विठ्ठल जय हरि विठ्ठल
पुंडलिक वरदा हरि विठ्ठल ॥

(हा नामघोष वारीत सतत गायला जातो.)`},
  {id:'b2', cat:'bhajan', title:'राम कृष्ण हरि',
    text:`राम कृष्ण हरि, राम कृष्ण हरि
राम कृष्ण हरि, राम कृष्ण हरि ॥

साध्या, सोप्या नामस्मरणाने मन एकाग्र होते व आनंद प्राप्त होतो असे वारकरी संप्रदाय मानतो.`},
  {id:'b3', cat:'bhajan', title:'अवधूत चिंतन (दत्त भजन)',
    text:`अवधूत चिंतन श्री गुरुदेव दत्त
अवधूत चिंतन श्री गुरुदेव दत्त ॥

दत्तभक्त या नामघोषाने आपल्या सद्गुरूंचे स्मरण करतात.`},
];

/* ===================== स्थानिक साठवण (Favourites) ===================== */
const FAV_KEY = 'bhaktisathi_favs_v1';
function getFavs(){
  try{ return JSON.parse(localStorage.getItem(FAV_KEY)) || {news:[], temples:[], aarti:[]}; }
  catch(e){ return {news:[], temples:[], aarti:[]}; }
}
function saveFavs(favs){ localStorage.setItem(FAV_KEY, JSON.stringify(favs)); }
function isFav(type, id){ return getFavs()[type]?.includes(id); }
function toggleFav(type, id){
  const favs = getFavs();
  if(!favs[type]) favs[type] = [];
  const idx = favs[type].indexOf(id);
  if(idx > -1){ favs[type].splice(idx,1); } else { favs[type].push(id); }
  saveFavs(favs);
  return favs[type].includes(id);
}

/* ===================== टोस्ट ===================== */
let toastTimer;
function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> t.classList.remove('show'), 2200);
}

/* ===================== शेअर ===================== */
async function shareContent(title, text){
  if(navigator.share){
    try{ await navigator.share({title, text}); }
    catch(e){ /* वापरकर्त्याने रद्द केले */ }
  } else {
    try{
      await navigator.clipboard.writeText(`${title}\n${text}`);
      showToast('📋 मजकूर कॉपी झाला');
    }catch(e){ showToast('शेअर करता आले नाही'); }
  }
}

/* ===================== राऊटर ===================== */
let currentView = 'home';
function showView(name){
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const el = document.getElementById('view-'+name);
  if(el) el.classList.add('active');
  currentView = name;
  document.querySelectorAll('.nav-item').forEach(b=>{
    b.classList.toggle('active', b.dataset.nav === name || (name==='temple-detail' && b.dataset.nav==='temples'));
  });
  window.scrollTo({top:0, behavior:'smooth'});
  if(name === 'favourites') renderFavourites();
  if(name === 'wari') renderWari();
}

document.addEventListener('click', (e)=>{
  const navBtn = e.target.closest('[data-nav]');
  if(navBtn){
    const target = navBtn.dataset.nav;
    if(target === 'home' || ['news','festivals','wari','temples','aarti','quote','darshan','nearby','favourites'].includes(target)){
      showView(target);
    }
  }
});

/* ===================== हेडर: दिनांक व शुभेच्छा ===================== */
function renderHeader(){
  const now = new Date();
  document.getElementById('todayDateLine').textContent = `${WEEKDAYS_MR[now.getDay()]}, ${formatDateMr(now)}`;
  const h = now.getHours();
  let greet = '🙏 सुप्रभात! आजचा दिवस मंगलमय जावो.';
  if(h >= 12 && h < 17) greet = '🙏 शुभ दुपार! विठ्ठलाचे स्मरण करूया.';
  else if(h >= 17 && h < 21) greet = '🙏 शुभ संध्याकाळ! आजची आरती वेळेत करा.';
  else if(h >= 21 || h < 5) greet = '🙏 शुभ रात्री! नामस्मरण करत झोपी जा.';
  document.getElementById('greetingLine').textContent = greet;
}

/* ===================== होम: सुविचार पट्टी ===================== */
function renderHomeQuote(){
  const q = QUOTES[dayOfYear() % QUOTES.length];
  document.getElementById('homeQuoteText').textContent = q.text;
  document.getElementById('homeQuoteAuthor').textContent = '— ' + q.author;
}

/* ===================== बातम्या: अनंत स्क्रोल ===================== */
const NEWS_PAGE_SIZE = 6;
let newsShown = 0;
function newsCardHtml(item){
  const fav = isFav('news', item.id);
  return `
  <article class="news-card" data-id="${item.id}">
    <div class="media-block">
      <span class="tag-chip">${item.tag}</span>
      <span class="big-emoji">${item.emoji}</span>
    </div>
    <div class="card-body">
      <div class="date-line">🗓️ ${formatDateShortMr(item.date)}</div>
      <h3>${item.title}</h3>
      <p class="summary">${item.summary}</p>
      <p class="full-text" id="full-${item.id}">${item.full}</p>
      <div class="action-row">
        <button class="pill-btn primary" data-more="${item.id}">📖 अधिक वाचा</button>
        <button class="pill-btn" data-share-news="${item.id}">📤 शेअर करा</button>
        <button class="pill-btn fav ${fav?'active':''}" data-favnews="${item.id}">${fav?'❤️':'🤍'} आवडते</button>
      </div>
    </div>
  </article>`;
}
function loadMoreNews(){
  const list = document.getElementById('newsList');
  const next = NEWS.slice(newsShown, newsShown + NEWS_PAGE_SIZE);
  if(next.length === 0){
    document.getElementById('newsEnd').style.display = 'block';
    document.getElementById('newsLoader').style.display = 'none';
    return;
  }
  document.getElementById('newsLoader').style.display = 'block';
  setTimeout(()=>{
    next.forEach(item => list.insertAdjacentHTML('beforeend', newsCardHtml(item)));
    newsShown += next.length;
    document.getElementById('newsLoader').style.display = 'none';
    if(newsShown >= NEWS.length) document.getElementById('newsEnd').style.display = 'block';
  }, 280);
}
function initNewsScroll(){
  const sentinel = document.getElementById('newsSentinel');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{ if(en.isIntersecting) loadMoreNews(); });
  }, {rootMargin:'200px'});
  io.observe(sentinel);
}

document.addEventListener('click', (e)=>{
  const moreBtn = e.target.closest('[data-more]');
  if(moreBtn){
    const id = moreBtn.dataset.more;
    const p = document.getElementById('full-'+id);
    p.classList.toggle('open');
    moreBtn.textContent = p.classList.contains('open') ? '🔼 कमी दाखवा' : '📖 अधिक वाचा';
  }
  const shareBtn = e.target.closest('[data-share-news]');
  if(shareBtn){
    const item = NEWS.find(n=>n.id===shareBtn.dataset.shareNews);
    if(item) shareContent(item.title, item.summary);
  }
  const favBtn = e.target.closest('[data-favnews]');
  if(favBtn){
    const id = favBtn.dataset.favnews;
    const active = toggleFav('news', id);
    favBtn.classList.toggle('active', active);
    favBtn.innerHTML = (active?'❤️':'🤍') + ' आवडते';
    showToast(active ? '❤️ आवडत्या यादीत जोडले' : 'आवडत्या यादीतून काढले');
  }
});

/* ===================== सण-उत्सव ===================== */
function renderFestivals(){
  const list = document.getElementById('festList');
  const upcoming = FESTIVALS
    .map(f => ({...f, days: daysUntil(f.date)}))
    .filter(f => f.days >= -1)
    .sort((a,b)=> a.days - b.days);

  if(upcoming.length === 0){
    list.innerHTML = `<div class="fest-empty">📅 सध्या यादीत आगामी सण उपलब्ध नाहीत.<br>कृपया डेटा अद्ययावत करा.</div>`;
    return;
  }
  list.innerHTML = upcoming.map(f=>{
    const d = new Date(f.date+'T00:00:00');
    const countdownText = f.days === 0 ? '🎉 आजच आहे!' :
      f.days === 1 ? 'उद्या आहे' : `${toDevDigits(f.days)} दिवस बाकी`;
    return `
    <div class="fest-card">
      <div class="fest-date-box">
        <div class="d">${toDevDigits(d.getDate())}</div>
        <div class="m">${MONTHS_MR[d.getMonth()]}</div>
      </div>
      <div class="fest-info">
        <h3>${f.emoji} ${f.name}</h3>
        <div class="countdown">⏳ ${countdownText}</div>
        <p><strong>महत्त्व:</strong> ${f.importance}</p>
        <p><strong>परंपरा:</strong> ${f.tradition}</p>
      </div>
    </div>`;
  }).join('');
}

/* ===================== पंढरपूर वारी ===================== */
function renderWari(){
  const days = daysUntil('2026-07-25');
  const el = document.getElementById('wariCountdown');
  if(days > 0) el.textContent = `आषाढी एकादशी येण्यास ${toDevDigits(days)} दिवस बाकी आहेत. यंदा आषाढी एकादशी शनिवार, २५ जुलै २०२६ रोजी आहे.`;
  else if(days === 0) el.textContent = '🎉 आज आषाढी एकादशी आहे! जय हरि विठ्ठल 🙏';
  else el.textContent = 'यंदाची आषाढी एकादशी पार पडली. पुढील वर्षीच्या वारीचे वेध आतापासूनच लागले आहेत.';
}

/* ===================== मंदिरे ===================== */
function templeMediaHtml(t, tall){
  return `<div class="media-block" style="${tall?'':''}"><span class="big-emoji">${t.emoji}</span></div>`;
}
function renderTempleGrid(){
  const grid = document.getElementById('templeGrid');
  grid.innerHTML = TEMPLES.map(t => `
    <button class="temple-mini" data-temple="${t.id}">
      ${templeMediaHtml(t)}
      <div class="tname">${t.short}</div>
    </button>`).join('');
}
function mapsUrl(t){
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.name)}`;
}
function openTempleDetail(id){
  const t = TEMPLES.find(x=>x.id===id);
  if(!t) return;
  const fav = isFav('temples', t.id);
  document.getElementById('templeDetailContent').innerHTML = `
    <div class="detail-hero">
      <div class="media-block">${t.emoji ? `<span class="big-emoji">${t.emoji}</span>` : ''}</div>
      <div class="detail-hero-body">
        <h2>${t.name}</h2>
        <div class="deity">🙏 ${t.deity}</div>
      </div>
    </div>
    <div class="info-block">
      <h4>📜 इतिहास</h4>
      <p>${t.history}</p>
    </div>
    <div class="info-block">
      <h4>⏰ दर्शन वेळा</h4>
      <p>${t.timings}</p>
    </div>
    <div class="info-block">
      <h4>📍 स्थान</h4>
      <p>${t.location}</p>
      <button class="pill-btn primary map-btn" data-maps="${t.id}">🗺️ गुगल नकाशावर पहा</button>
    </div>
    <div class="info-block">
      <h4>🎉 प्रमुख उत्सव</h4>
      <ul>${t.festivals.map(f=>`<li>${f}</li>`).join('')}</ul>
    </div>
    <div class="action-row">
      <button class="pill-btn fav ${fav?'active':''}" data-favtemple="${t.id}">${fav?'❤️':'🤍'} आवडते म्हणून जतन करा</button>
      <button class="pill-btn" data-share-temple="${t.id}">📤 शेअर करा</button>
    </div>
  `;
  showView('temple-detail');
}
document.addEventListener('click', (e)=>{
  const tBtn = e.target.closest('[data-temple]');
  if(tBtn) openTempleDetail(tBtn.dataset.temple);

  const mapsBtn = e.target.closest('[data-maps]');
  if(mapsBtn){
    const t = TEMPLES.find(x=>x.id===mapsBtn.dataset.maps);
    if(t) window.open(mapsUrl(t), '_blank');
  }
  const favT = e.target.closest('[data-favtemple]');
  if(favT){
    const active = toggleFav('temples', favT.dataset.favtemple);
    favT.classList.toggle('active', active);
    favT.innerHTML = (active?'❤️':'🤍') + ' आवडते म्हणून जतन करा';
    showToast(active ? '❤️ मंदिर आवडत्या यादीत जोडले' : 'आवडत्या यादीतून काढले');
  }
  const shareT = e.target.closest('[data-share-temple]');
  if(shareT){
    const t = TEMPLES.find(x=>x.id===shareT.dataset.shareTemple);
    if(t) shareContent(t.name, t.history);
  }
});

/* ===================== आजचे दर्शन ===================== */
function renderDarshan(){
  const deity = DARSHAN_DEITIES[dayOfYear() % DARSHAN_DEITIES.length];
  document.getElementById('darshanCard').innerHTML = `
    <div class="darshan-glow"><span class="big-emoji">${deity.emoji}</span></div>
    <h2>${deity.name}</h2>
    <div class="dtemple">🛕 ${deity.temple}</div>
    <p class="dinfo">${deity.info}</p>
    <p class="greet">🙏 आजचा दिवस मंगलमय जावो 🙏</p>
  `;
}

/* ===================== आजचा सुविचार (पूर्ण पान) ===================== */
function renderQuoteView(){
  const idx = dayOfYear() % QUOTES.length;
  const q = QUOTES[idx];
  document.getElementById('quoteViewText').textContent = q.text;
  document.getElementById('quoteViewAuthor').textContent = '— ' + q.author;

  const others = QUOTES.filter((_,i)=> i !== idx).slice(0,6);
  document.getElementById('moreQuotesList').innerHTML = others.map(o=>`
    <div class="news-card"><div class="card-body">
      <p class="summary" style="font-size:15px; color:var(--ink);">“${o.text}”</p>
      <div class="date-line" style="margin-bottom:0;">— ${o.author}</div>
    </div></div>`).join('');
}
document.getElementById('quoteShareBtn').addEventListener('click', ()=>{
  const q = QUOTES[dayOfYear() % QUOTES.length];
  shareContent('आजचा सुविचार — भक्तीसाथी', `${q.text} — ${q.author}`);
});

/* ===================== आरती व मंत्र ===================== */
let activeAartiCat = 'aarti';
let aartiSearchQuery = '';
function renderAartiTabs(){
  document.getElementById('aartiTabs').innerHTML = AARTI_CATS.map(c=>`
    <button class="tab-btn ${c.id===activeAartiCat?'active':''}" data-aarticat="${c.id}">${c.emoji} ${c.label}</button>
  `).join('');
}
function renderAartiList(){
  const q = aartiSearchQuery.trim();
  let items = AARTI_DATA.filter(a => a.cat === activeAartiCat);
  if(q) items = AARTI_DATA.filter(a => a.title.includes(q) || a.text.includes(q));
  const listEl = document.getElementById('aartiList');
  if(items.length === 0){
    listEl.innerHTML = `<div class="list-empty"><span class="big">🔍</span>काहीही सापडले नाही</div>`;
    return;
  }
  listEl.innerHTML = items.map(a=>{
    const fav = isFav('aarti', a.id);
    return `
    <div class="aarti-item" data-aartiid="${a.id}">
      <div class="aarti-head" data-aartitoggle="${a.id}">
        <h3>${a.title}</h3>
        <button class="star-btn" data-favaarti="${a.id}">${fav?'⭐':'☆'}</button>
        <span class="aarti-toggle-icon">▾</span>
      </div>
      <div class="aarti-body"><div class="aarti-body-inner">${a.text}</div></div>
    </div>`;
  }).join('');
}
document.addEventListener('click', (e)=>{
  const tab = e.target.closest('[data-aarticat]');
  if(tab){ activeAartiCat = tab.dataset.aarticat; aartiSearchQuery=''; document.getElementById('aartiSearchInput').value=''; renderAartiTabs(); renderAartiList(); }

  const head = e.target.closest('[data-aartitoggle]');
  if(head && !e.target.closest('[data-favaarti]')){
    const item = head.closest('.aarti-item');
    item.classList.toggle('open');
  }
  const favA = e.target.closest('[data-favaarti]');
  if(favA){
    const active = toggleFav('aarti', favA.dataset.favaarti);
    favA.textContent = active ? '⭐' : '☆';
    showToast(active ? '⭐ आवडत्या यादीत जोडले' : 'आवडत्या यादीतून काढले');
  }
});
document.getElementById('aartiSearchInput').addEventListener('input', (e)=>{
  aartiSearchQuery = e.target.value;
  renderAartiList();
});

/* ===================== जवळची मंदिरे ===================== */
function haversine(lat1, lng1, lat2, lng2){
  const R = 6371;
  const dLat = (lat2-lat1) * Math.PI/180;
  const dLng = (lng2-lng1) * Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
document.getElementById('locateBtn').addEventListener('click', ()=>{
  const status = document.getElementById('locateStatus');
  if(!navigator.geolocation){
    status.textContent = 'माफ करा, या ब्राऊझरमध्ये स्थान सुविधा उपलब्ध नाही.';
    return;
  }
  status.textContent = '📍 स्थान शोधत आहे...';
  navigator.geolocation.getCurrentPosition((pos)=>{
    const {latitude, longitude} = pos.coords;
    status.textContent = '✅ स्थान सापडले! जवळची मंदिरे खाली दाखवली आहेत.';
    const withDist = TEMPLES.map(t => ({...t, dist: haversine(latitude, longitude, t.lat, t.lng)}))
      .sort((a,b)=> a.dist - b.dist);
    document.getElementById('nearbyList').innerHTML = withDist.map(t => `
      <div class="temple-card">
        ${templeMediaHtml(t)}
        <div class="card-body">
          <h3>${t.emoji} ${t.name}</h3>
          <p class="summary">अंदाजे अंतर: सुमारे ${toDevDigits(Math.round(t.dist))} किमी</p>
          <div class="action-row">
            <button class="pill-btn primary" data-temple="${t.id}">🛕 माहिती पहा</button>
            <button class="pill-btn" data-maps="${t.id}">🗺️ नकाशा</button>
          </div>
        </div>
      </div>`).join('');
  }, (err)=>{
    status.textContent = '❌ स्थान मिळाले नाही. कृपया परवानगी द्या किंवा खालील यादीतून मंदिर निवडा.';
    document.getElementById('nearbyList').innerHTML = TEMPLES.map(t=>`
      <div class="temple-card">
        ${templeMediaHtml(t)}
        <div class="card-body">
          <h3>${t.emoji} ${t.name}</h3>
          <div class="action-row">
            <button class="pill-btn primary" data-temple="${t.id}">🛕 माहिती पहा</button>
            <button class="pill-btn" data-maps="${t.id}">🗺️ नकाशा</button>
          </div>
        </div>
      </div>`).join('');
  });
});

/* ===================== आवडते ===================== */
function renderFavourites(){
  const favs = getFavs();
  const el = document.getElementById('favList');
  let html = '';
  const favNews = NEWS.filter(n => favs.news?.includes(n.id));
  const favTemples = TEMPLES.filter(t => favs.temples?.includes(t.id));
  const favAarti = AARTI_DATA.filter(a => favs.aarti?.includes(a.id));

  if(favNews.length===0 && favTemples.length===0 && favAarti.length===0){
    el.innerHTML = `<div class="list-empty"><span class="big">🤍</span>अजून काहीही आवडते म्हणून जतन केलेले नाही.<br>❤️ चिन्हावर टॅप करून जतन करा.</div>`;
    return;
  }
  if(favNews.length){
    html += `<h3 class="section-title" style="font-size:17px;">🛕 बातम्या</h3>`;
    html += favNews.map(newsCardHtml).join('');
  }
  if(favTemples.length){
    html += `<h3 class="section-title" style="font-size:17px; margin-top:18px;">🙏 मंदिरे</h3>`;
    html += `<div class="temple-grid">` + favTemples.map(t=>`
      <button class="temple-mini" data-temple="${t.id}">${templeMediaHtml(t)}<div class="tname">${t.short}</div></button>`).join('') + `</div>`;
  }
  if(favAarti.length){
    html += `<h3 class="section-title" style="font-size:17px; margin-top:18px;">📿 आरती व मंत्र</h3>`;
    html += favAarti.map(a=>`
      <div class="aarti-item" data-aartiid="${a.id}">
        <div class="aarti-head" data-aartitoggle="${a.id}">
          <h3>${a.title}</h3>
          <button class="star-btn" data-favaarti="${a.id}">⭐</button>
          <span class="aarti-toggle-icon">▾</span>
        </div>
        <div class="aarti-body"><div class="aarti-body-inner">${a.text}</div></div>
      </div>`).join('');
  }
  el.innerHTML = html;
}

/* ===================== शोध (सामायिक) ===================== */
function buildSearchIndex(){
  const idx = [];
  TEMPLES.forEach(t => idx.push({type:'मंदिर', emoji:t.emoji, title:t.name, sub:t.location, action:()=>openTempleDetail(t.id)}));
  FESTIVALS.forEach(f => idx.push({type:'सण', emoji:f.emoji, title:f.name, sub:formatDateShortMr(f.date), action:()=>showView('festivals')}));
  AARTI_DATA.forEach(a => idx.push({type:'आरती/मंत्र', emoji:'📿', title:a.title, sub:'', action:()=>{ activeAartiCat=a.cat; renderAartiTabs(); renderAartiList(); showView('aarti'); }}));
  NEWS.forEach(n => idx.push({type:'बातमी', emoji:n.emoji, title:n.title, sub:formatDateShortMr(n.date), action:()=>showView('news')}));
  return idx;
}
let SEARCH_INDEX = [];
function runSearch(query){
  const q = query.trim();
  const results = document.getElementById('globalSearchResults');
  if(!q){ results.innerHTML=''; return; }
  const matched = SEARCH_INDEX.filter(item => item.title.includes(q) || item.sub.includes(q)).slice(0,20);
  if(matched.length===0){
    results.innerHTML = `<div class="empty-msg">🔍 "${q}" साठी काहीही सापडले नाही</div>`;
    return;
  }
  results.innerHTML = matched.map((m,i)=>`
    <button class="result-item" data-searchresult="${i}">
      <span class="remoji">${m.emoji}</span>
      <span class="rtext"><strong>${m.title}</strong><span>${m.type}${m.sub? ' · '+m.sub : ''}</span></span>
    </button>`).join('');
  results.querySelectorAll('[data-searchresult]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      matched[+btn.dataset.searchresult].action();
      closeSearch();
    });
  });
}
function openSearch(){
  document.getElementById('searchOverlay').classList.add('active');
  document.getElementById('globalSearchInput').value = '';
  document.getElementById('globalSearchResults').innerHTML = '';
  setTimeout(()=> document.getElementById('globalSearchInput').focus(), 100);
}
function closeSearch(){ document.getElementById('searchOverlay').classList.remove('active'); }
document.getElementById('searchHeaderBtn').addEventListener('click', openSearch);
document.getElementById('closeSearchBtn').addEventListener('click', closeSearch);
document.getElementById('searchOverlay').addEventListener('click', (e)=>{ if(e.target.id==='searchOverlay') closeSearch(); });
document.getElementById('globalSearchInput').addEventListener('input', (e)=> runSearch(e.target.value));
document.getElementById('favHeaderBtn').addEventListener('click', ()=> showView('favourites'));

/* ===================== आरंभ ===================== */
function init(){
  renderHeader();
  renderHomeQuote();
  loadMoreNews();
  initNewsScroll();
  renderFestivals();
  renderTempleGrid();
  renderDarshan();
  renderQuoteView();
  renderAartiTabs();
  renderAartiList();
  SEARCH_INDEX = buildSearchIndex();

  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('sw.js').catch(()=>{ /* ऑफलाईन सुविधा उपलब्ध नाही */ });
  }
}
document.addEventListener('DOMContentLoaded', init);
