// Everything the website says, in English and Arabic. The keys are the same in both, so no page can miss a translation.
// A guide body is plain HTML. {app} is the address of the editor and {img} the folder with the pictures in that language.
export const PAGES = ['home', 'size', 'travel', 'fonts'];
export const PATHS = {
  home: '',
  size: 'youtube-thumbnail-size/',
  travel: 'travel-vlog-thumbnails/',
  fonts: 'arabic-thumbnail-fonts/',
};

const en = {
  lang: 'en',
  dir: 'ltr',
  locale: 'en_US',
  self: 'English',
  other: 'العربية',
  open: 'Open the editor',
  go_on: 'Continue your thumbnail',
  skip: 'Skip to the text',
  menu: { size: 'Thumbnail size', travel: 'Travel vlogs', fonts: 'Arabic fonts' },
  guides: 'Guides',
  source: 'Source code',
  about: 'Framecut is a free thumbnail editor for people who film themselves. It is not connected to YouTube or Google.',
  credits: 'Photos: ',
  credits_more: 'and all others',
  credits_end: ', CC BY 2.0, with titles and cutouts added. The man with the straw hat was made with AI.',
  checked: 'Checked in December 2026',
  home: {
    title: 'YouTube Thumbnail Maker: Free, No Watermark | Framecut',
    desc: 'Turn your own photo and two lines of text into a YouTube thumbnail. 15 designs, Arabic and English titles, one click cutout. No account, no upload.',
    h1: 'The YouTube thumbnail maker that keeps your real face',
    lead: 'Bring one photo of you, write two short lines, and pick from fifteen designs. Everything on the picture stays editable. Free, without an account and without a watermark.',
    demo: 'Try your title',
    small: 'Small line',
    big: 'Big word',
    a: 'FIRST DAY IN',
    b: 'ITALY',
    ep: 'PART 1',
    make: 'Make this thumbnail',
    alt: 'YouTube thumbnail of a travel vlogger with a straw hat in front of the colourful houses of Burano, Italy',
    wall: 'One photo, fifteen designs',
    wall_text:
      'These are all the same photo and the same two lines. Every design is made of normal layers, so you can move, change, hide or delete any part of it.',
    designs: {
      vlog: ['Vlog title', 'Your whole photo, a small white line and one big yellow word. The classic travel vlog look.'],
      arrive: ['You in front', 'You on one side, the place behind you, the flag for the country and the title at the bottom.'],
      behind: ['Word behind you', 'One huge word between you and the scene. The overlap gives real depth.'],
      point: ['Point at it', 'Circle the odd detail and point at it, so people know where to look.'],
      quiet: ['No words', 'You, the place and the flag. The video title does the talking.'],
      map: ['On the map', 'Shows where the story happens at a glance, for every country.'],
      split: ['This or that', 'Two places or two prices side by side. Viewers want to know which one wins.'],
      number: ['The number', 'A price, a day count or a time limit, bigger than everything else.'],
      object: ['The thing', 'One picture with a story next to your reaction.'],
      line: ['One line', 'The outlined title across the bottom, with the emoji beside it.'],
      hidden: ['The hidden thing', 'Something is covered and you are pointing at it.'],
      message: ['The message', 'Your words in a chat bubble. Good for a surprise, a bill or a bad review.'],
      huge: ['Tiny you, huge place', 'A small person makes the place feel enormous.'],
      studio: ['Bright colour', 'Plain colour, a white line around you, and the title. Reads at any size.'],
      versus: ['You against it', 'A side each and a line between them, for challenges and reviews.'],
    },
    shorts: 'And as covers for Shorts',
    shorts_text: 'The same photo and words in 9:16, up to 2160 × 3840 pixels.',
    arabic: 'Arabic titles that look drawn',
    arabic_text:
      'Most editors break Arabic: letters come apart, the line runs the wrong way, or a long word is squeezed. Framecut has eleven Arabic fonts, writes from right to left, and stretches the joining stroke the way a calligrapher would.',
    stretch: 'Stretch the word',
    arabic_link: 'Try your title in all eleven fonts',
    check: 'See it before YouTube does',
    check_text:
      'Your thumbnail appears between other videos on a phone, a computer and a TV. Framecut measures what can be measured: the size of the words, the contrast, your face, and the corner where YouTube prints the video length. It does not invent a click score.',
    check_alt: 'Check page of Framecut: the new thumbnail between five other videos on a dark YouTube page',
    save: 'Every thumbnail you made, kept in your browser',
    save_text:
      'A history by day, projects for each trip or series, and earlier versions of every thumbnail. All of it is saved by your own browser on your own computer. One backup file moves it to another one.',
    save_alt: 'My thumbnails page of Framecut with nine travel thumbnails, sorted by day and by project',
    how: 'How to make a YouTube thumbnail',
    steps: [
      ['Add your photo.', 'A picture where your face is big and sharp works best. One click cuts you out of the background.'],
      ['Write two short lines.', 'A small line and one big word. Two to four words can still be read on a phone.'],
      ['Pick a design and change it.', 'Move the text, change the color, add a flag, an emoji or a map.'],
      ['Check it small, then export.', 'Save it as PNG or JPG in 1280 × 720 or 3840 × 2160 and upload it in YouTube Studio.'],
    ],
    faq: 'Questions',
    questions: [
      ['Is Framecut free?', 'Yes. There is no account, no watermark and no limit on how many thumbnails you export.'],
      [
        'Are my photos uploaded?',
        'No. The editor and the cutout run inside your browser, and this website has no place that receives photos. The page also carries a rule that stops your browser from sending anything to another address. We only count visits, without cookies.',
      ],
      [
        'Does AI change my face?',
        'No. AI only decides which pixels are you, so the background can be taken away. Your face is never generated again.',
      ],
      [
        'What size is the thumbnail?',
        'You choose: 1280 × 720, 1920 × 1080 or 3840 × 2160 pixels for videos, and up to 2160 × 3840 for Shorts. <a href="/youtube-thumbnail-size/">All YouTube thumbnail sizes</a>',
      ],
      [
        'Where are my thumbnails saved?',
        'In the browser you use now. Clearing its data deletes them, so save a backup file now and then. Safari deletes the data of websites you have not opened for a week, unless you add Framecut to your Home Screen or Dock.',
      ],
      [
        'Does it work on a phone?',
        'Yes, the editor fits a phone screen. Cutting out a photo takes longer there than on a computer.',
      ],
      [
        'Can it tell me how many clicks I will get?',
        'No, and nobody outside YouTube can measure that before you publish. YouTube itself can test up to three thumbnails for one video, and Framecut makes those three for you.',
      ],
    ],
    last: 'Your next video needs a thumbnail',
  },
  size: {
    title: 'YouTube Thumbnail Size 2026: Pixels, MB and Shorts | Framecut',
    desc: 'The right YouTube thumbnail size: 3840 × 2160 pixels, 16:9, up to 50 MB. Shorts covers are 2160 × 3840. With the parts YouTube covers and a free tool.',
    h1: 'YouTube thumbnail size: every number you need',
    lead: 'A YouTube thumbnail should be <strong>3840 × 2160 pixels</strong>, in the shape 16:9, as a JPG or PNG of up to 50 MB. For a Shorts cover it is <strong>2160 × 3840 pixels</strong>, in the shape 9:16.',
    body: `
<table><caption>Sizes for custom thumbnails, from <a href="https://support.google.com/youtube/answer/72431">YouTube Help</a></caption>
<thead><tr><th scope="col">For</th><th scope="col">Best size</th><th scope="col">Shape</th><th scope="col">Smallest</th><th scope="col">File</th></tr></thead>
<tbody>
<tr><th scope="row">Video</th><td>3840 × 2160</td><td>16:9</td><td>640 pixels wide</td><td>JPG or PNG, up to 50 MB</td></tr>
<tr><th scope="row">Shorts</th><td>2160 × 3840</td><td>9:16</td><td>640 pixels high</td><td>JPG or PNG, up to 50 MB on a computer</td></tr>
<tr><th scope="row">Podcast playlist</th><td>As large as you have</td><td>1:1</td><td></td><td>Up to 50 MB on a computer, 10 MB in the app</td></tr>
</tbody></table>
<p>To upload your own thumbnail, your account has to be verified. There is also a daily limit, and it is not the same for every channel.</p>
<h2>Is 1280 × 720 still good enough?</h2>
<p>Yes. It is well above the minimum and it is what most tools export. The larger size helps on a TV, where the picture is shown big. If your photo comes from a good camera or a new phone, export at 3840 × 2160. If the photo is small, a larger export does not add detail.</p>
<p>One case where it matters: when you <a href="https://support.google.com/youtube/answer/13861714">test several thumbnails</a> for one video and one of them is smaller than 1280 × 720, YouTube shows all of them at 480p.</p>
<h2>The corner YouTube covers</h2>
<p>YouTube prints the length of the video in the bottom right corner. Keep words, faces and flags out of it. In Framecut, the button "Video length" shows that spot while you work.</p>
{corner}
<h2>How small people really see it</h2>
<p>You design it big, and most people see it small. These are real sizes: the first is about what a phone shows, the second about the size of a list beside another video. If you cannot read a word in the small one, make it bigger or take it out.</p>
{small}
<h2>Vertical videos</h2>
<p>If you give a vertical video a 16:9 thumbnail, YouTube replaces it on the home, explore and subscription pages with an automatic 4:5 picture. Make a 9:16 cover instead.</p>
<h2>The file is too big</h2>
<ul>
<li>Export as JPG in place of PNG. With photos you will hardly see a difference, and the file is many times smaller.</li>
<li>Stay at 1920 × 1080 if your photo is not larger than that anyway.</li>
</ul>
<h2>Make one in the right size</h2>
<p><a href="{app}">Open the editor</a>, add your photo and two lines, and choose the size next to "Export PNG". It offers 3840 × 2160, 1920 × 1080 and 1280 × 720, and the same for Shorts covers. It is free and your photo is not uploaded.</p>`,
    corner_alt: 'A YouTube thumbnail with the bottom right corner marked, where the length of the video is printed',
    corner: 'The green box marks the corner to keep free.',
    small_alt: 'The same YouTube thumbnail at 360 pixels wide',
    tiny_alt: 'The same YouTube thumbnail at 168 pixels wide',
    phone: '360 pixels wide',
    side: '168 pixels wide',
  },
  travel: {
    title: 'Travel Vlog Thumbnails: 8 Ideas and What We Counted | Framecut',
    desc: 'We looked at 252 thumbnails of 21 large YouTube channels. Only 15% of the travel and vlog ones have words on them. Eight thumbnail ideas for travel vlogs.',
    h1: 'Travel vlog thumbnails: what big channels do, and eight ideas to copy',
    lead: 'Before building Framecut we looked at the 252 newest thumbnails of 21 large YouTube channels and counted what is on them. Here is what we found, and eight designs that follow from it.',
    body: `
<h2>What we counted</h2>
<dl class="facts">
<div><dt>39%</dt><dd>of all thumbnails have words on them.</dd></div>
<div><dt>15%</dt><dd>have words on the nine travel and vlog channels.</dd></div>
<div><dt>35%</dt><dd>of the picture height is about how big the largest face is.</dd></div>
</dl>
<p>The pattern behind most of them is simple: one person, one place and at most one short line. We counted by eye in December 2026. It shows what these channels do. It does not prove that this is the reason they get views.</p>
<h2>Eight ideas for your next trip</h2>
{ideas}
<h2>Five things to check before you upload</h2>
<ol>
<li>Your face is large and looks at the camera, or at the thing the video is about.</li>
<li>There is one place, and people can recognise it in a second.</li>
<li>The words say something that the video title does not say already.</li>
<li>The bottom right corner is free, because <a href="/youtube-thumbnail-size/">YouTube prints the video length there</a>.</li>
<li>You can still read it when it is as small as a stamp.</li>
</ol>
<h2>Test it, do not guess</h2>
<p>YouTube can compare up to three thumbnails for one video and show you which one keeps people watching. Make them really different: another face, another place or another idea. Three versions of the same picture teach you nothing.</p>
<p><a href="{app}">Open the editor</a>, add a photo from your trip, and all of these designs are filled with it.</p>`,
    ideas: [
      [
        'quiet',
        'No words at all',
        'You, the place and a small flag. On the travel channels we counted, this is the normal case. It needs a strong photo and a good video title.',
      ],
      [
        'vlog',
        'One small line, one big word',
        'The big word is the place. The small line gives the day or the mood. The yellow stays readable on blue sky, stone and night streets.',
      ],
      [
        'behind',
        'The place name behind your head',
        'The letters stand between you and the street. Works with short names: Italy, Fes, Tokyo.',
      ],
      ['map', 'Where in the world', 'Good for the first video of a trip, for borders, and for countries people cannot place.'],
      ['split', 'Cheap against expensive', 'Two photos and two prices. The question is clear without a sentence.'],
      ['point', 'Look at this', 'A red circle around one odd detail. Use it only when there is really something to see.'],
      [
        'huge',
        'Tiny you, huge place',
        'For mountains, deserts and squares. Take the photo from far away, with your whole body in it.',
      ],
      [
        'object',
        'The thing you found',
        'Food, a ticket, a bill or a room. The object tells the story and your face gives the reaction.',
      ],
    ],
  },
  fonts: {
    title: 'Arabic Fonts for YouTube Thumbnails: Try 11 Free | Framecut',
    desc: 'Write your title once and see it in eleven free Arabic fonts, on a real thumbnail. With advice on dots, stretching letters and what stays readable on a phone.',
    h1: 'Arabic fonts for YouTube thumbnails: try your title in eleven of them',
    lead: 'Write your own words below. Every picture changes while you type. All eleven fonts are free, also for videos you earn money with.',
    word: 'إيطاليا',
    line: 'أول نهار ف',
    use: 'Use these words in the editor',
    list: {
      Changa: ['Changa', 'Straight and compact. Good for the small line, because short words stay readable.'],
      Lalezar: ['Lalezar', 'Heavy, round and loud, like an old film poster. Our first choice for the big word.'],
      Alexandria: ['Alexandria', 'Wide and modern. It needs a short word.'],
      Cairo: ['Cairo', 'The most familiar one. Calm, for travel guides and explanations.'],
      Readex: ['Readex Pro', 'Open shapes and clear dots. Easy to read when it is tiny.'],
      Tajawal: ['Tajawal', 'Low and tight, so a longer line fits.'],
      Baloo: ['Baloo Bhaijaan 2', 'Soft and friendly, for food and family vlogs.'],
      RubikAr: ['Rubik', 'Square with round corners. Looks good beside Latin letters.'],
      Marhey: ['Marhey', 'Playful, close to handwriting.'],
      Kufi: ['Noto Kufi Arabic', 'Geometric, in the tradition of Kufic script. Strong for history and architecture.'],
      Almarai: ['Almarai', 'Clean and simple, for a quiet look.'],
    },
    body: `
<h2>What makes an Arabic title readable</h2>
<ul>
<li><strong>Take the heaviest weight.</strong> Thin strokes disappear when the picture is as small as a stamp.</li>
<li><strong>Look at the dots.</strong> They tell ب from ت and ث. If the dots touch the letters at a small size, choose another font.</li>
<li><strong>Never add space between letters.</strong> Arabic letters are joined, and spacing tears them apart. If a word should be longer, stretch the joining stroke.</li>
<li><strong>Do not squeeze.</strong> A word that is too wide needs a smaller size or a tighter font, not a narrower picture of itself.</li>
<li><strong>Use two sizes.</strong> One small line and one big word. When both are the same size, nobody knows where to start.</li>
</ul>
<h2>Stretching a word</h2>
<p>Arabic has its own way to fill a line: the stroke between two joined letters gets longer. It is called kashida or tatweel. In Framecut, "Stretch the letters" does it for you and never pulls apart pairs like لا that have to stay together.</p>
<h2>Are these fonts really free?</h2>
<p>Yes. All eleven are published under the SIL Open Font License, which allows commercial use. You find them on <a href="https://fonts.google.com/?subset=arabic">Google Fonts</a>, and they are already inside the editor. You can also add a font file of your own.</p>
<p>Next: <a href="/youtube-thumbnail-size/">the right size for a thumbnail</a>, or <a href="/travel-vlog-thumbnails/">eight ideas for travel vlogs</a>.</p>`,
  },
};

