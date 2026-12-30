// Everything the website says, in English and Arabic. The French texts are in words-fr.mjs. The keys are the same in all three, so no page can miss a translation.
// A guide body is plain HTML. {app} is the address of the editor and {img} the folder with the pictures in that language.
import fr from './words-fr.mjs';

export const PATHS = {
  home: '',
  templates: 'youtube-thumbnail-templates/',
  backgrounds: 'youtube-thumbnail-backgrounds/',
  shorts: 'shorts-thumbnail-maker/',
  preview: 'youtube-thumbnail-preview/',
  resize: 'youtube-thumbnail-resizer/',
  size: 'youtube-thumbnail-size/',
  copy: 'copy-thumbnail-layout/',
  offline: 'offline-thumbnail-maker/',
  travel: 'travel-vlog-thumbnails/',
  fonts: 'arabic-thumbnail-fonts/',
};
export const PAGES = Object.keys(PATHS);

const en = {
  lang: 'en',
  dir: 'ltr',
  locale: 'en_US',
  self: 'English',
  open: 'Open the editor',
  go_on: 'Continue your thumbnail',
  skip: 'Skip to the text',
  menu: { templates: 'Templates', backgrounds: 'Backgrounds', shorts: 'Shorts', preview: 'Preview', size: 'Sizes' },
  names: {
    home: 'YouTube thumbnail maker',
    templates: 'YouTube thumbnail templates',
    backgrounds: 'YouTube thumbnail backgrounds',
    shorts: 'Shorts thumbnail maker',
    preview: 'YouTube thumbnail preview and tester',
    resize: 'YouTube thumbnail resizer',
    size: 'YouTube thumbnail size',
    copy: 'Copy a thumbnail layout',
    offline: 'Offline thumbnail maker',
    travel: 'Travel vlog thumbnails',
    fonts: 'Arabic fonts for thumbnails',
  },
  guides: 'Tools and guides',
  source: 'Source code',
  by: 'Made by <a href="https://iliasrais.com/">Ilias Rais</a>.',
  about: 'Framecut is a free online thumbnail maker for people who film themselves. It is not connected to YouTube or Google.',
  credits: 'Photos: ',
  credits_more: 'and all others',
  credits_end: ', CC BY 2.0, with titles and cutouts added. The people and many of the places were made with AI.',
  checked: 'Checked in December 2026',
  home: {
    title: 'YouTube Thumbnail Maker Online: Free, No Sign Up | Framecut',
    desc: 'Free online thumbnail maker and generator. Add your photo, write two lines and get 32 thumbnails you can edit. No login, no watermark, nothing is uploaded.',
    h1: 'Free YouTube thumbnail maker that keeps your real face',
    lead: 'Add one photo of you and write two short lines. This online thumbnail generator fills 32 designs with them. Pick one and change whatever you want. No sign up, no login, no watermark.',
    demo: 'Try your title',
    small: 'Small line',
    big: 'Big word',
    a: 'FIRST DAY IN',
    b: 'ITALY',
    ep: 'PART 1',
    make: 'Make this thumbnail',
    alt: 'YouTube thumbnail of a travel vlogger with a straw hat in front of the colourful houses of Burano, Italy',
    wall: 'One photo, fifteen thumbnails',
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
      day: ['Day counter', 'The day in the corner and you in the middle of it. Only the number changes in the next episode.'],
      change: ['Before and after', 'You at the start and you at the end, with an arrow between them.'],
      note: ['Little note', 'A normal photo with one strange detail, one handwritten word and an arrow.'],
      quote: ['The interview', 'A dark studio, a face and one sentence with the key words marked.'],
      idea: ['One calm thought', 'One object in the dark and a quiet line of text with a red stroke.'],
      review: ['Star rating', 'One star out of five and your face. For hotels, food and places.'],
      alert: ['Phone message', 'A message lands on the screen and your face reacts.'],
      search: ['The question', 'The question your viewers type themselves, in a search bar over your head.'],
      news: ['Breaking news', 'Your photo as a live report, with a red tag and a headline.'],
      poster: ['Wanted', 'You on an old poster with a price on your head.'],
      levels: ['Three levels', 'Cheap, normal, crazy: three photos and three prices.'],
      photos: ['Photo album', 'Three photos on the table and a title by hand.'],
      dark: ['The documentary', 'The place in one dark color and you in front of it, as you are.'],
      flags: ['Two countries', 'Two flags and you between them.'],
      route: ['The journey', 'Where you started, where you are going, and the line between them.'],
      bill: ['The bill', 'The receipt with the total, and your face when you saw it.'],
      ban: ['Without it', 'The thing you gave up, crossed out.'],
    },
    stories: 'And seventeen that tell another story',
    stories_text:
      'A day counter, a journey on the map, a receipt, breaking news. Each one shows a sample until you add your own photo and words.',
    all: 'See all YouTube thumbnail templates',
    shorts: 'And as covers for Shorts',
    shorts_text: 'The same photo and words in 9:16, up to 2160 × 3840 pixels.',
    shorts_link: 'Open the Shorts thumbnail maker',
    real: 'A thumbnail generator that does not invent your face',
    real_text: [
      'Most AI thumbnail generators draw a new picture from a sentence. That is fast, but the person on it only looks a bit like you, and the letters often come out wrong.',
      'Framecut works the other way around. It takes your real photo and cuts you out. Then it builds everything around you: the title, the place, the flag, the map and the emoji. You get 32 thumbnails at once, and all of them are made of parts you can move and change.',
    ],
    copy: 'Saw a thumbnail you like? Copy its layout',
    copy_text:
      'Drop a screenshot of it into Framecut. It reads where the person, the words and the emoji are, how big they are, which colors they have and where the light comes from. Then it builds the same arrangement with your own photo and your own words. Nothing of the other picture ends up in yours.',
    copy_alt:
      'Copy a layout in Framecut: the found person, title and emoji in a thumbnail, and the same arrangement with another person and other words',
    copy_link: 'How copying a layout works',
    moods: 'One click, another mood',
    moods_text:
      'Golden hour, cinema, night, neon, or everything gray except you. Eleven moods change the light and the color of the place, while your skin stays natural. You see all of them on your own thumbnail before you choose.',
    moods_alt: 'The same YouTube thumbnail in four moods: golden hour, only the person in color, night and red',
    arabic: 'Arabic titles that look drawn',
    arabic_text:
      'Most editors break Arabic: letters come apart, the line runs the wrong way, or a long word is squeezed. Framecut has thirteen Arabic fonts, writes from right to left, and stretches the joining stroke the way a calligrapher would.',
    stretch: 'Stretch the word',
    arabic_link: 'Try your title in all thirteen fonts',
    check: 'See it before YouTube does',
    check_text:
      'Your thumbnail appears between other videos on a phone, a computer and a TV. Framecut measures what can be measured: the size of the words, the contrast, your face, and the corner where YouTube prints the video length. It does not invent a click score.',
    check_link: 'Preview a thumbnail you already have',
    check_alt: 'Check page of Framecut: the new thumbnail between five other videos on a dark YouTube page',
    save: 'Every thumbnail you made, kept in your browser',
    save_text:
      'A history by day, projects for each trip or series, and earlier versions of every thumbnail. All of it is saved by your own browser on your own computer. One backup file moves it to another one.',
    save_alt: 'My thumbnails page of Framecut with nine travel thumbnails, sorted by day and by project',
    how: 'How to make a YouTube thumbnail online',
    steps: [
      ['Add your photo.', 'A picture where your face is big and sharp works best. One click cuts you out of the background.'],
      ['Write two short lines.', 'A small line and one big word. Two to four words can still be read on a phone.'],
      ['Pick a design and change it.', 'Move the text, change the color, add a flag, an emoji or a map.'],
      ['Check it small, then export.', 'Save it as PNG or JPG in 1280 × 720 or 3840 × 2160 and upload it in YouTube Studio.'],
    ],
    faq: 'Questions',
    questions: [
      [
        'Is this thumbnail maker really free, without login?',
        'Yes. There is no account, no trial, no watermark and no limit on how many thumbnails you export. You open the editor and start.',
      ],
      [
        'Do I have to install something?',
        'No. It works online in Chrome, Edge, Firefox and Safari. If you like to work without internet, open it once, export a thumbnail, and from then on it also works offline. <a href="{offline}">More about the offline thumbnail maker</a>',
      ],
      [
        'Are my photos uploaded?',
        'No. The editor and the cutout run inside your browser, and this website has no place that receives photos. The page also carries a rule that stops your browser from sending anything to another address. We only count visits and measure how fast the pages load, without cookies.',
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
    more: 'More free thumbnail tools and guides',
    more_text: {
      templates: '32 templates, sorted by the kind of video they fit. One click opens them in the editor.',
      backgrounds: 'Twelve kinds in nine colors, in 4K. Take one, or stand in front of it right away.',
      shorts: 'Covers in 9:16 for YouTube Shorts, and how to put them on your Short.',
      preview: 'Look at any thumbnail on a phone, a computer and a TV before you publish it.',
      resize: 'Any picture in the exact size for YouTube. You decide which part stays.',
      size: 'Pixels, megabytes and shapes for videos, Shorts and podcasts.',
      copy: 'A screenshot of a thumbnail you like becomes a layout for your own photo.',
      offline: 'Without internet and without an account, in the browser or as one file. Open source.',
      travel: 'Eight ideas, and what 252 thumbnails of big channels have in common.',
      fonts: 'Type your title and compare thirteen free Arabic fonts.',
    },
    last: 'Your next video needs a thumbnail',
  },
  templates: {
    title: 'YouTube Thumbnail Templates: 32 Free and Editable | Framecut',
    desc: '32 free YouTube thumbnail templates for vlogs, travel, food, challenges and reviews. Click one, add your photo and words, and export. No sign up.',
    h1: 'YouTube thumbnail templates, free and fully editable',
    lead: '32 templates for vlogs, travel, food, challenges and reviews. Click one and it opens in the editor. It is made of normal layers, so you can move, change or delete every part. No sign up and no watermark.',
    use: 'Use this template',
    groups: [
      [
        'Templates with a big title',
        'Two to four words, one of them huge. They work for almost every video, and they are the easiest to read on a phone.',
        {
          vlog: 'Daily vlogs, first days, arrivals. Use a photo where you hold the camera and leave one side open for the title.',
          line: 'Series with many parts. The title sits at the bottom, so your face and the place stay free.',
          behind:
            'One short word such as a city or a feeling. Your head covers a bit of it, and that makes the picture look deep.',
          studio: 'Talks, lists and lessons, when there is no place to show. The plain colour stands out between busy photos.',
          quote: 'Podcasts, interviews and honest talks. The marked words are the ones people remember.',
          idea: 'Essays and explainers. One object and few words look calm between loud pictures, and that is why it gets seen.',
        },
      ],
      [
        'Templates that show the place',
        'For travel, where the place does half of the work. The best photos have one thing that people recognise.',
        {
          arrive: 'The first video in a new country. You are cut out and stand in front, the flag tells the rest.',
          map: 'Road trips, borders and countries people cannot find. The map is real, and you choose the country.',
          quiet: 'A photo that is strong enough alone. Most travel channels we counted do it this way, without any words.',
          huge: 'Mountains, deserts, towers. You are small, so the place looks enormous.',
          route: 'Road trips, trains and long walks. Choose where you started and where you end, and the line is drawn for you.',
          photos: 'Weekly vlogs and trips with many places, when one photo is not enough.',
        },
      ],
      [
        'Templates that make people curious',
        'They show that there is something to find out. Use them only when the video really answers it.',
        {
          point: 'A detail that people would miss. The circle and the arrow show it, and the video explains it.',
          hidden: 'A price, a face or a dish that you do not want to give away yet.',
          object: 'Food, a ticket, a strange thing from a market. The object gets its own picture next to your face.',
          message: 'A quote, a warning or a message you got. The words stand in a chat bubble.',
          note: 'A photo with one thing that does not fit. The word raises the question, the video answers it.',
          search: 'Videos that answer one question. Write it the way people type it.',
        },
      ],
      [
        'Templates that tell a story',
        'The picture looks like something people already know: a report, a receipt, a poster. So they get it at once.',
        {
          news: 'A storm, a strike, a big day in your street. Your photo becomes the live picture.',
          dark: 'Documentaries and serious topics. The red place behind you says that this is not a holiday video.',
          alert: 'Bank balances, bad news, a job offer. Write what the message says and choose the emoji.',
          bill: 'Expensive dinners, repairs, taxis. The total is the biggest thing on the receipt.',
          review: 'The worst hotel, the best street food. Set how many stars are filled.',
          poster: 'Pranks, hide and seek, stories about a friend. Your photo turns brown like on old paper.',
        },
      ],
      [
        'Templates for comparisons and numbers',
        'Two sides or one number. The question is clear before anybody reads the title.',
        {
          split: 'Cheap against expensive, old against new, one city against another. Each side has its own photo.',
          versus: 'Challenges and reviews. You are on one side, the opponent is on the other.',
          number: 'Budgets, days and limits. The number is the biggest thing on the picture.',
          levels: 'The same thing for three prices: hotels, burgers, flights. Each price has its own photo.',
          change: 'Training, learning a language, renovating a room. Add a photo from the first day and one from the last.',
          day: 'Series that run for days. People see at once how far you are.',
          flags: 'Prices, food and habits in two countries. Choose both flags from a list.',
          ban: 'Thirty days without a phone, sugar or a car. Add a photo of the thing and it is crossed out for you.',
        },
      ],
    ],
    body: `
<h2>How to use a template</h2>
<ol>
<li>Click a template. It opens in the editor, filled with a sample person.</li>
<li>Add your own photo. The template puts you in the place of the sample and cuts out the background when the design needs it.</li>
<li>Write your words. English, Arabic and other languages work, also from right to left.</li>
<li>Export as PNG or JPG in 1280 × 720 or 3840 × 2160 pixels.</li>
</ol>
<h2>Make your own template</h2>
<p>Changed a design until it looks like your channel? Press "Save as my template" in the editor. Your next video starts from it, with the same fonts, colors and positions. That is how a channel gets a look that people know.</p>
<h2>Do the templates also work for Shorts?</h2>
<p>Yes. All of them also exist in the tall 9:16 format. See the <a href="{shorts}">Shorts thumbnail maker</a>. No photo of a place at hand? Take one of the <a href="{backgrounds}">free thumbnail backgrounds</a>. And before you upload, look at your thumbnail in the <a href="{preview}">YouTube thumbnail preview</a>.</p>`,
  },
  backgrounds: {
    title: 'YouTube Thumbnail Backgrounds: Free, 4K, Any Color | Framecut',
    desc: 'Free YouTube thumbnail backgrounds in nine colors: sunburst, neon, versus, spotlight, stripes and more. Download in 3840 × 2160 or for Shorts. No sign up.',
    h1: 'Free YouTube thumbnail backgrounds',
    lead: 'Pick a background, choose the color and where you stand, and download it in 4K. Or put yourself in front of it right away. No sign up, no watermark, and free for videos you earn money with.',
    color: 'Color',
    colors: {
      red: 'Red',
      orange: 'Orange',
      yellow: 'Yellow',
      green: 'Green',
      teal: 'Turquoise',
      blue: 'Blue',
      purple: 'Purple',
      pink: 'Pink',
      black: 'Black',
    },
    spot: 'You stand',
    spots: { left: 'Left', middle: 'Middle', right: 'Right' },
    size: 'Size',
    file: 'File',
    save: 'Download the background',
    use: 'Put me in front of it',
    again: 'Draw another one',
    alt: 'YouTube thumbnail background',
    pick: 'Twelve kinds of background',
    pick_text: 'Click one and it opens above, where you change the color and the size.',
    styles: {
      rays: ['Sunburst', 'All eyes go to the middle. For big news, prices and challenges.'],
      versus: ['Versus', 'Two colors and a bolt between them. For one thing against another.'],
      spotlight: ['Spotlight', 'Dark around you, bright behind your head. For stories and serious talks.'],
      speed: ['Speed lines', 'Straight out of a comic. For shock, speed and a loud face.'],
      horizon: ['Neon horizon', 'A big sun over a glowing floor. For games, music and night drives.'],
      dots: ['Comic dots', 'Loud and flat. Good under one huge word.'],
      tubes: ['Neon tubes', 'A studio wall with light in two colors. For podcasts and gaming.'],
      paper: ['Paper layers', 'Soft shadows between the layers. For crafts, kids and explainers.'],
      chart: ['Chart', 'A line that climbs, or falls when you choose red. For money and growth.'],
      stripes: ['Stripes', 'Calm and modern. For lists, lessons and news.'],
      space: ['Space', 'A planet, stars and a cloud of color. For science and big questions.'],
      lights: ['Soft lights', 'Blurred lights, like a street at night. For food, evenings and talks.'],
    },
    two: 'Above: two backgrounds from this page. Below: the same two with a person and a title.',
    two_alt: 'Two free YouTube thumbnail backgrounds, and the finished thumbnails made with them',
    body: `
<h2>From a background to a thumbnail</h2>
<ol>
<li>Choose where you stand. The light of the background moves behind your head, and the other side stays calm for the title.</li>
<li>Press "Put me in front of it". The editor opens with this background in every design that shows a place.</li>
<li>Add your photo. You are cut out of it, and your face stays as it is.</li>
<li>Write two to four words and export.</li>
</ol>
{two}
<h2>Which color should it be?</h2>
<ul>
<li><strong>One you are not wearing.</strong> A red shirt disappears in front of red. Blue behind a warm skin tone nearly always works.</li>
<li><strong>One that the others do not use.</strong> Search for your topic on YouTube. If the first ten thumbnails are blue, take orange.</li>
<li><strong>The same one for a series.</strong> People recognise the next episode by the color before they read the number.</li>
</ul>
<h2>A drawn background or a real place?</h2>
<p>If your video happens somewhere, show that place. On the <a href="{travel}">travel channels we counted</a>, one person and one place is the normal thumbnail. A drawn background is for videos without a place: talks, lists, lessons, games, money and challenges. It is also the quick way out when your room is all you have behind you.</p>
<h2>Which size do you need?</h2>
<p>3840 × 2160 is what YouTube recommends for videos, and 2160 × 3840 for Shorts. Every background is drawn again for the size you choose and not pulled larger, so the edges stay sharp. All numbers are on the page about <a href="{size}">YouTube thumbnail size</a>. For a picture you already have, there is the <a href="{resize}">thumbnail resizer</a>.</p>
<h2>May I use them for free?</h2>
<p>Yes, in every thumbnail and every video, also when you earn money with it, and you do not have to name us. These are not stock photos and not AI pictures. A small program on this page draws them on your own device, and "Draw another one" gives you an arrangement that nobody else has.</p>
<h2>Need more than a background?</h2>
<p>Start with one of the <a href="{templates}">32 thumbnail templates</a>, or open the <a href="{home}">free YouTube thumbnail maker</a> with your own photo.</p>`,
  },
  shorts: {
    title: 'YouTube Shorts Thumbnail Maker: Free 9:16 Covers | Framecut',
    desc: 'Make a YouTube Shorts thumbnail from your photo and two lines of text. Tall 9:16 designs, up to 2160 × 3840 pixels, free, no sign up and no watermark.',
    h1: 'YouTube Shorts thumbnail maker for 9:16 covers',
    lead: 'Make a cover for your Short from your own photo and two lines of text. The designs are built for the tall format, and you export up to 2160 × 3840 pixels, the size YouTube recommends.',
    go: 'Make a Shorts cover',
    alt: 'YouTube Shorts thumbnail',
    ids: ['arrive', 'behind', 'map', 'number', 'point', 'studio', 'vlog', 'quiet'],
    pick: 'Eight designs to start from',
    body: `
<h2>YouTube Shorts thumbnail size</h2>
<p>YouTube recommends 2160 × 3840 pixels in the shape 9:16, as a JPG or PNG. The height has to be at least 640 pixels, and on a computer the file can have up to 50 MB. Your account must be verified before you can upload your own. You find the numbers for normal videos on the page about <a href="{size}">YouTube thumbnail size</a>.</p>
<h2>How to put the thumbnail on your Short</h2>
<ol>
<li>Open YouTube Studio on a computer and choose Content, then Shorts.</li>
<li>Open the Short you want to change.</li>
<li>Under "Thumbnail", press "Upload file" and choose your cover.</li>
<li>Press Save. It can take some time until everybody sees the new picture.</li>
</ol>
<p>These steps are from <a href="https://support.google.com/youtube/answer/72431">YouTube Help</a>, December 2026.</p>
<h2>What works on a tall cover</h2>
<ul>
<li><strong>Put yourself in the middle.</strong> A tall picture has no free side. The title goes above or below you.</li>
<li><strong>Use fewer words.</strong> On your channel page the covers stand side by side and are small. Two or three words are enough.</li>
<li><strong>Keep the edges free.</strong> Phones round the corners, and some places cut a bit off at the top and the bottom.</li>
<li><strong>Do not reuse the wide thumbnail.</strong> If a vertical video has a 16:9 picture, YouTube puts an automatic 4:5 picture in its place on many pages.</li>
</ul>
<h2>The same cover for Reels and TikTok</h2>
<p>Instagram Reels and TikTok also use 9:16 covers, so you can upload the same file there. Instagram shows only the middle part in your profile, so keep the title away from the very top and bottom.</p>
<h2>From one photo to both formats</h2>
<p>In the editor you switch between "Video 16:9" and "Short 9:16". Your photo and your words stay, and every design is built again for the other shape. Start with the <a href="{home}">YouTube thumbnail maker</a> or look at <a href="{templates}">all templates</a>.</p>`,
  },
  preview: {
    title: 'YouTube Thumbnail Preview and Tester: Phone, PC, TV | Framecut',
    desc: 'Free YouTube thumbnail tester. Choose a picture and see it between other videos on a phone, a computer and a TV, light and dark. Nothing is uploaded.',
    h1: 'YouTube thumbnail preview and tester',
    lead: 'Choose your thumbnail and look at it between other videos on a phone, a computer and a TV, light and dark, in the size people really see. The picture stays on your device and is not uploaded.',
    choose: 'Choose a thumbnail',
    drop: 'or drop it here',
    again: 'Choose another one',
    name: 'Video title',
    sample: 'My first day in Italy and I already got lost',
    channel: 'Your channel, 2 hours ago',
    others: 'Another channel, 1 day ago',
    screen: 'Screen',
    screens: { phone: 'Phone', desktop: 'Computer', side: 'Suggested', tv: 'TV' },
    theme: 'Theme',
    themes: { dark: 'Dark', light: 'Light' },
    mine: 'Your thumbnail',
    fix: 'Make a better one in the editor',
    say: {
      ready: 'Ready to upload',
      look: 'Look at this first',
      size: '{w} × {h} pixels, {mb} MB, {type}.',
      shape: 'The shape is not 16:9, so YouTube cuts it or adds bars.',
      tall: 'This is a tall picture. It fits Shorts, not normal videos.',
      small: 'It is narrower than 640 pixels, the smallest size YouTube takes.',
      soft: 'It is smaller than 1280 × 720. It can look soft on a TV.',
      heavy: 'It is larger than 50 MB, the limit on a computer.',
      type: 'YouTube takes JPG and PNG here. Export it again in one of them.',
      bad: 'This file is not a picture that the browser can open.',
    },
    near: [
      ['spice', 'Street food nobody talks about', '21:15'],
      ['oia', 'Is Santorini worth it?', '10:22'],
      ['rome', 'Rome at five in the morning', '6:48'],
      ['camel', 'My biggest travel mistake', '17:09'],
      ['place', '24 ساعة ف بروكسيل', '8:03'],
      ['dunes', 'نعسنا ليلة ف وسط الصحراء', '14:30'],
      ['casa', 'نهار كامل ف كازا', '33:41'],
    ],
    body: `
<h2>What to look for</h2>
<ul>
<li><strong>Do your eyes land on it?</strong> Look away, look back, and notice which picture you see first. If it is not yours, make the face or the main word bigger.</li>
<li><strong>Can you read it under "Suggested"?</strong> That is the smallest place. Words you cannot read there can go.</li>
<li><strong>Is the corner free?</strong> YouTube prints the length of the video in the bottom right corner. Nothing important should be under it.</li>
<li><strong>Does it say more than the title?</strong> People see both together. If the thumbnail repeats the title, use the space for something else.</li>
<li><strong>Does it work in light and dark?</strong> A dark picture without an edge disappears on the dark page.</li>
</ul>
<h2>Preview first, test later</h2>
<p>A preview shows what people will see. It cannot tell you how many of them will click, and no tool can. When the video is online, YouTube can <a href="https://support.google.com/youtube/answer/13861714">compare up to three thumbnails</a> with real viewers and keep the one that makes people watch longer.</p>
<h2>Something looks wrong?</h2>
<p>If the title is too small or your face disappears, build it again in a minute: open the <a href="{home}">free YouTube thumbnail maker</a>, add your photo, and pick one of the <a href="{templates}">templates</a>. If only the size is wrong, put it right with the <a href="{resize}">thumbnail resizer</a>.</p>`,
  },
  resize: {
    title: 'YouTube Thumbnail Resizer: 1280 × 720, 4K, Shorts | Framecut',
    desc: 'Resize any picture for YouTube in your browser: 3840 × 2160, 1920 × 1080, 1280 × 720 or a Shorts cover. You choose what stays. Free, nothing is uploaded.',
    h1: 'YouTube thumbnail resizer',
    lead: 'Choose any picture and save it in the exact size of a YouTube thumbnail. You decide which part stays. The picture never leaves your device.',
    choose: 'Choose a picture',
    drop: 'or drop it here',
    again: 'Another picture',
    hint: 'Drag the picture to choose which part stays. The arrow keys work too.',
    video: 'Video',
    shorts: 'Shorts',
    fit: 'Shape',
    fits: { fill: 'Cut to fill', all: 'Show everything' },
    file: 'File',
    files: { jpg: 'JPG', png: 'PNG', small: 'JPG under 2 MB' },
    save: 'Save the picture',
    say: {
      ready: 'Ready: {W} × {H} pixels, {mb} MB.',
      soft: 'Your picture is only {w} × {h} pixels. A larger size does not add detail to it.',
      heavy: 'This is more than 50 MB, the limit of YouTube. Choose JPG.',
      bad: 'This file is not a picture that the browser can open.',
    },
    body: `
<h2>Which size should you choose?</h2>
<ul>
<li><strong>3840 × 2160</strong> is what YouTube recommends for videos. Choose it when the photo comes from a camera or a new phone.</li>
<li><strong>1920 × 1080</strong> fits screenshots and frames from a Full HD video.</li>
<li><strong>1280 × 720</strong> is still fine for YouTube, and many other websites ask for exactly this size.</li>
<li><strong>2160 × 3840</strong> is for the cover of a Short.</li>
</ul>
<p>All numbers and their source are on the page about <a href="{size}">YouTube thumbnail size</a>.</p>
<h2>Cut it, or show everything?</h2>
<p>"Cut to fill" uses the whole frame. Drag the picture until your face is where it should be, and keep the bottom right corner free, because YouTube prints the length of the video there.</p>
<p>"Show everything" keeps the whole picture and puts a soft copy of it behind. That helps with a tall photo or a screenshot that must not lose its edges. The face gets smaller that way, so cut it when a face is the main thing.</p>
<h2>How heavy may the file be?</h2>
<p>YouTube takes thumbnails of <a href="https://support.google.com/youtube/answer/72431">up to 50 MB</a>. For a long time it was 2 MB, and other websites often still ask for that. "JPG under 2 MB" lowers the quality only as far as it has to. PNG keeps every pixel, but with a photo the file gets many times heavier.</p>
<h2>Why a thumbnail looks blurry</h2>
<ul>
<li>The photo is small. No resizer can bring back detail that is not there.</li>
<li>It was sent with a chat app, which makes photos smaller. Take the original from the phone or the camera.</li>
<li>It is a screenshot of a video that was playing in low quality.</li>
</ul>
<h2>The right size is only the start</h2>
<p>A photo with the right number of pixels is not a thumbnail yet. Add a title, cut yourself out and pick a design in the <a href="{home}">free YouTube thumbnail maker</a>. Then see it between other videos in the <a href="{preview}">thumbnail preview</a>.</p>`,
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
<h2>Vertical thumbnail size</h2>
<p>A vertical thumbnail for a Short is 2160 × 3840 pixels, or 1080 × 1920 if your photo is not larger, always in the shape 9:16. You make one in the <a href="{shorts}">Shorts thumbnail maker</a>.</p>
<p>If you give a vertical video a 16:9 thumbnail, YouTube replaces it on the home, explore and subscription pages with an automatic 4:5 picture. Make a 9:16 cover instead.</p>
<h2>The file is too big</h2>
<ul>
<li>Export as JPG in place of PNG. With photos you will hardly see a difference, and the file is many times smaller.</li>
<li>Stay at 1920 × 1080 if your photo is not larger than that anyway.</li>
<li>Or let the <a href="{resize}">thumbnail resizer</a> do it: it cuts any picture to the right size and can keep the file under 2 MB.</li>
</ul>
<h2>How to put the thumbnail on your video</h2>
<ol>
<li>Open YouTube Studio, choose Content and open your video.</li>
<li>Under "Thumbnail", press "Upload file" and choose your picture.</li>
<li>Press Save. It can take some time until everybody sees the new picture.</li>
</ol>
<h2>Make one in the right size</h2>
<p><a href="{app}">Open the editor</a>, add your photo and two lines, and choose the size next to "Export PNG". It offers 3840 × 2160, 1920 × 1080 and 1280 × 720, and the same for Shorts covers. It is free and your photo is not uploaded.</p>`,
    corner_alt: 'A YouTube thumbnail with the bottom right corner marked, where the length of the video is printed',
    corner: 'The green box marks the corner to keep free.',
    small_alt: 'The same YouTube thumbnail at 360 pixels wide',
    tiny_alt: 'The same YouTube thumbnail at 168 pixels wide',
    phone: '360 pixels wide',
    side: '168 pixels wide',
  },
  copy: {
    title: 'Copy a YouTube Thumbnail Layout With Your Own Photo | Framecut',
    desc: 'Saw a thumbnail you like? Drop in a screenshot and get the same layout with your own photo and your own words. Free, no sign up, nothing is uploaded.',
    h1: 'Copy a YouTube thumbnail layout, with your own photo',
    lead: 'Drop in a screenshot of a thumbnail you like. Framecut reads where the person, the words and the emoji are, and builds the same arrangement with your photo and your words.',
    go: 'Copy a layout',
    two: 'Above: two layouts somebody liked. Below: both of them with another photo.',
    two_alt: 'Two YouTube thumbnails, and under each one the same layout with another person and other words',
    body: `
<h2>How it works</h2>
<ol>
<li>Make a screenshot of the thumbnail, or save the picture.</li>
<li>Open <a href="/app/#do=copy">Copy a layout</a> and drop it in. You can also paste it.</li>
<li>Look at the boxes: one for the person, one for the title, one for a small second line, one for the emoji. If something was read wrong, drag the box or pull its corner.</li>
<li>Press "Use this layout". Your photo and your words are in it, and every part is a normal layer that you can change.</li>
</ol>
{two}
<h2>What it takes, and what it leaves</h2>
<table class="pair">
<thead><tr><th scope="col">It takes</th><th scope="col">It leaves</th></tr></thead>
<tbody>
<tr><td>Where the person is and how big</td><td>The person and the photo</td></tr>
<tr><td>Where the title is, how big, on how many lines</td><td>The words</td></tr>
<tr><td>The colors of the letters, and if they stand on a box</td><td>Logos and drawings</td></tr>
<tr><td>Which emoji there is, its place and size</td><td>Stickers and arrows</td></tr>
<tr><td>Light or dark, colored light from the left or right, a photo or a plain color behind</td><td>Everything else in the picture</td></tr>
</tbody></table>
<h2>When it is difficult</h2>
<p>It looks for one person, one emoji and up to two pieces of text. A picture with three people, ten small words or handwriting is hard to read, and then you move the boxes yourself. That takes a few seconds, and you see the result next to it while you drag.</p>
<h2>Is that allowed?</h2>
<p>An arrangement such as "face on the right, two big words on the left" is shared by thousands of channels. The photo, the drawings and the logo of another channel are not yours, and Framecut does not put them into your picture.</p>
<p>Do not copy a whole channel. YouTube <a href="https://support.google.com/youtube/answer/2801947">does not allow</a> channels that take over the profile picture, the banner or the colors of another one so that people mix them up. This is how we read the rule. It is not legal advice.</p>
<h2>Learn from it, do not repeat it</h2>
<ul>
<li><strong>Look outside your topic.</strong> A layout from a cooking channel can be new for travel videos.</li>
<li><strong>Ask why it works.</strong> Is it the big face, the one word, the empty space? Keep that, and change the rest.</li>
<li><strong>Make three.</strong> YouTube can test up to three thumbnails for one video. Three different layouts teach you more than three colors.</li>
</ul>
<h2>No example at hand?</h2>
<p>Start with one of the <a href="{templates}">32 templates</a>, or read <a href="{travel}">what big travel channels do</a>. When you are done, look at your thumbnail in the <a href="{preview}">preview</a>.</p>`,
  },
  offline: {
    title: 'Offline Thumbnail Maker: Free, Open Source, No Login | Framecut',
    desc: 'A thumbnail maker that works without internet and without an account. Use it in the browser or keep it as one file. Open source, and your photos stay with you.',
    h1: 'Offline thumbnail maker, free and open source',
    lead: 'Make YouTube thumbnails on a plane, in a tent or behind a slow hotel connection. Framecut runs in your browser, needs no account, and your photos never leave your device.',
    body: `
<h2>Two ways to work without internet</h2>
<h3>In the browser</h3>
<p><a href="{app}">Open the editor</a> once and export one thumbnail. Now your browser has everything it needs. The next time, the same address opens without a connection. You can also install it from the menu of the browser, so it gets its own icon.</p>
<h3>As one file</h3>
<p>Download <a href="https://github.com/artfull-boy/framecut/releases/latest">Framecut.html from GitHub</a>. It is one file of about 80 MB. Put it on your computer or on a USB stick and open it with Chrome, Edge, Firefox or Safari. There is nothing to install. The file comes with every release, so the website can be a little newer.</p>
<h2>What works offline</h2>
<p>All of it: cutting you out of the photo, the 32 templates, Arabic and Latin fonts, emoji, flags, the world map, your earlier thumbnails, and the export up to 3840 × 2160 pixels. You only need a connection to open the website for the first time, and to upload the finished thumbnail to YouTube.</p>
<h2>No account. So where are my thumbnails?</h2>
<p>In your browser, on your own device, with a history by day and projects for each series. If you clear the data of the browser, they are gone, so save a backup file now and then. The same file moves your work to another computer.</p>
{saved}
<h2>Check it yourself</h2>
<p>Turn off the Wi-Fi, add a photo and export. It works, because nothing has to be sent. The page also carries a rule that makes the browser refuse connections to other addresses. The website counts visits and measures how fast it loads, without cookies. The downloaded file does not even do that.</p>
<h2>Open source</h2>
<p>The <a href="https://github.com/artfull-boy/framecut">whole code is on GitHub</a> under the AGPL 3.0 licence. You can read it, change it and use it for free. If you publish a changed version, also as a website, you have to publish your changes too. Fonts, emoji, photos and the models for the cutout have licences of their own, and <a href="https://github.com/artfull-boy/framecut/blob/main/THIRD-PARTY.md">this list</a> names them.</p>
<h2>AI that does not draw</h2>
<p>Framecut uses AI for one job: it decides which pixels of your photo are you, so the background can go. It runs on your device. It does not draw faces, hands or letters, so you look like you.</p>
<h2>When something else fits better</h2>
<p>If several people have to work on one design at the same time, or you need a large library of stock photos, an online service with accounts is the better choice. Framecut is for one person with their own photos who wants a good thumbnail quickly.</p>
<p>Go on with the <a href="{templates}">templates</a>, the <a href="{shorts}">Shorts thumbnail maker</a> or the <a href="{resize}">resizer</a>.</p>`,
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
<h2>Show the way on a map</h2>
<p>A map answers "where is that?" before anybody asks. For one country, use <a href="/app/#t=map">On the map</a>: the country is filled with color and the flag stands beside you. For a road trip or a flight, use <a href="/app/#t=route">The journey</a>: choose where you started and where you end, and the line is drawn for you. Leave out the names of cities, nobody can read them on a phone.</p>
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
    title: 'Arabic Fonts for YouTube Thumbnails: Try 13 Free | Framecut',
    desc: 'Write your title once and see it in thirteen free Arabic fonts, on a real thumbnail. With advice on dots, stretching letters and what stays readable on a phone.',
    h1: 'Arabic fonts for YouTube thumbnails: try your title in thirteen of them',
    lead: 'Write your own words below. Every picture changes while you type. All thirteen fonts are free, also for videos you earn money with.',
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
      Naskh: ['Noto Naskh Arabic', 'The letters of books. Serious and calm, for essays and documentaries.'],
      Playpen: ['Playpen Sans Arabic', 'Real handwriting. For a note on a photo or a title that feels personal.'],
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
<p>Yes. All thirteen are published under the SIL Open Font License, which allows commercial use. You find them on <a href="https://fonts.google.com/?subset=arabic">Google Fonts</a>, and they are already inside the editor. You can also add a font file of your own.</p>
<p>Next: <a href="/youtube-thumbnail-size/">the right size for a thumbnail</a>, or <a href="/travel-vlog-thumbnails/">eight ideas for travel vlogs</a>.</p>`,
  },
};

const ar = {
  lang: 'ar',
  dir: 'rtl',
  locale: 'ar_AR',
  self: 'العربية',
  open: 'افتح المحرر',
  go_on: 'أكمل صورتك المصغرة',
  skip: 'انتقل إلى النص',
  menu: { templates: 'قوالب', backgrounds: 'خلفيات', shorts: 'أغلفة Shorts', preview: 'معاينة', size: 'المقاسات' },
  names: {
    home: 'صانع ثمنيل يوتيوب',
    templates: 'قوالب ثمنيل يوتيوب',
    backgrounds: 'خلفيات ثمنيل يوتيوب',
    shorts: 'صورة مصغرة لفيديوهات Shorts',
    preview: 'معاينة الثمنيل قبل النشر',
    resize: 'تغيير حجم الصورة المصغرة',
    size: 'مقاس ثمنيل يوتيوب',
    copy: 'انسخ ترتيب ثمنيل أعجبك',
    offline: 'برنامج ثمنيل بدون إنترنت',
    travel: 'صور مصغرة لفلوقات السفر',
    fonts: 'خطوط عربية للثمنيل',
  },
  guides: 'أدوات وأدلة',
  source: 'الكود المصدري',
  by: 'من تطوير <a href="https://iliasrais.com/" hreflang="en">Ilias Rais</a>.',
  about: 'Framecut صانع صور مصغرة (ثمنيل) مجاني على الإنترنت لمن يصوّرون أنفسهم. لا علاقة له بشركة YouTube أو Google.',
  credits: 'الصور: ',
  credits_more: 'وكل الصور الأخرى',
  credits_end: '، برخصة CC BY 2.0 مع إضافة العناوين والقص. الأشخاص وكثير من الأماكن مصنوعة بالذكاء الاصطناعي.',
  checked: 'تمت المراجعة في ديسمبر 2026',
  home: {
    title: 'تصميم ثمنيل يوتيوب مجانًا اون لاين: صانع صور مصغرة | Framecut',
    desc: 'صانع ثمنيل يوتيوب مجاني: أضف صورتك واكتب سطرين واحصل على 32 صورة مصغرة قابلة للتعديل بخطوط عربية واضحة. بدون تسجيل وبدون علامة مائية وبدون رفع صورك.',
    h1: 'تصميم ثمنيل يوتيوب مجانًا وبوجهك الحقيقي',
    lead: 'أضف صورة واحدة لك واكتب سطرين قصيرين، فتحصل على 32 صورة مصغرة جاهزة للتعديل. اختر واحدة وغيّر فيها ما تريد. يعمل اون لاين، بدون تسجيل وبدون علامة مائية.',
    demo: 'جرّب عنوانك',
    small: 'السطر الصغير',
    big: 'الكلمة الكبيرة',
    a: 'أول نهار ف',
    b: 'إيطاليا',
    ep: 'الجزء الأول',
    make: 'اصنع هذه الصورة',
    alt: 'صورة مصغرة ليوتيوب لصانع فلوقات سفر بقبعة قش أمام بيوت بورانو الملونة في إيطاليا',
    wall: 'صورة واحدة وخمس عشرة صورة مصغرة',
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
      day: ['عدّاد الأيام', 'رقم اليوم في الزاوية وأنت في قلب التحدي. في الحلقة القادمة يتغير الرقم فقط.'],
      change: ['قبل وبعد', 'أنت في البداية وأنت في النهاية، وبينكما سهم.'],
      note: ['ملاحظة صغيرة', 'صورة عادية فيها تفصيل غريب، وكلمة واحدة بخط اليد، وسهم.'],
      quote: ['المقابلة', 'استوديو داكن ووجه وجملة واحدة، والكلمات المهمة عليها لون.'],
      idea: ['فكرة هادئة', 'شيء واحد في الظلام وسطر هادئ تحته خط أحمر.'],
      review: ['التقييم بالنجوم', 'نجمة واحدة من خمس ووجهك بجانبها. للفنادق والطعام والأماكن.'],
      alert: ['رسالة الهاتف', 'رسالة تظهر على الشاشة ووجهك يتفاعل معها.'],
      search: ['السؤال', 'السؤال الذي يكتبه مشاهدوك بأنفسهم، في خانة بحث فوق رأسك.'],
      news: ['خبر عاجل', 'صورتك كأنها تقرير مباشر، مع شريط أحمر وعنوان.'],
      poster: ['مطلوب', 'أنت على ملصق قديم وفوق رأسك مكافأة.'],
      levels: ['ثلاثة مستويات', 'رخيص وعادي ومجنون: ثلاث صور وثلاثة أسعار.'],
      photos: ['ألبوم الصور', 'ثلاث صور على الطاولة وعنوان بخط اليد.'],
      dark: ['الوثائقي', 'المكان بلون داكن واحد وأنت أمامه كما أنت.'],
      flags: ['بلدان', 'علمان وأنت بينهما.'],
      route: ['الرحلة', 'من أين بدأت وإلى أين تذهب، والخط بينهما.'],
      bill: ['الفاتورة', 'الوصل وفيه المجموع، ووجهك عندما رأيته.'],
      ban: ['بدونه', 'الشيء الذي تركته وعليه علامة المنع.'],
    },
    stories: 'وسبعة عشر تصميمًا لقصص أخرى',
    stories_text: 'عدّاد أيام، ورحلة على الخريطة، وفاتورة، وخبر عاجل. كل تصميم فيه مثال جاهز إلى أن تضيف صورتك وكلامك.',
    all: 'شاهد كل قوالب الصور المصغرة ليوتيوب',
    shorts: 'وأيضًا كأغلفة لفيديوهات Shorts',
    shorts_text: 'الصورة نفسها والكلام نفسه بمقاس 9:16، حتى 2160 × 3840 بكسل.',
    shorts_link: 'صمّم غلافًا لفيديو Shorts',
    real: 'أداة صور مصغرة لا تخترع لك وجهًا',
    real_text: [
      'معظم أدوات الذكاء الاصطناعي ترسم صورة جديدة من جملة تكتبها. هذا سريع، لكن الشخص في الصورة يشبهك قليلًا فقط، والحروف العربية تخرج غالبًا مكسورة.',
      'Framecut يعمل بالعكس. يأخذ صورتك الحقيقية ويقصك من الخلفية، ثم يبني كل شيء حولك: العنوان والمكان والعلم والخريطة والإيموجي. تحصل على 32 صورة مصغرة دفعة واحدة، وكلها من أجزاء يمكنك تحريكها وتغييرها.',
    ],
    copy: 'أعجبتك صورة مصغرة؟ انسخ ترتيبها',
    copy_text:
      'ضع لقطة شاشة منها في Framecut. يقرأ أين الشخص وأين الكلام وأين الإيموجي، وما حجمها وما ألوانها ومن أين يأتي الضوء، ثم يبني الترتيب نفسه بصورتك وكلامك. ولا ينتقل أي جزء من تلك الصورة إلى صورتك.',
    copy_alt: 'نسخ الترتيب في Framecut: الشخص والعنوان والإيموجي كما وُجدت في صورة مصغرة، والترتيب نفسه بشخص آخر وكلام آخر',
    copy_link: 'كيف يعمل نسخ الترتيب',
    moods: 'نقرة واحدة وأجواء أخرى',
    moods_text:
      'ساعة الغروب أو السينما أو الليل أو النيون، أو كل شيء رمادي إلا أنت. أحد عشر جوًا تغيّر ضوء المكان ولونه وتبقى بشرتك طبيعية. وتراها كلها على صورتك قبل أن تختار.',
    moods_alt: 'الصورة المصغرة نفسها بأربعة أجواء: الغروب والشخص وحده بالألوان والليل والأحمر',
    arabic: 'عناوين عربية كأنها مرسومة باليد',
    arabic_text:
      'كثير من برامج التصميم تفسد الكتابة العربية: حروف مقطعة، أو سطر يبدأ من الجهة الخطأ، أو كلمة طويلة مضغوطة. في Framecut ثلاثة عشر خطًا عربيًا، وكتابة من اليمين إلى اليسار، وتطويل للحروف كما يفعل الخطاط.',
    stretch: 'طوّل الكلمة',
    arabic_link: 'جرّب عنوانك بالخطوط الثلاثة عشر',
    check: 'شاهدها قبل أن يراها يوتيوب',
    check_text:
      'تظهر صورتك المصغرة بين فيديوهات أخرى على الهاتف والكمبيوتر والتلفاز. ويقيس Framecut ما يمكن قياسه: حجم الكلام، والتباين، ووجهك، والزاوية التي يكتب فيها يوتيوب مدة الفيديو. ولا يخترع نسبة نقر.',
    check_link: 'عاين صورة مصغرة جاهزة عندك',
    check_alt: 'صفحة الفحص في Framecut: الصورة المصغرة الجديدة بين خمسة فيديوهات أخرى في صفحة يوتيوب داكنة',
    save: 'كل صورك المصغرة محفوظة في متصفحك',
    save_text:
      'سجل مرتب حسب الأيام، ومشاريع لكل رحلة أو سلسلة، ونسخ سابقة من كل صورة مصغرة. كل ذلك يحفظه متصفحك على جهازك. وملف نسخة احتياطية واحد ينقله إلى جهاز آخر.',
    save_alt: 'صفحة صوري المصغرة في Framecut وفيها تسع صور لفلوقات سفر مرتبة حسب اليوم والمشروع',
    how: 'كيف تصمم ثمنيل يوتيوب اون لاين',
    steps: [
      ['أضف صورتك.', 'الأفضل صورة وجهك فيها كبير وواضح. نقرة واحدة تقصك من الخلفية.'],
      ['اكتب سطرين قصيرين.', 'سطر صغير وكلمة كبيرة. من كلمتين إلى أربع كلمات تبقى مقروءة على الهاتف.'],
      ['اختر تصميمًا وغيّره كما تريد.', 'حرّك النص، وغيّر اللون، وأضف علمًا أو إيموجي أو خريطة.'],
      ['افحصها وهي صغيرة ثم صدّرها.', 'احفظها بصيغة PNG أو JPG بمقاس 1280 × 720 أو 3840 × 2160 وارفعها في YouTube Studio.'],
    ],
    faq: 'أسئلة شائعة',
    questions: [
      [
        'ما هو الثمنيل؟',
        'الثمنيل أو الثامبنيل هو الصورة المصغرة التي يراها الناس قبل أن يفتحوا الفيديو. الكلمة من الإنجليزية thumbnail، أي ظفر الإبهام، لأن الصورة تظهر صغيرة جدًا. لهذا يحتاج الثمنيل وجهًا كبيرًا وكلمات قليلة.',
      ],
      [
        'هل صانع الثمنيل هذا مجاني فعلًا وبدون تسجيل؟',
        'نعم. لا حساب ولا فترة تجريبية ولا علامة مائية ولا حد لعدد الصور التي تصدّرها. تفتح المحرر وتبدأ.',
      ],
      [
        'هل أحتاج إلى تثبيت برنامج؟',
        'لا. يعمل اون لاين في Chrome وEdge وFirefox وSafari. وإذا أردت العمل بدون إنترنت فافتحه مرة واحدة وصدّر صورة، وبعدها يعمل بدون اتصال أيضًا. <a href="{offline}">المزيد عن العمل بدون إنترنت</a>',
      ],
      [
        'هل تُرفع صوري إلى الإنترنت؟',
        'لا. المحرر وقص الخلفية يعملان داخل متصفحك، وليس في هذا الموقع مكان يستقبل الصور. وفي الصفحة أيضًا قاعدة تمنع متصفحك من إرسال أي شيء إلى عنوان آخر. نحن نعدّ الزيارات ونقيس سرعة تحميل الصفحات فقط، بدون ملفات تعريف الارتباط.',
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
    more: 'أدوات وأدلة مجانية أخرى',
    more_text: {
      templates: '32 قالبًا مرتبة حسب نوع الفيديو. نقرة واحدة تفتحها في المحرر.',
      backgrounds: 'اثنا عشر نوعًا بتسعة ألوان وبدقة 4K. حمّل واحدة أو قف أمامها مباشرة.',
      shorts: 'أغلفة بمقاس 9:16 لفيديوهات YouTube Shorts، وكيف تضعها على الفيديو.',
      preview: 'شاهد أي صورة مصغرة على الهاتف والكمبيوتر والتلفاز قبل النشر.',
      resize: 'أي صورة بالمقاس الصحيح ليوتيوب، وأنت تختار الجزء الذي يبقى.',
      size: 'البكسل والميغابايت والنسب للفيديوهات وShorts والبودكاست.',
      copy: 'لقطة شاشة من ثمنيل أعجبك تصبح ترتيبًا لصورتك وكلامك.',
      offline: 'بدون إنترنت وبدون حساب، في المتصفح أو كملف واحد. مفتوح المصدر.',
      travel: 'ثماني أفكار، وما تشترك فيه 252 صورة مصغرة من قنوات كبيرة.',
      fonts: 'اكتب عنوانك وقارن بين ثلاثة عشر خطًا عربيًا مجانيًا.',
    },
    last: 'الفيديو القادم يحتاج ثمنيل',
  },
  templates: {
    title: 'قوالب ثمنيل يوتيوب: 32 صورة مصغرة جاهزة للتعديل | Framecut',
    desc: '32 قالب ثمنيل مجاني لصور يوتيوب المصغرة: فلوقات وسفر وطعام وتحديات ومراجعات. اختر قالبًا وأضف صورتك وكلامك ثم صدّرها. بدون تسجيل.',
    h1: 'قوالب ثمنيل يوتيوب: صور مصغرة جاهزة للتعديل',
    lead: '32 قالبًا للفلوقات والسفر والطعام والتحديات والمراجعات. انقر على أحدها فيُفتح في المحرر. القالب مكوّن من طبقات عادية، فتستطيع تحريك كل جزء أو تغييره أو حذفه. بدون تسجيل وبدون علامة مائية.',
    use: 'استخدم هذا القالب',
    groups: [
      [
        'قوالب بعنوان كبير',
        'من كلمتين إلى أربع كلمات، وواحدة منها ضخمة. تناسب كل الفيديوهات تقريبًا، وهي الأسهل قراءة على الهاتف.',
        {
          vlog: 'الفلوقات اليومية وأول يوم والوصول. استخدم صورة تحمل فيها الكاميرا واترك جهة فارغة للعنوان.',
          line: 'السلاسل ذات الأجزاء الكثيرة. العنوان في الأسفل، فيبقى وجهك والمكان ظاهرين.',
          behind: 'كلمة واحدة قصيرة مثل مدينة أو إحساس. رأسك يغطي جزءًا منها فتبدو الصورة عميقة.',
          studio: 'الأحاديث والقوائم والدروس، عندما لا يوجد مكان تعرضه. اللون السادة يبرز بين الصور المزدحمة.',
          quote: 'البودكاست والمقابلات والأحاديث الصريحة. الكلمات الملونة هي التي يتذكرها الناس.',
          idea: 'الفيديوهات التي تشرح فكرة. شيء واحد وكلمات قليلة تبدو هادئة بين الصور الصاخبة، ولهذا يراها الناس.',
        },
      ],
      [
        'قوالب تُظهر المكان',
        'للسفر، حيث يقوم المكان بنصف العمل. أفضل الصور فيها شيء واحد يعرفه الناس.',
        {
          arrive: 'أول فيديو في بلد جديد. أنت مقصوص من الخلفية وتقف في المقدمة، والعلم يكمل القصة.',
          map: 'رحلات الطريق والحدود والبلدان التي لا يعرف الناس مكانها. الخريطة حقيقية وأنت تختار البلد.',
          quiet: 'صورة قوية تكفي وحدها. معظم قنوات السفر التي راجعناها تفعل ذلك بدون أي كلام.',
          huge: 'الجبال والصحارى والأبراج. أنت صغير فيبدو المكان هائلًا.',
          route: 'رحلات السيارة والقطار والمشي الطويل. اختر من أين بدأت وأين تصل، والخط يُرسم وحده.',
          photos: 'فلوقات الأسبوع والرحلات ذات الأماكن الكثيرة، عندما لا تكفي صورة واحدة.',
        },
      ],
      [
        'قوالب تثير الفضول',
        'تقول للمشاهد إن هناك شيئًا سيكتشفه. استخدمها فقط إذا كان الفيديو يجيب فعلًا.',
        {
          point: 'تفصيل لا ينتبه له الناس. الدائرة والسهم يشيران إليه والفيديو يشرحه.',
          hidden: 'سعر أو وجه أو طبق لا تريد كشفه بعد.',
          object: 'طعام أو تذكرة أو شيء غريب من السوق. الشيء يأخذ صورته الخاصة بجانب وجهك.',
          message: 'اقتباس أو تحذير أو رسالة وصلتك. الكلام داخل فقاعة محادثة.',
          note: 'صورة فيها شيء واحد لا يناسب المكان. الكلمة تطرح السؤال والفيديو يجيب.',
          search: 'الفيديوهات التي تجيب عن سؤال واحد. اكتبه كما يكتبه الناس.',
        },
      ],
      [
        'قوالب تحكي قصة',
        'الصورة تشبه شيئًا يعرفه الناس: تقرير أو فاتورة أو ملصق، فيفهمونها فورًا.',
        {
          news: 'عاصفة أو إضراب أو يوم كبير في حيّك. صورتك تصبح اللقطة المباشرة.',
          dark: 'الوثائقيات والمواضيع الجدية. المكان الأحمر خلفك يقول إن هذا ليس فيديو عطلة.',
          alert: 'رصيد البنك أو خبر سيئ أو عرض عمل. اكتب نص الرسالة واختر الإيموجي.',
          bill: 'العشاء الغالي والتصليح والتاكسي. المجموع أكبر شيء على الوصل.',
          review: 'أسوأ فندق أو أفضل أكل شارع. حدد كم نجمة تكون ملونة.',
          poster: 'المقالب والغميضة وقصص الأصدقاء. صورتك تصبح بنية كأنها على ورق قديم.',
        },
      ],
      [
        'قوالب للمقارنات والأرقام',
        'جهتان أو رقم واحد. السؤال واضح قبل أن يقرأ أحد العنوان.',
        {
          split: 'الرخيص ضد الغالي، والقديم ضد الجديد، ومدينة ضد مدينة. لكل جهة صورتها.',
          versus: 'التحديات والمراجعات. أنت في جهة والخصم في الجهة الأخرى.',
          number: 'الميزانيات والأيام والحدود. الرقم أكبر شيء في الصورة.',
          levels: 'الشيء نفسه بثلاثة أسعار: فنادق أو برغر أو طيران. لكل سعر صورته.',
          change: 'الرياضة أو تعلم لغة أو تجديد غرفة. أضف صورة من أول يوم وصورة من آخر يوم.',
          day: 'السلاسل التي تمتد أيامًا. يرى الناس فورًا إلى أين وصلت.',
          flags: 'الأسعار والطعام والعادات في بلدين. اختر العلمين من القائمة.',
          ban: 'ثلاثون يومًا بلا هاتف أو سكر أو سيارة. أضف صورة الشيء فتوضع عليه علامة المنع.',
        },
      ],
    ],
    body: `
<h2>كيف تستخدم القالب</h2>
<ol>
<li>انقر على قالب فيُفتح في المحرر وفيه شخص كمثال.</li>
<li>أضف صورتك. يضعك القالب مكان المثال، ويقص الخلفية عندما يحتاج التصميم ذلك.</li>
<li>اكتب كلامك بالعربية أو الإنجليزية أو أي لغة أخرى.</li>
<li>صدّر الصورة بصيغة PNG أو JPG بمقاس 1280 × 720 أو 3840 × 2160 بكسل.</li>
</ol>
<h2>اصنع قالبك الخاص</h2>
<p>عدّلت تصميمًا حتى صار يشبه قناتك؟ اضغط "Save as my template" في المحرر. الفيديو القادم يبدأ منه، بالخطوط والألوان والأماكن نفسها. هكذا تحصل القناة على شكل يعرفه الناس.</p>
<h2>هل تعمل القوالب مع Shorts أيضًا؟</h2>
<p>نعم. كل القوالب موجودة أيضًا بالمقاس الطولي 9:16. شاهد صفحة <a href="{shorts}">الصور المصغرة لفيديوهات Shorts</a>. وقبل الرفع انظر إلى صورتك في <a href="{preview}">معاينة الصورة المصغرة</a>.</p>`,
  },
  backgrounds: {
    title: 'خلفيات صور مصغرة لليوتيوب مجانًا بدقة 4K | Framecut',
    desc: 'خلفيات ثمنيل يوتيوب مجانية بتسعة ألوان: أشعة ونيون وتحدٍّ وضوء مسرح وخطوط وغيرها. حمّلها بمقاس 3840 × 2160 أو لفيديوهات Shorts، بدون تسجيل وبدون علامة مائية.',
    h1: 'خلفيات صور مصغرة لليوتيوب مجانًا',
    lead: 'اختر خلفية ولونها والجهة التي تقف فيها، ثم حمّلها بدقة 4K. أو ضع نفسك أمامها مباشرة. بدون تسجيل وبدون علامة مائية، ومجانية أيضًا للفيديوهات التي تربح منها.',
    color: 'اللون',
    colors: {
      red: 'أحمر',
      orange: 'برتقالي',
      yellow: 'أصفر',
      green: 'أخضر',
      teal: 'فيروزي',
      blue: 'أزرق',
      purple: 'بنفسجي',
      pink: 'وردي',
      black: 'أسود',
    },
    spot: 'مكانك في الصورة',
    spots: { left: 'يسار', middle: 'وسط', right: 'يمين' },
    size: 'المقاس',
    file: 'الملف',
    save: 'حمّل الخلفية',
    use: 'ضعني أمامها',
    again: 'ارسم واحدة أخرى',
    alt: 'خلفية ثمنيل يوتيوب',
    pick: 'اثنا عشر نوعًا من الخلفيات',
    pick_text: 'انقر على واحدة فتظهر في الأعلى، وهناك تغيّر لونها ومقاسها.',
    styles: {
      rays: ['أشعة', 'كل العيون تذهب إلى الوسط. للأخبار الكبيرة والأسعار والتحديات.'],
      versus: ['تحدٍّ', 'لونان وبينهما برق. لمقارنة شيء بشيء.'],
      spotlight: ['ضوء المسرح', 'ظلام حولك وضوء خلف رأسك. للقصص والكلام الجاد.'],
      speed: ['خطوط السرعة', 'كأنها من قصة مصورة. للصدمة والسرعة والوجه المندهش.'],
      horizon: ['أفق النيون', 'شمس كبيرة فوق أرض مضيئة. للألعاب والموسيقى والقيادة ليلًا.'],
      dots: ['نقاط الكوميكس', 'قوية وبسيطة. مناسبة تحت كلمة واحدة ضخمة.'],
      tubes: ['أضواء النيون', 'جدار استوديو بضوء من لونين. للبودكاست والألعاب.'],
      paper: ['طبقات الورق', 'ظلال ناعمة بين الطبقات. للأشغال اليدوية والأطفال والشروحات.'],
      chart: ['رسم بياني', 'خط يصعد، وينزل إذا اخترت الأحمر. للمال والأرباح.'],
      stripes: ['خطوط مائلة', 'هادئة وحديثة. للقوائم والدروس والأخبار.'],
      space: ['الفضاء', 'كوكب ونجوم وسحابة ملونة. للعلوم والأسئلة الكبيرة.'],
      lights: ['أضواء ناعمة', 'أضواء ضبابية مثل شارع في الليل. للطعام والسهرات والأحاديث.'],
    },
    two: 'في الأعلى: خلفيتان من هذه الصفحة. في الأسفل: الخلفيتان نفسهما مع شخص وعنوان.',
    two_alt: 'خلفيتان مجانيتان لصور يوتيوب المصغرة، والثمنيل الجاهز المصنوع بكل واحدة منهما',
    body: `
<h2>من خلفية إلى ثمنيل</h2>
<ol>
<li>اختر الجهة التي تقف فيها. ينتقل ضوء الخلفية إلى ما وراء رأسك، وتبقى الجهة الأخرى هادئة للعنوان.</li>
<li>اضغط "ضعني أمامها". يُفتح المحرر وهذه الخلفية موجودة في كل تصميم فيه مكان.</li>
<li>أضف صورتك. تُقص من خلفيتها ويبقى وجهك كما هو.</li>
<li>اكتب من كلمتين إلى أربع كلمات ثم صدّر الصورة.</li>
</ol>
{two}
<h2>أي لون تختار؟</h2>
<ul>
<li><strong>لونًا لا تلبسه.</strong> القميص الأحمر يختفي أمام خلفية حمراء. والأزرق خلف الوجه ينجح في أغلب الأحيان.</li>
<li><strong>لونًا لا يستخدمه الآخرون.</strong> ابحث عن موضوعك في يوتيوب. إذا كانت أول عشر صور زرقاء فخذ البرتقالي.</li>
<li><strong>اللون نفسه لكل حلقات السلسلة.</strong> يعرف الناس الحلقة الجديدة من لونها قبل أن يقرؤوا رقمها.</li>
</ul>
<h2>خلفية مرسومة أم مكان حقيقي؟</h2>
<p>إذا كان الفيديو في مكان معروف فأظهر المكان. في <a href="{travel}">قنوات السفر التي أحصيناها</a> الصورة المعتادة هي شخص واحد ومكان واحد. أما الخلفية المرسومة فهي للفيديوهات التي لا مكان فيها: الأحاديث والقوائم والدروس والألعاب والمال والتحديات. وهي حل سريع أيضًا عندما لا يوجد خلفك إلا غرفتك.</p>
<h2>أي مقاس تحتاج؟</h2>
<p>ينصح يوتيوب بمقاس 3840 × 2160 للفيديوهات و2160 × 3840 لفيديوهات Shorts. كل خلفية تُرسم من جديد بالمقاس الذي تختاره ولا تُمطّ، فتبقى حوافها واضحة. كل الأرقام في صفحة <a href="{size}">مقاس ثمنيل يوتيوب</a>. وإذا كانت عندك صورة جاهزة فاستخدم <a href="{resize}">أداة تغيير حجم الصورة المصغرة</a>.</p>
<h2>هل استخدامها مجاني؟</h2>
<p>نعم، في كل ثمنيل وكل فيديو، حتى إذا كنت تربح منه، ولا يلزمك ذكر اسمنا. هذه ليست صورًا من مكتبة ولا صورًا بالذكاء الاصطناعي. برنامج صغير في هذه الصفحة يرسمها على جهازك، وزر "ارسم واحدة أخرى" يعطيك ترتيبًا لا يملكه غيرك.</p>
<h2>تحتاج أكثر من خلفية؟</h2>
<p>ابدأ بواحد من <a href="{templates}">32 قالب ثمنيل جاهز</a>، أو افتح <a href="{home}">صانع ثمنيل يوتيوب المجاني</a> بصورتك.</p>`,
  },
  shorts: {
    title: 'صورة مصغرة شورتس: تصميم ثمنيل Shorts بمقاس 9:16 | Framecut',
    desc: 'صمّم صورة مصغرة لفيديوهات يوتيوب شورتس من صورتك وسطرين من الكلام. تصاميم طولية 9:16 حتى 2160 × 3840 بكسل، مجانًا وبدون تسجيل وبدون علامة مائية.',
    h1: 'صورة مصغرة لفيديو شورتس: ثمنيل بمقاس 9:16',
    lead: 'اصنع غلافًا لفيديو Shorts من صورتك وسطرين من الكلام. التصاميم مبنية للشكل الطولي، وتصدّرها حتى 2160 × 3840 بكسل، وهو المقاس الذي ينصح به يوتيوب.',
    go: 'اصنع غلاف Shorts',
    alt: 'صورة مصغرة لفيديو Shorts',
    ids: ['arrive', 'behind', 'map', 'number', 'point', 'studio', 'vlog', 'quiet'],
    pick: 'ثمانية تصاميم تبدأ منها',
    body: `
<h2>ما مقاس الصورة المصغرة لفيديو شورتس؟</h2>
<p>ينصح يوتيوب بمقاس 2160 × 3840 بكسل بنسبة 9:16 وبصيغة JPG أو PNG. الارتفاع لا يقل عن 640 بكسل، والملف حتى 50 ميغابايت على الكمبيوتر. ويجب أن يكون حسابك موثّقًا حتى ترفع صورة من تصميمك. أرقام الفيديوهات العادية في صفحة <a href="{size}">مقاس الصورة المصغرة ليوتيوب</a>.</p>
<h2>كيف تضع الصورة على فيديو Shorts</h2>
<ol>
<li>افتح YouTube Studio على الكمبيوتر واختر المحتوى ثم Shorts.</li>
<li>افتح الفيديو الذي تريد تغييره.</li>
<li>في قسم الصورة المصغرة اضغط على رفع ملف واختر الغلاف.</li>
<li>اضغط حفظ. قد يمر بعض الوقت حتى يرى الجميع الصورة الجديدة.</li>
</ol>
<p>هذه الخطوات من <a href="https://support.google.com/youtube/answer/72431?hl=ar">مساعدة YouTube</a>، ديسمبر 2026.</p>
<h2>ما الذي ينجح في الغلاف الطولي</h2>
<ul>
<li><strong>ضع نفسك في الوسط.</strong> الصورة الطولية ليس فيها جهة فارغة. العنوان يكون فوقك أو تحتك.</li>
<li><strong>قلّل الكلام.</strong> في صفحة قناتك تقف الأغلفة جنبًا إلى جنب وهي صغيرة. كلمتان أو ثلاث تكفي.</li>
<li><strong>اترك الأطراف فارغة.</strong> الهواتف تدوّر الزوايا، وبعض الأماكن تقص قليلًا من الأعلى والأسفل.</li>
<li><strong>لا تستخدم الصورة العريضة.</strong> إذا كان لفيديو عمودي صورة بنسبة 16:9، يضع يوتيوب مكانها صورة تلقائية بنسبة 4:5 في صفحات كثيرة.</li>
</ul>
<h2>الغلاف نفسه لمنصتي Reels وTikTok</h2>
<p>يستخدم Instagram Reels وTikTok أيضًا أغلفة بنسبة 9:16، فيمكنك رفع الملف نفسه هناك. يعرض Instagram الجزء الأوسط فقط في ملفك الشخصي، فأبعد العنوان عن أعلى الصورة وأسفلها.</p>
<h2>من صورة واحدة إلى المقاسين</h2>
<p>في المحرر تنتقل بين "Video 16:9" و"Short 9:16". صورتك وكلامك يبقيان، وكل تصميم يُبنى من جديد للشكل الآخر. ابدأ من <a href="{home}">صانع الصور المصغرة ليوتيوب</a> أو شاهد <a href="{templates}">كل القوالب</a>.</p>`,
  },
  preview: {
    title: 'معاينة الصورة المصغرة يوتيوب: جرّب الثمنيل قبل نشره | Framecut',
    desc: 'معاينة مجانية للثمنيل: اختر صورتك وشاهدها بين فيديوهات أخرى على الهاتف والكمبيوتر والتلفاز، في الوضع الداكن والفاتح. صورتك لا تُرفع.',
    h1: 'معاينة الصورة المصغرة ليوتيوب: جرّب الثمنيل قبل نشره',
    lead: 'اختر صورتك المصغرة وشاهدها بين فيديوهات أخرى، في الوضع الداكن والفاتح، وبالحجم الذي يراه الناس فعلًا. تبقى الصورة على جهازك ولا تُرفع.',
    choose: 'اختر صورة مصغرة',
    drop: 'أو أفلتها هنا',
    again: 'اختر صورة أخرى',
    name: 'عنوان الفيديو',
    sample: 'أول نهار ليا ف إيطاليا وتلفت',
    channel: 'قناتك، قبل ساعتين',
    others: 'قناة أخرى، قبل يوم واحد',
    screen: 'الشاشة',
    screens: { phone: 'الهاتف', desktop: 'الكمبيوتر', side: 'المقترحة', tv: 'التلفاز' },
    theme: 'المظهر',
    themes: { dark: 'داكن', light: 'فاتح' },
    mine: 'صورتك المصغرة',
    fix: 'اصنع صورة أفضل في المحرر',
    say: {
      ready: 'جاهزة للرفع',
      look: 'انتبه لهذا أولًا',
      size: '{w} × {h} بكسل، {mb} ميغابايت، {type}.',
      shape: 'النسبة ليست 16:9، لذلك يقصها يوتيوب أو يضيف حوافًّا.',
      tall: 'هذه صورة طولية. تناسب Shorts وليس الفيديوهات العادية.',
      small: 'عرضها أقل من 640 بكسل، وهو أصغر مقاس يقبله يوتيوب.',
      soft: 'أصغر من 1280 × 720. قد لا تبدو حادة على التلفاز.',
      heavy: 'أكبر من 50 ميغابايت، وهو الحد على الكمبيوتر.',
      type: 'يقبل يوتيوب هنا JPG وPNG. صدّرها من جديد بإحدى الصيغتين.',
      bad: 'هذا الملف ليس صورة يستطيع المتصفح فتحها.',
    },
    near: [
      ['place', '24 ساعة ف بروكسيل', '8:03'],
      ['dunes', 'نعسنا ليلة ف وسط الصحراء', '14:30'],
      ['casa', 'نهار كامل ف كازا', '33:41'],
      ['oia', 'Is Santorini worth it?', '10:22'],
      ['spice', 'Street food nobody talks about', '21:15'],
      ['rome', 'Rome at five in the morning', '6:48'],
      ['camel', 'My biggest travel mistake', '17:09'],
    ],
    body: `
<h2>على ماذا تركز</h2>
<ul>
<li><strong>هل تقع عينك عليها؟</strong> انظر بعيدًا ثم عد وانتبه أي صورة رأيت أولًا. إذا لم تكن صورتك فكبّر الوجه أو الكلمة الرئيسية.</li>
<li><strong>هل تقرؤها في "المقترحة"؟</strong> هذا أصغر مكان. الكلام الذي لا يُقرأ هناك يمكن حذفه.</li>
<li><strong>هل الزاوية فارغة؟</strong> يكتب يوتيوب مدة الفيديو في الزاوية السفلية اليمنى. لا تترك تحتها شيئًا مهمًا.</li>
<li><strong>هل تقول أكثر من العنوان؟</strong> الناس يرون الاثنين معًا. إذا كررت الصورة العنوان فاستخدم المساحة لشيء آخر.</li>
<li><strong>هل تنجح في الوضعين الداكن والفاتح؟</strong> الصورة الداكنة بلا حدود تختفي في الصفحة الداكنة.</li>
</ul>
<h2>عاين أولًا ثم اختبر</h2>
<p>المعاينة تُظهر ما سيراه الناس. لا تستطيع أن تخبرك كم منهم سينقر، ولا توجد أداة تستطيع ذلك. بعد نشر الفيديو يمكن ليوتيوب أن <a href="https://support.google.com/youtube/answer/13861714?hl=ar">يقارن حتى ثلاث صور مصغرة</a> مع مشاهدين حقيقيين ويُبقي الصورة التي تجعل الناس يشاهدون مدة أطول.</p>
<h2>هناك شيء لا يعجبك؟</h2>
<p>إذا كان العنوان صغيرًا أو اختفى وجهك، فأعد بناءها في دقيقة: افتح <a href="{home}">صانع الصور المصغرة ليوتيوب</a>، وأضف صورتك، واختر أحد <a href="{templates}">القوالب</a>. وإذا كانت المشكلة في المقاس فقط فاستخدم <a href="{resize}">أداة تغيير الحجم</a>.</p>`,
  },
  resize: {
    title: 'تغيير حجم الصورة المصغرة ليوتيوب 1280 × 720 و4K | Framecut',
    desc: 'غيّر حجم أي صورة لتناسب يوتيوب داخل متصفحك: 3840 × 2160 أو 1920 × 1080 أو 1280 × 720 أو غلاف Shorts. أنت تختار ما يبقى. مجانًا وبدون رفع الصورة.',
    h1: 'تغيير حجم الصورة المصغرة ليوتيوب',
    lead: 'اختر أي صورة واحفظها بمقاس الثمنيل الصحيح في يوتيوب. أنت تقرر أي جزء يبقى. والصورة لا تغادر جهازك.',
    choose: 'اختر صورة',
    drop: 'أو أفلتها هنا',
    again: 'صورة أخرى',
    hint: 'اسحب الصورة لتختار الجزء الذي يبقى. أسهم لوحة المفاتيح تعمل أيضًا.',
    video: 'فيديو',
    shorts: 'Shorts',
    fit: 'الشكل',
    fits: { fill: 'قص لملء الإطار', all: 'إظهار الصورة كاملة' },
    file: 'الملف',
    files: { jpg: 'JPG', png: 'PNG', small: 'JPG أقل من 2 ميغابايت' },
    save: 'احفظ الصورة',
    say: {
      ready: 'جاهزة: {W} × {H} بكسل، {mb} ميغابايت.',
      soft: 'صورتك {w} × {h} بكسل فقط. المقاس الأكبر لا يضيف إليها تفاصيل.',
      heavy: 'الملف أكبر من 50 ميغابايت، وهو حد يوتيوب. اختر JPG.',
      bad: 'هذا الملف ليس صورة يستطيع المتصفح فتحها.',
    },
    body: `
<h2>أي مقاس تختار؟</h2>
<ul>
<li><strong>3840 × 2160</strong> هو المقاس الذي ينصح به يوتيوب للفيديوهات. اختره إذا كانت الصورة من كاميرا أو هاتف حديث.</li>
<li><strong>1920 × 1080</strong> يناسب لقطات الشاشة واللقطات المأخوذة من فيديو Full HD.</li>
<li><strong>1280 × 720</strong> ما زال كافيًا ليوتيوب، ومواقع كثيرة أخرى تطلب هذا المقاس بالضبط.</li>
<li><strong>2160 × 3840</strong> لغلاف فيديو Shorts.</li>
</ul>
<p>كل الأرقام ومصدرها في صفحة <a href="{size}">مقاس ثمنيل يوتيوب</a>.</p>
<h2>هل تقص الصورة أم تُظهرها كاملة؟</h2>
<p>خيار "قص لملء الإطار" يستخدم المساحة كلها. اسحب الصورة حتى يصبح وجهك في مكانه، واترك الزاوية السفلية اليمنى فارغة لأن يوتيوب يكتب فيها مدة الفيديو.</p>
<p>خيار "إظهار الصورة كاملة" لا يقص شيئًا، ويضع خلف الصورة نسخة ضبابية منها. هذا مفيد لصورة طولية أو لقطة شاشة لا تريد أن تفقد أطرافها. لكن الوجه يصبح أصغر، فاختر القص عندما يكون الوجه هو الأهم.</p>
<h2>كم يمكن أن يكون حجم الملف؟</h2>
<p>يقبل يوتيوب صورًا مصغرة <a href="https://support.google.com/youtube/answer/72431?hl=ar">حتى 50 ميغابايت</a>. كان الحد لسنوات 2 ميغابايت، ومواقع أخرى ما زالت تطلب ذلك. خيار "JPG أقل من 2 ميغابايت" يخفض الجودة بالقدر اللازم فقط. أما PNG فيحفظ كل بكسل، لكن ملف الصورة الفوتوغرافية يصبح أثقل بمرات كثيرة.</p>
<h2>لماذا تبدو الصورة المصغرة ضبابية؟</h2>
<ul>
<li>الصورة الأصلية صغيرة. لا توجد أداة تعيد تفاصيل غير موجودة.</li>
<li>أُرسلت الصورة عبر تطبيق محادثة، وهذه التطبيقات تصغّر الصور. خذ الأصل من الهاتف أو الكاميرا.</li>
<li>هي لقطة شاشة من فيديو كان يعمل بجودة منخفضة.</li>
</ul>
<h2>المقاس الصحيح هو البداية فقط</h2>
<p>صورة بعدد البكسلات الصحيح ليست ثمنيلًا بعد. أضف عنوانًا، وقص نفسك من الخلفية، واختر تصميمًا في <a href="{home}">صانع ثمنيل يوتيوب المجاني</a>. ثم شاهد النتيجة بين فيديوهات أخرى في <a href="{preview}">معاينة الصورة المصغرة</a>.</p>`,
  },
  size: {
    title: 'مقاس ثمنيل يوتيوب 2026: أبعاد الصورة المصغرة وShorts | Framecut',
    desc: 'مقاس الثمنيل في يوتيوب: 3840 × 2160 بكسل بنسبة 16:9 وحتى 50 ميغابايت. وغلاف Shorts بمقاس 2160 × 3840. مع الأجزاء التي يغطيها يوتيوب وأداة مجانية.',
    h1: 'مقاس ثمنيل يوتيوب: كل أبعاد الصورة المصغرة',
    lead: 'المقاس المناسب للصورة المصغرة (الثمنيل) في يوتيوب هو <strong>3840 × 2160 بكسل</strong> بنسبة 16:9، بصيغة JPG أو PNG وبحجم لا يتجاوز 50 ميغابايت. أما غلاف Shorts فمقاسه <strong>2160 × 3840 بكسل</strong> بنسبة 9:16.',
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
<li>أو اترك الأمر <a href="{resize}">لأداة تغيير الحجم</a>: تقص أي صورة بالمقاس الصحيح وتُبقي الملف أقل من 2 ميغابايت إذا أردت.</li>
</ul>
<h2>كيف تضع الصورة المصغرة على الفيديو</h2>
<ol>
<li>افتح YouTube Studio واختر المحتوى ثم افتح الفيديو.</li>
<li>في قسم الصورة المصغرة اضغط على رفع ملف واختر صورتك.</li>
<li>اضغط حفظ. قد يمر بعض الوقت حتى يرى الجميع الصورة الجديدة.</li>
</ol>
<h2>اصنع صورة بالمقاس الصحيح</h2>
<p><a href="{app}">افتح المحرر</a>، وأضف صورتك وسطرين، ثم اختر المقاس بجانب زر "Export PNG". ستجد 3840 × 2160 و1920 × 1080 و1280 × 720، ومثلها لأغلفة Shorts. الأداة مجانية وصورتك لا تُرفع إلى أي مكان.</p>`,
    corner_alt: 'صورة مصغرة ليوتيوب وعليها علامة في الزاوية السفلية اليمنى حيث تظهر مدة الفيديو',
    corner: 'المربع الأخضر هو الزاوية التي يجب أن تبقى فارغة.',
    small_alt: 'الصورة المصغرة نفسها بعرض 360 بكسل',
    tiny_alt: 'الصورة المصغرة نفسها بعرض 168 بكسل',
    phone: 'عرض 360 بكسل',
    side: 'عرض 168 بكسل',
  },
  copy: {
    title: 'انسخ ترتيب ثمنيل أعجبك بصورتك وكلامك مجانًا | Framecut',
    desc: 'أعجبك ثمنيل في يوتيوب؟ ضع لقطة شاشة منه واحصل على الترتيب نفسه بصورتك أنت وكلامك أنت. مجانًا وبدون تسجيل، ولا تُرفع أي صورة إلى الإنترنت.',
    h1: 'انسخ ترتيب ثمنيل أعجبك، بصورتك أنت',
    lead: 'ضع لقطة شاشة من صورة مصغرة أعجبتك. يقرأ Framecut أين الشخص وأين الكلام وأين الإيموجي، ثم يبني الترتيب نفسه بصورتك وكلامك.',
    go: 'انسخ ترتيبًا',
    two: 'في الأعلى ترتيبان أعجبا أحدًا، وفي الأسفل الترتيبان نفسهما بصورة أخرى.',
    two_alt: 'صورتان مصغرتان، وتحت كل واحدة الترتيب نفسه بشخص آخر وكلام آخر',
    body: `
<h2>كيف يعمل</h2>
<ol>
<li>خذ لقطة شاشة من الصورة المصغرة أو احفظها على جهازك.</li>
<li>افتح <a href="/app/#do=copy">نسخ الترتيب</a> وأفلت الصورة هناك. يمكنك لصقها أيضًا.</li>
<li>انظر إلى المربعات: واحد للشخص وواحد للعنوان وواحد للسطر الصغير وواحد للإيموجي. إذا قرأ شيئًا بشكل خاطئ فاسحب المربع أو شد زاويته.</li>
<li>اضغط "Use this layout". تجد فيه صورتك وكلامك، وكل جزء طبقة عادية تستطيع تغييرها.</li>
</ol>
{two}
<h2>ماذا يأخذ وماذا يترك</h2>
<table class="pair">
<thead><tr><th scope="col">يأخذ</th><th scope="col">يترك</th></tr></thead>
<tbody>
<tr><td>مكان الشخص وحجمه</td><td>الشخص والصورة</td></tr>
<tr><td>مكان العنوان وحجمه وعدد سطوره</td><td>الكلام</td></tr>
<tr><td>ألوان الحروف، وهل تقف على مربع ملون</td><td>الشعارات والرسومات</td></tr>
<tr><td>أي إيموجي فيها ومكانه وحجمه</td><td>الملصقات والأسهم</td></tr>
<tr><td>فاتح أم داكن، وضوء ملون من اليسار أو اليمين، وصورة في الخلفية أم لون سادة</td><td>كل شيء آخر في الصورة</td></tr>
</tbody></table>
<h2>متى يكون الأمر صعبًا</h2>
<p>يبحث عن شخص واحد وإيموجي واحد وعن نصين على الأكثر. صورة فيها ثلاثة أشخاص أو عشر كلمات صغيرة أو خط يد تصعب قراءتها، وعندها تحرّك المربعات بنفسك. يأخذ ذلك ثواني قليلة، وترى النتيجة بجانبها أثناء السحب.</p>
<h2>هل هذا مسموح؟</h2>
<p>ترتيب مثل "الوجه على اليمين وكلمتان كبيرتان على اليسار" تستخدمه آلاف القنوات. أما صورة القناة الأخرى ورسوماتها وشعارها فليست لك، وFramecut لا يضعها في صورتك.</p>
<p>لا تنسخ قناة كاملة. يوتيوب <a href="https://support.google.com/youtube/answer/2801947?hl=ar">لا يسمح</a> بقناة تأخذ صورة ملف قناة أخرى أو غلافها أو ألوانها حتى يخلط الناس بينهما. هكذا نفهم القاعدة، وهذه ليست استشارة قانونية.</p>
<h2>تعلّم منه ولا تكرره</h2>
<ul>
<li><strong>انظر خارج مجالك.</strong> ترتيب من قناة طبخ قد يكون جديدًا في فيديوهات السفر.</li>
<li><strong>اسأل لماذا ينجح.</strong> هل هو الوجه الكبير أم الكلمة الواحدة أم المساحة الفارغة؟ احتفظ بهذا وغيّر الباقي.</li>
<li><strong>اصنع ثلاثة.</strong> يستطيع يوتيوب اختبار حتى ثلاث صور مصغرة للفيديو الواحد. ثلاثة ترتيبات مختلفة تعلّمك أكثر من ثلاثة ألوان.</li>
</ul>
<h2>لا يوجد عندك مثال؟</h2>
<p>ابدأ بأحد <a href="{templates}">قوالب الثمنيل الاثنين والثلاثين</a>، أو اقرأ <a href="{travel}">ماذا تفعل قنوات السفر الكبيرة</a>. وعندما تنتهي شاهد صورتك في <a href="{preview}">المعاينة</a>.</p>`,
  },
  offline: {
    title: 'برنامج تصميم ثمنيل بدون إنترنت، مجاني ومفتوح المصدر | Framecut',
    desc: 'صانع صور مصغرة يعمل بدون إنترنت وبدون حساب. استخدمه في المتصفح أو احتفظ به كملف واحد على الكمبيوتر. مفتوح المصدر، وصورك تبقى عندك.',
    h1: 'برنامج تصميم ثمنيل بدون إنترنت، مجاني ومفتوح المصدر',
    lead: 'صمّم صورك المصغرة في الطائرة أو في الخيمة أو مع إنترنت الفندق البطيء. يعمل Framecut داخل متصفحك بدون حساب، وصورك لا تغادر جهازك.',
    body: `
<h2>طريقتان للعمل بدون إنترنت</h2>
<h3>في المتصفح</h3>
<p><a href="{app}">افتح المحرر</a> مرة واحدة وصدّر صورة مصغرة واحدة. الآن عند متصفحك كل ما يحتاجه. في المرة القادمة يُفتح العنوان نفسه بدون اتصال. ويمكنك أيضًا تثبيته من قائمة المتصفح ليصبح له رمز خاص.</p>
<h3>كملف واحد</h3>
<p>حمّل <a href="https://github.com/artfull-boy/framecut/releases/latest">Framecut.html من GitHub</a>. هو ملف واحد حجمه نحو 80 ميغابايت. ضعه على الكمبيوتر أو على مفتاح USB وافتحه في Chrome أو Edge أو Firefox أو Safari. لا يحتاج إلى تثبيت. يصدر الملف مع كل إصدار، لذلك قد يكون الموقع أحدث منه قليلًا.</p>
<h2>ما الذي يعمل بدون اتصال</h2>
<p>كل شيء: قصك من الخلفية، والقوالب الاثنان والثلاثون، والخطوط العربية واللاتينية، والإيموجي، والأعلام، وخريطة العالم، وصورك المصغرة السابقة، والتصدير حتى 3840 × 2160 بكسل. تحتاج إلى الإنترنت فقط لفتح الموقع أول مرة ولرفع الصورة الجاهزة إلى يوتيوب.</p>
<h2>بدون حساب، فأين تُحفظ صوري؟</h2>
<p>في متصفحك وعلى جهازك، مع سجل مرتب حسب الأيام ومشاريع لكل سلسلة. إذا مسحت بيانات المتصفح ضاعت، فاحفظ نسخة احتياطية من وقت لآخر. والملف نفسه ينقل عملك إلى كمبيوتر آخر.</p>
{saved}
<h2>تأكد بنفسك</h2>
<p>أطفئ الواي فاي، وأضف صورة، ثم صدّر. سينجح الأمر لأن لا شيء يحتاج إلى الإرسال. وفي الصفحة أيضًا قاعدة تجعل المتصفح يرفض الاتصال بأي عنوان آخر. الموقع يعدّ الزيارات ويقيس سرعة التحميل بدون ملفات تعريف الارتباط، أما الملف الذي تحمّله فلا يفعل حتى ذلك.</p>
<h2>مفتوح المصدر</h2>
<p><a href="https://github.com/artfull-boy/framecut">الكود كله على GitHub</a> برخصة AGPL 3.0. يمكنك قراءته وتعديله واستخدامه مجانًا. وإذا نشرت نسخة معدلة، حتى كموقع، فعليك أن تنشر تعديلاتك أيضًا. للخطوط والإيموجي والصور ونماذج قص الخلفية رخص خاصة بها تجدها في <a href="https://github.com/artfull-boy/framecut/blob/main/THIRD-PARTY.md">هذه القائمة</a>.</p>
<h2>ذكاء اصطناعي لا يرسم</h2>
<p>يستخدم Framecut الذكاء الاصطناعي لمهمة واحدة: يحدد أي جزء من صورتك هو أنت حتى تُزال الخلفية. يعمل ذلك على جهازك. لا يرسم وجوهًا ولا أيدي ولا حروفًا، فتبقى أنت كما أنت.</p>
<h2>متى تناسبك أداة أخرى</h2>
<p>إذا كان عدة أشخاص يعملون على التصميم نفسه في الوقت نفسه، أو كنت تحتاج مكتبة كبيرة من الصور الجاهزة، فخدمة على الإنترنت بحسابات أنسب لك. Framecut لشخص واحد عنده صوره ويريد ثمنيلًا جيدًا بسرعة.</p>
<p>أكمل مع <a href="{templates}">القوالب</a> أو <a href="{shorts}">الصور المصغرة لفيديوهات Shorts</a> أو <a href="{resize}">تغيير الحجم</a>.</p>`,
  },
  travel: {
    title: 'ثمنيل فلوقات السفر: 8 أفكار لصورة مصغرة تلفت النظر | Framecut',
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
<h2>أظهر الطريق على الخريطة</h2>
<p>الخريطة تجيب عن سؤال "أين هذا؟" قبل أن يسأله أحد. لبلد واحد استخدم <a href="/app/#t=map">على الخريطة</a>: يمتلئ البلد باللون ويقف العلم بجانبك. ولرحلة بالسيارة أو الطائرة استخدم <a href="/app/#t=route">الرحلة</a>: اختر من أين بدأت وأين تصل، والخط يُرسم وحده. لا تكتب أسماء المدن، فلن يقرأها أحد على الهاتف.</p>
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
    title: 'خطوط ثمنيل يوتيوب: جرّب 13 خطًا عربيًا مجانيًا | Framecut',
    desc: 'اكتب عنوان الثمنيل مرة واحدة وشاهده بثلاثة عشر خطًا عربيًا مجانيًا على صورة مصغرة حقيقية. مع نصائح عن النقاط والتطويل وما يبقى مقروءًا على الهاتف.',
    h1: 'خطوط عربية للثمنيل: جرّب عنوانك بثلاثة عشر خطًا',
    lead: 'اكتب كلامك هنا، وستتغير كل الصور أثناء الكتابة. الخطوط الثلاثة عشر كلها مجانية، حتى للفيديوهات التي تكسب منها المال.',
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
      Naskh: ['Noto Naskh Arabic', 'حروف الكتب. جاد وهادئ، للمقالات المصورة والوثائقيات.'],
      Playpen: ['Playpen Sans Arabic', 'خط يد حقيقي. لملاحظة على صورة أو عنوان فيه شيء منك.'],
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
export const WORDS = { en, ar, fr };