const ar = {
  lang: 'ar',
  dir: 'rtl',
  locale: 'ar_AR',
  self: 'العربية',
  other: 'English',
  open: 'افتح المحرر',
  go_on: 'أكمل صورتك المصغرة',
  skip: 'انتقل إلى النص',
  menu: { size: 'مقاس الصورة المصغرة', travel: 'فلوقات السفر', fonts: 'الخطوط العربية' },
  guides: 'أدلة',
  source: 'الكود المصدري',
  about: 'Framecut محرر صور مصغرة مجاني لمن يصوّرون أنفسهم. لا علاقة له بشركة YouTube أو Google.',
  credits: 'الصور: ',
  credits_more: 'وكل الصور الأخرى',
  credits_end: '، برخصة CC BY 2.0 مع إضافة العناوين والقص. الرجل صاحب قبعة القش صُنع بالذكاء الاصطناعي.',
  checked: 'تمت المراجعة في ديسمبر 2026',
  home: {
    title: 'تصميم صورة مصغرة لليوتيوب مجانًا بدون علامة مائية | Framecut',
    desc: 'حوّل صورتك وسطرين من الكلام إلى صورة مصغرة ليوتيوب. 15 تصميمًا، وعناوين عربية بخطوط واضحة، وقص الخلفية بنقرة واحدة. بدون حساب وبدون رفع صورك.',
    h1: 'صمّم صورة مصغرة ليوتيوب بوجهك الحقيقي',
    lead: 'أضف صورة واحدة لك، واكتب سطرين قصيرين، ثم اختر من بين خمسة عشر تصميمًا. كل شيء في الصورة يبقى قابلًا للتعديل. مجاني، بدون حساب وبدون علامة مائية.',
    demo: 'جرّب عنوانك',
    small: 'السطر الصغير',
    big: 'الكلمة الكبيرة',
    a: 'أول نهار ف',
    b: 'إيطاليا',
    ep: 'الجزء الأول',
    make: 'اصنع هذه الصورة',
    alt: 'صورة مصغرة ليوتيوب لصانع فلوقات سفر بقبعة قش أمام بيوت بورانو الملونة في إيطاليا',
    wall: 'صورة واحدة وخمسة عشر تصميمًا',
    wall_text:
      'هذه كلها الصورة نفسها والسطران نفسهما. كل تصميم مكوّن من طبقات عادية، فيمكنك تحريك أي جزء منه أو تغييره أو إخفاؤه أو حذفه.',
    designs: {
      vlog: ['عنوان الفلوق', 'صورتك كاملة، وسطر أبيض صغير، وكلمة صفراء كبيرة. شكل فلوقات السفر المعروف.'],
      arrive: ['أنت في المقدمة', 'أنت في جهة والمكان خلفك، مع علم البلد والعنوان في الأسفل.'],
      behind: ['الكلمة خلفك', 'كلمة ضخمة بينك وبين المشهد، فتحصل الصورة على عمق حقيقي.'],
      point: ['أشر إليه', 'دائرة حول التفصيل الغريب وسهم نحوه، ليعرف الناس أين ينظرون.'],
      quiet: ['بدون كلام', 'أنت والمكان والعلم. عنوان الفيديو يتكفل بالباقي.'],
      map: ['على الخريطة', 'يوضح مكان القصة من أول نظرة، لكل بلدان العالم.'],
      split: ['هذا أم ذاك', 'مكانان أو سعران جنبًا إلى جنب، والمشاهد يريد أن يعرف من يفوز.'],
      number: ['الرقم', 'سعر أو عدد أيام أو مهلة، أكبر من كل شيء آخر.'],
      object: ['الشيء', 'صورة واحدة فيها قصة، وبجانبها ردة فعلك.'],
      line: ['سطر واحد', 'عنوان بإطار واضح في أسفل الصورة وبجانبه الإيموجي.'],
      hidden: ['الشيء المخفي', 'شيء مغطى وأنت تشير إليه.'],
      message: ['الرسالة', 'كلامك داخل فقاعة محادثة. مناسب لمفاجأة أو فاتورة أو تقييم سيئ.'],
      huge: ['أنت صغير والمكان ضخم', 'الشخص الصغير يجعل المكان يبدو هائلًا.'],
      studio: ['لون قوي', 'لون واحد، وخط أبيض حولك، والعنوان. واضح في كل المقاسات.'],
      versus: ['أنت ضده', 'جهة لكل واحد وخط بينهما، للتحديات والمراجعات.'],
    },
    shorts: 'وأيضًا كأغلفة لفيديوهات Shorts',
    shorts_text: 'الصورة نفسها والكلام نفسه بمقاس 9:16، حتى 2160 × 3840 بكسل.',
    arabic: 'عناوين عربية كأنها مرسومة باليد',
    arabic_text:
      'كثير من برامج التصميم تفسد الكتابة العربية: حروف مقطعة، أو سطر يبدأ من الجهة الخطأ، أو كلمة طويلة مضغوطة. في Framecut أحد عشر خطًا عربيًا، وكتابة من اليمين إلى اليسار، وتطويل للحروف كما يفعل الخطاط.',
    stretch: 'طوّل الكلمة',
    arabic_link: 'جرّب عنوانك بالخطوط الأحد عشر',
    check: 'شاهدها قبل أن يراها يوتيوب',
    check_text:
      'تظهر صورتك المصغرة بين فيديوهات أخرى على الهاتف والكمبيوتر والتلفاز. ويقيس Framecut ما يمكن قياسه: حجم الكلام، والتباين، ووجهك، والزاوية التي يكتب فيها يوتيوب مدة الفيديو. ولا يخترع نسبة نقر.',
    check_alt: 'صفحة الفحص في Framecut: الصورة المصغرة الجديدة بين خمسة فيديوهات أخرى في صفحة يوتيوب داكنة',
    save: 'كل صورك المصغرة محفوظة في متصفحك',
    save_text:
      'سجل مرتب حسب الأيام، ومشاريع لكل رحلة أو سلسلة، ونسخ سابقة من كل صورة مصغرة. كل ذلك يحفظه متصفحك على جهازك. وملف نسخة احتياطية واحد ينقله إلى جهاز آخر.',
    save_alt: 'صفحة صوري المصغرة في Framecut وفيها تسع صور لفلوقات سفر مرتبة حسب اليوم والمشروع',
    how: 'كيف تصمم صورة مصغرة ليوتيوب',
    steps: [
      ['أضف صورتك.', 'الأفضل صورة وجهك فيها كبير وواضح. نقرة واحدة تقصك من الخلفية.'],
      ['اكتب سطرين قصيرين.', 'سطر صغير وكلمة كبيرة. من كلمتين إلى أربع كلمات تبقى مقروءة على الهاتف.'],
      ['اختر تصميمًا وغيّره كما تريد.', 'حرّك النص، وغيّر اللون، وأضف علمًا أو إيموجي أو خريطة.'],
      ['افحصها وهي صغيرة ثم صدّرها.', 'احفظها بصيغة PNG أو JPG بمقاس 1280 × 720 أو 3840 × 2160 وارفعها في YouTube Studio.'],
    ],
    faq: 'أسئلة شائعة',
    questions: [
      ['هل Framecut مجاني؟', 'نعم. لا حساب ولا علامة مائية ولا حد لعدد الصور التي تصدّرها.'],
      [
        'هل تُرفع صوري إلى الإنترنت؟',
        'لا. المحرر وقص الخلفية يعملان داخل متصفحك، وليس في هذا الموقع مكان يستقبل الصور. وفي الصفحة أيضًا قاعدة تمنع متصفحك من إرسال أي شيء إلى عنوان آخر. نحن نعدّ الزيارات فقط، بدون ملفات تعريف الارتباط.',
      ],
      [
        'هل يغيّر الذكاء الاصطناعي وجهي؟',
        'لا. الذكاء الاصطناعي يحدد فقط أي جزء من الصورة هو أنت حتى تُزال الخلفية. وجهك لا يُعاد توليده أبدًا.',
      ],
      [
        'ما مقاس الصورة المصغرة؟',
        'أنت تختار: 1280 × 720 أو 1920 × 1080 أو 3840 × 2160 بكسل للفيديوهات، وحتى 2160 × 3840 لفيديوهات Shorts. <a href="/ar/youtube-thumbnail-size/">كل مقاسات الصورة المصغرة ليوتيوب</a>',
      ],
      [
        'أين تُحفظ صوري المصغرة؟',
        'في المتصفح الذي تستخدمه الآن. مسح بياناته يحذفها، فاحفظ نسخة احتياطية من وقت لآخر. ومتصفح Safari يحذف بيانات المواقع التي لم تفتحها منذ أسبوع، إلا إذا أضفت Framecut إلى الشاشة الرئيسية أو إلى Dock.',
      ],
      ['هل المحرر بالعربية؟', 'العناوين والخطوط واتجاه الكتابة نعم. أما أزرار المحرر فهي بالإنجليزية حاليًا.'],
      ['هل يعمل على الهاتف؟', 'نعم، المحرر يناسب شاشة الهاتف. لكن قص الخلفية يأخذ وقتًا أطول مما يأخذه على الكمبيوتر.'],
      [
        'هل يخبرني كم نقرة سأحصل عليها؟',
        'لا، ولا أحد خارج يوتيوب يستطيع قياس ذلك قبل النشر. يوتيوب نفسه يختبر حتى ثلاث صور مصغرة للفيديو الواحد، وFramecut يصنع لك هذه الثلاث.',
      ],
    ],
    last: 'الفيديو القادم يحتاج صورة مصغرة',
  },
  size: {
    title: 'مقاس الصورة المصغرة يوتيوب 2026: البكسل والحجم وShorts | Framecut',
    desc: 'مقاس الصورة المصغرة ليوتيوب: 3840 × 2160 بكسل بنسبة 16:9 وحتى 50 ميغابايت. وغلاف Shorts بمقاس 2160 × 3840. مع الأجزاء التي يغطيها يوتيوب وأداة مجانية.',
    h1: 'مقاس الصورة المصغرة ليوتيوب: كل الأرقام التي تحتاجها',
    lead: 'المقاس المناسب للصورة المصغرة في يوتيوب هو <strong>3840 × 2160 بكسل</strong> بنسبة 16:9، بصيغة JPG أو PNG وبحجم لا يتجاوز 50 ميغابايت. أما غلاف Shorts فمقاسه <strong>2160 × 3840 بكسل</strong> بنسبة 9:16.',
    body: `
<table><caption>مقاسات الصور المصغرة المخصصة حسب <a href="https://support.google.com/youtube/answer/72431?hl=ar">مساعدة YouTube</a></caption>
<thead><tr><th scope="col">النوع</th><th scope="col">أفضل مقاس</th><th scope="col">النسبة</th><th scope="col">أصغر مقاس</th><th scope="col">الملف</th></tr></thead>
<tbody>
<tr><th scope="row">فيديو</th><td>3840 × 2160</td><td>16:9</td><td>عرض 640 بكسل</td><td>JPG أو PNG حتى 50 ميغابايت</td></tr>
<tr><th scope="row">Shorts</th><td>2160 × 3840</td><td>9:16</td><td>ارتفاع 640 بكسل</td><td>JPG أو PNG حتى 50 ميغابايت على الكمبيوتر</td></tr>
<tr><th scope="row">قائمة بودكاست</th><td>أكبر مقاس لديك</td><td>1:1</td><td></td><td>حتى 50 ميغابايت على الكمبيوتر و10 في التطبيق</td></tr>
</tbody></table>
<p>حتى ترفع صورة مصغرة من تصميمك يجب أن يكون حسابك موثّقًا برقم الهاتف. وهناك أيضًا حد يومي لعدد الصور يختلف من قناة إلى أخرى.</p>
<h2>هل ما زال مقاس 1280 × 720 كافيًا؟</h2>
<p>نعم. هو أكبر بكثير من الحد الأدنى، ومعظم الأدوات تصدّر به. المقاس الأكبر يفيد على شاشة التلفاز حيث تظهر الصورة كبيرة. إذا كانت صورتك من كاميرا جيدة أو هاتف حديث فصدّرها بمقاس 3840 × 2160. وإذا كانت الصورة صغيرة أصلًا فالتكبير لا يضيف تفاصيل.</p>
<p>هناك حالة يهم فيها المقاس: عندما <a href="https://support.google.com/youtube/answer/13861714?hl=ar">تختبر عدة صور مصغرة</a> للفيديو نفسه وتكون إحداها أصغر من 1280 × 720، يعرضها يوتيوب كلها بدقة 480p.</p>
<h2>الزاوية التي يغطيها يوتيوب</h2>
<p>يكتب يوتيوب مدة الفيديو في الزاوية السفلية اليمنى. لا تضع فيها كلامًا ولا وجهًا ولا علمًا. في Framecut يُظهر لك زر "Video length" هذا المكان أثناء العمل.</p>
{corner}
<h2>كيف يراها الناس فعلًا</h2>
<p>أنت تصممها كبيرة، ومعظم الناس يرونها صغيرة. هذه مقاسات حقيقية: الأولى قريبة مما يعرضه الهاتف، والثانية قريبة من القائمة بجانب فيديو آخر. إذا لم تستطع قراءة كلمة في الصورة الصغيرة فكبّرها أو احذفها.</p>
{small}
<h2>الفيديوهات العمودية</h2>
<p>إذا وضعت صورة مصغرة بنسبة 16:9 لفيديو عمودي، يستبدلها يوتيوب في الصفحة الرئيسية وصفحتي الاستكشاف والاشتراكات بصورة تلقائية بنسبة 4:5. الأفضل أن تصنع غلافًا بنسبة 9:16.</p>
<h2>حجم الملف كبير جدًا</h2>
<ul>
<li>صدّر بصيغة JPG بدل PNG. بالكاد ترى فرقًا في الصور الفوتوغرافية، والملف أصغر بمرات كثيرة.</li>
<li>اكتفِ بمقاس 1920 × 1080 إذا لم تكن صورتك أكبر من ذلك.</li>
</ul>
<h2>اصنع صورة بالمقاس الصحيح</h2>
<p><a href="{app}">افتح المحرر</a>، وأضف صورتك وسطرين، ثم اختر المقاس بجانب زر "Export PNG". ستجد 3840 × 2160 و1920 × 1080 و1280 × 720، ومثلها لأغلفة Shorts. الأداة مجانية وصورتك لا تُرفع إلى أي مكان.</p>`,
    corner_alt: 'صورة مصغرة ليوتيوب وعليها علامة في الزاوية السفلية اليمنى حيث تظهر مدة الفيديو',
    corner: 'المربع الأخضر هو الزاوية التي يجب أن تبقى فارغة.',
    small_alt: 'الصورة المصغرة نفسها بعرض 360 بكسل',
    tiny_alt: 'الصورة المصغرة نفسها بعرض 168 بكسل',
    phone: 'عرض 360 بكسل',
    side: 'عرض 168 بكسل',
  },
  travel: {
    title: 'صور مصغرة لفلوقات السفر: 8 أفكار ونتائج دراسة | Framecut',
    desc: 'راجعنا 252 صورة مصغرة من 21 قناة يوتيوب كبيرة. فقط 15% من صور قنوات السفر والفلوقات فيها كلام. إليك ثماني أفكار لصورتك المصغرة القادمة.',
    h1: 'صور مصغرة لفلوقات السفر: ماذا تفعل القنوات الكبيرة، وثماني أفكار لك',
    lead: 'قبل أن نبني Framecut راجعنا أحدث 252 صورة مصغرة من 21 قناة يوتيوب كبيرة وعددنا ما فيها. هذه هي النتائج، ومعها ثمانية تصاميم مبنية عليها.',
    body: `
<h2>ماذا وجدنا</h2>
<dl class="facts">
<div><dt>39%</dt><dd>من كل الصور المصغرة فيها كلام.</dd></div>
<div><dt>15%</dt><dd>فقط فيها كلام في قنوات السفر والفلوقات التسع.</dd></div>
<div><dt>35%</dt><dd>من ارتفاع الصورة هو تقريبًا حجم أكبر وجه فيها.</dd></div>
</dl>
<p>القاعدة وراء معظمها بسيطة: شخص واحد، ومكان واحد، وسطر قصير على الأكثر. قمنا بالعد بالعين في ديسمبر 2026. هذا يوضح ما تفعله هذه القنوات، ولا يثبت أنه سبب المشاهدات.</p>
<h2>ثماني أفكار لرحلتك القادمة</h2>
{ideas}
<h2>خمسة أشياء تفحصها قبل الرفع</h2>
<ol>
<li>وجهك كبير وينظر إلى الكاميرا، أو إلى الشيء الذي يدور حوله الفيديو.</li>
<li>هناك مكان واحد يعرفه الناس في ثانية.</li>
<li>الكلام يقول شيئًا لا يقوله عنوان الفيديو.</li>
<li>الزاوية السفلية اليمنى فارغة، لأن <a href="/ar/youtube-thumbnail-size/">يوتيوب يكتب فيها مدة الفيديو</a>.</li>
<li>تستطيع قراءتها حتى لو كانت بحجم طابع بريد.</li>
</ol>
<h2>اختبر ولا تخمّن</h2>
<p>يستطيع يوتيوب مقارنة حتى ثلاث صور مصغرة للفيديو الواحد ويخبرك أيها يُبقي الناس يشاهدون. اجعلها مختلفة فعلًا: وجه آخر أو مكان آخر أو فكرة أخرى. ثلاث نسخ من الصورة نفسها لا تعلّمك شيئًا.</p>
<p><a href="{app}">افتح المحرر</a>، وأضف صورة من رحلتك، وستمتلئ بها كل هذه التصاميم.</p>`,
    ideas: [
      [
        'quiet',
        'بدون أي كلام',
        'أنت والمكان وعلم صغير. هذا هو المعتاد في قنوات السفر التي راجعناها. يحتاج صورة قوية وعنوان فيديو جيدًا.',
      ],
      [
        'vlog',
        'سطر صغير وكلمة كبيرة',
        'الكلمة الكبيرة هي المكان، والسطر الصغير لليوم أو الإحساس. الأصفر يبقى واضحًا فوق السماء الزرقاء والحجر وشوارع الليل.',
      ],
      ['behind', 'اسم المكان خلف رأسك', 'تقف الحروف بينك وبين الشارع. يناسب الأسماء القصيرة: إيطاليا، فاس، طوكيو.'],
      ['map', 'أين في العالم', 'مناسب لأول فيديو في الرحلة، وللحدود، وللبلدان التي لا يعرف الناس مكانها.'],
      ['split', 'الرخيص ضد الغالي', 'صورتان وسعران. السؤال واضح بدون جملة.'],
      ['point', 'انظر إلى هذا', 'دائرة حمراء حول تفصيل غريب. استخدمها فقط إذا كان هناك شيء يستحق.'],
      ['huge', 'أنت صغير والمكان ضخم', 'للجبال والصحارى والساحات. التقط الصورة من بعيد مع ظهور جسمك كاملًا.'],
      ['object', 'الشيء الذي وجدته', 'طعام أو تذكرة أو فاتورة أو غرفة. الشيء يحكي القصة ووجهك يعطي ردة الفعل.'],
    ],
  },
  fonts: {
    title: 'خطوط عربية للصور المصغرة في يوتيوب: جرّب 11 خطًا | Framecut',
    desc: 'اكتب عنوانك مرة واحدة وشاهده بأحد عشر خطًا عربيًا مجانيًا على صورة مصغرة حقيقية. مع نصائح عن النقاط والتطويل وما يبقى مقروءًا على الهاتف.',
    h1: 'خطوط عربية للصور المصغرة: جرّب عنوانك بأحد عشر خطًا',
    lead: 'اكتب كلامك هنا، وستتغير كل الصور أثناء الكتابة. الخطوط الأحد عشر كلها مجانية، حتى للفيديوهات التي تكسب منها المال.',
    word: 'إيطاليا',
    line: 'أول نهار ف',
    use: 'استخدم هذا الكلام في المحرر',
    list: {
      Changa: ['Changa', 'مستقيم ومتماسك. مناسب للسطر الصغير لأن الكلمات القصيرة تبقى واضحة.'],
      Lalezar: ['Lalezar', 'ثقيل ومستدير وقوي مثل ملصقات الأفلام القديمة. اختيارنا الأول للكلمة الكبيرة.'],
      Alexandria: ['Alexandria', 'عريض وحديث. يحتاج كلمة قصيرة.'],
      Cairo: ['Cairo', 'الأكثر شهرة. هادئ ومناسب للشرح وأدلة السفر.'],
      Readex: ['Readex Pro', 'أشكال مفتوحة ونقاط واضحة. سهل القراءة وهو صغير جدًا.'],
      Tajawal: ['Tajawal', 'منخفض وضيق، فيتسع لسطر أطول.'],
      Baloo: ['Baloo Bhaijaan 2', 'ناعم وودود، لفلوقات الطعام والعائلة.'],
      RubikAr: ['Rubik', 'مربع بزوايا مستديرة. جميل بجانب الحروف اللاتينية.'],
      Marhey: ['Marhey', 'مرح وقريب من خط اليد.'],
      Kufi: ['Noto Kufi Arabic', 'هندسي على طريقة الخط الكوفي. قوي للتاريخ والعمارة.'],
      Almarai: ['Almarai', 'نظيف وبسيط لشكل هادئ.'],
    },
    body: `
<h2>ما الذي يجعل العنوان العربي مقروءًا</h2>
<ul>
<li><strong>اختر أثقل وزن.</strong> الخطوط الرفيعة تختفي عندما تصبح الصورة بحجم طابع بريد.</li>
<li><strong>انتبه للنقاط.</strong> هي التي تفرّق بين ب وت وث. إذا التصقت النقاط بالحروف في الحجم الصغير فاختر خطًا آخر.</li>
<li><strong>لا تضف مسافات بين الحروف أبدًا.</strong> الحروف العربية متصلة والمسافات تقطعها. إذا أردت كلمة أطول فطوّل الوصلة بين الحروف.</li>
<li><strong>لا تضغط الكلمة.</strong> الكلمة العريضة تحتاج حجمًا أصغر أو خطًا أضيق، لا أن تُضغط من الجانبين.</li>
<li><strong>استخدم حجمين.</strong> سطر صغير وكلمة كبيرة. إذا تساوى الحجمان فلن يعرف أحد من أين يبدأ.</li>
</ul>
<h2>تطويل الكلمة</h2>
<p>للعربية طريقتها في ملء السطر: تطول الوصلة بين حرفين متصلين، وتسمى الكشيدة أو التطويل. في Framecut يقوم خيار "Stretch the letters" بذلك بدلًا منك، ولا يفصل أبدًا بين حرفين يجب أن يبقيا معًا مثل لا.</p>
<h2>هل هذه الخطوط مجانية فعلًا؟</h2>
<p>نعم. كلها منشورة برخصة SIL Open Font License التي تسمح بالاستخدام التجاري. تجدها في <a href="https://fonts.google.com/?subset=arabic">Google Fonts</a>، وهي موجودة داخل المحرر. ويمكنك أيضًا إضافة ملف خط خاص بك.</p>
<p>اقرأ أيضًا: <a href="/ar/youtube-thumbnail-size/">مقاس الصورة المصغرة الصحيح</a>، أو <a href="/ar/travel-vlog-thumbnails/">ثماني أفكار لفلوقات السفر</a>.</p>`,
  },
};
export const WORDS = { en, ar };
