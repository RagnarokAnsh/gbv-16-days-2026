/* ==========================================================================
   16 Days of Activism 2026 — content & configuration
   Edit this file to change videos, slogans, quiz questions or the data endpoint.
   ========================================================================== */

window.GBV_CONFIG = {
  /* Paste the Google Apps Script "Web app" URL here (see backend/README.md).
     While empty, submissions are only kept in the visitor's browser. */
  DATA_ENDPOINT: "https://script.google.com/macros/s/AKfycbyEaGC6PqCbtjYtUGynLyHCL513Cgvi8hZrxrV_P_B6GI_R6lTIL5n4KEmjYtW0zSkh/exec",

  /* Videos. Use either a YouTube ID (the part after "watch?v=") or an mp4 path.
     Leave both empty to show the "coming soon" placeholder.
     Optional: start (seconds to skip), duration (shown on the card), poster (image path). */
  VIDEOS: [
    // https://www.youtube.com/watch?v=54BTJI6aWG8 (UN Women)
    { title: "BELIEVE. Five women and girls killed every hour.", youtubeId: "54BTJI6aWG8", start: 5, src: "", poster: "" },
    { title: "Men and Allies: Take Action", youtubeId: "", src: "", poster: "" }
  ],

  /* Set to true once result emails are switched on in the Google Apps Script
     (SEND_RESULT_EMAILS). The quiz results screen then mentions the email. */
  EMAIL_RESULTS: false,

  HASHTAGS: "#16Days  #OrangeTheWorld  #EndGBV  #UNiTE"
};

window.GBV_SLOGANS = {
  generic: [
    "Orange is the New Loud: Speak Up, Stand Strong, End Impunity!",
    "Justice Isn't Optional, Safety Isn't a Luxury—UNiTE for Every Woman and Girl!",
    "16 Days to Spark the Change, 365 Days to Keep Her Safe.",
    "No Excuses, No Impunity: Rewrite the Rules for a Violence-Free Future.",
    "Protect the Survivor, Empower the Voice—Make Every Space Safe."
  ],
  men: [
    "Real Strength Doesn't Cause Fear. It Defends. Be an Ally.",
    "Chivalry Isn't Dead. It Just Calls Out Sexism When It Hears It.",
    "Locker Room Talk? More Like Lack-of-Character Talk. Silence Isn't an Option.",
    "Raise Your Sons to Respect. Raise Your Voice to Protect. Be Part of the Change.",
    "Violence Against Women: Not Cool. Not OK. Not on Our Watch."
  ]
};

/* 16 Days, 16 Ways to Act — one entry per campaign day (25 Nov → 10 Dec 2026).
   "obs" = international day falling on that date (optional).
   "link" = optional call to action. Hashes like #quiz-subtle / #frame-men open the tools. */
window.GBV_JOURNEY = [
  {
    obs: "International Day for the Elimination of Violence against Women",
    title: "Orange the World",
    text: "The campaign begins. Wear orange, add the UNiTE frame to your profile picture and tell people why ending violence against women and girls matters to you.",
    link: { label: "Add the UNiTE frame", href: "#frame-generic" }
  },
  {
    title: "Know the forms of violence",
    text: "Violence can be physical, sexual, psychological or economic, and it happens online too. Learning to recognise it is the first step to stopping it.",
    link: { label: "Take the Subtle Forms quiz", href: "#quiz-subtle" }
  },
  {
    title: "Save the helplines",
    text: "Find the GBV helplines and support services where you live, save them in your phone and share them with friends and family. You never know who might need them.",
    link: { label: "Find support on GBV Connect", href: "https://gbvconnect.org/" }
  },
  {
    title: "Believe survivors",
    text: "If someone tells you about violence, listen without judgement, believe them and respect their choices. A survivor-centred response puts their safety and wishes first."
  },
  {
    obs: "International Women Human Rights Defenders Day",
    title: "Stand with defenders",
    text: "Women human rights defenders face threats and attacks because of their work. Amplify their voices and share their stories."
  },
  {
    title: "Make online spaces safe",
    text: "Don't forward non-consensual images or \"jokes\" at someone's expense. Report abuse, block harassers and check in on anyone being targeted.",
    link: { label: "See how violence moves online", href: "#theme" }
  },
  {
    obs: "World AIDS Day",
    title: "Connect health and safety",
    text: "Violence against women and HIV are closely linked. Support survivor-centred health services that are confidential, accessible and free of stigma."
  },
  {
    obs: "International Day for the Abolition of Slavery",
    title: "Spot exploitation",
    text: "Trafficking and exploitation hit women and girls hard. Learn the warning signs and know where to report your concerns."
  },
  {
    obs: "International Day of Persons with Disabilities",
    title: "Leave no one behind",
    text: "Women and girls with disabilities face higher risks of violence and more barriers to support. Push for services that everyone can reach."
  },
  {
    title: "Talk to boys and young men",
    text: "Raise sons to respect. Talk about consent, healthy relationships and what real strength looks like.",
    link: { label: "Add the Men as Allies frame", href: "#frame-men" }
  },
  {
    obs: "International Volunteer Day",
    title: "Give your time",
    text: "Volunteer with, or donate to, a local women's organisation or shelter. They are on the front line of support for survivors."
  },
  {
    obs: "National Day of Remembrance and Action on Violence Against Women (Canada)",
    title: "Remember and act",
    text: "On the anniversary of the 1989 École Polytechnique attack in Montréal, remember the women and girls lost to gender-based violence, and turn remembrance into action."
  },
  {
    title: "Call it out",
    text: "Sexist \"banter\" and \"locker room talk\" normalise disrespect, and silence isn't an option. Use the 5Ds: Distract, Delegate, Document, Delay, Direct.",
    link: { label: "Share a slogan", href: "#slogans" }
  },
  {
    title: "Demand accountability",
    text: "Ending impunity means perpetrators and institutions answer for their failures. Ask your leaders what they are doing to ensure justice for survivors."
  },
  {
    obs: "International Anti-Corruption Day",
    title: "Justice without favours",
    text: "Corruption lets perpetrators escape justice. Support transparent, accountable justice systems that survivors can trust."
  },
  {
    obs: "Human Rights Day",
    title: "Women's rights are human rights",
    text: "The 16 Days end on Human Rights Day, a reminder that violence against women is a human rights violation. Share what you've learned, and keep going 365 days a year.",
    link: { label: "Take the Awareness quiz", href: "#quiz-awareness" }
  }
];

/* Online & offline continuum — the spaces where violence happens */
window.GBV_CONTINUUM = [
  {
    id: "home", label: "Home", title: "At home",
    looks: ["Physical or sexual abuse by a partner or family member",
      "Control over money, movement or friends, often disguised as \"care\"",
      "Threats, insults and constant criticism"],
    act: ["Check in on friends and family, and listen without judgement",
      "Learn the signs of coercive control",
      "Share local helplines and support services"]
  },
  {
    id: "work", label: "Workplace", title: "At work",
    looks: ["Sexual harassment and unwanted comments",
      "Being interrupted, dismissed or told you're \"too sensitive\"",
      "Threats to someone's job, pay or promotion"],
    act: ["Back up colleagues who speak up",
      "Use safe, confidential reporting channels",
      "Push for clear policies and real accountability"]
  },
  {
    id: "public", label: "Public spaces", title: "In public spaces",
    looks: ["Catcalling and verbal harassment",
      "Groping on public transport",
      "Following, stalking or intimidation"],
    act: ["Use the 5Ds: Distract, Delegate, Document, Delay, Direct",
      "Only step in when it is safe for you",
      "Check on the person afterwards"]
  },
  {
    id: "online", label: "Online", title: "Online",
    looks: ["Cyberstalking and doxxing",
      "Sharing intimate or edited images without consent",
      "Pile-ons and \"just a joke\" abuse in group chats"],
    act: ["Never forward non-consensual images",
      "Report, block and keep evidence for the survivor",
      "Support the person targeted. Don't blame them"]
  }
];

/* answer = index of the correct option (0 = A, 1 = B, ...) */
window.GBV_QUIZZES = {
  awareness: {
    title: "16 Days of Activism (2026) Awareness Quiz",
    short: "Awareness Quiz",
    questions: [
      {
        q: "The 16 Days of Activism campaign begins on November 25 and ends on December 10. What is the significance of December 10?",
        options: ["International Women's Day", "Human Rights Day", "World Health Day", "Universal Children's Day"],
        answer: 1,
        why: "Linking November 25 to December 10 highlights that violence against women is a fundamental human rights violation."
      },
      {
        q: "Which color is globally recognized as the official symbol of a brighter future free from violence against women and girls?",
        options: ["Purple", "White", "Orange", "Teal"],
        answer: 2,
        why: "\"Orange the World\" is the campaign's signature call to action, representing optimism and a violence-free future."
      },
      {
        q: "According to global estimates by UN Women and the WHO, roughly what proportion of women worldwide have experienced physical or sexual violence in their lifetime?",
        options: ["1 in 10", "1 in 5", "1 in 3", "1 in 2"],
        answer: 2,
        why: "Around 736 million women globally are affected, making it one of the most pervasive human rights violations today."
      },
      {
        q: "The 2026 UNiTE theme emphasizes \"ending impunity.\" What does \"impunity\" mean in the context of gender-based violence?",
        options: [
          "Providing free medical care to survivors",
          "Exemption from punishment or freedom from the injurious consequences of an action",
          "Creating anonymous reporting hotlines",
          "Establishing international peace treaties"
        ],
        answer: 1,
        why: "Ending impunity means holding perpetrators legally accountable rather than letting crimes go unpunished."
      },
      {
        q: "Which historical activists' assassination in 1960 inspired the November 25 date for the International Day for the Elimination of Violence against Women?",
        options: [
          "The Pankhurst sisters (United Kingdom)",
          "The Mirabal sisters (Dominican Republic)",
          "The Grimké sisters (United States)",
          "The Brontë sisters (United Kingdom)"
        ],
        answer: 1,
        why: "Patria, Minerva, and María Teresa Mirabal were political activists murdered by the Trujillo dictatorship in the Dominican Republic."
      },
      {
        q: "What is \"technology-facilitated gender-based violence\" (TFGBV)?",
        options: [
          "Using AI to detect and prevent online harassment",
          "Harm committed or amplified using digital tools, such as cyberstalking, doxxing, and non-consensual image sharing",
          "A lack of access to smartphones and the internet in rural areas",
          "Workplace discrimination in the technology sector"
        ],
        answer: 1,
        why: "Online abuse often spills into offline harm and silences women's voices in public spaces."
      },
      {
        q: "What does a \"survivor-centered approach\" prioritize when responding to gender-based violence?",
        options: [
          "Speeding up media coverage of high-profile cases",
          "Prioritizing the rights, needs, safety, and wishes of the survivor above all else",
          "Ensuring legal proceedings happen without the survivor's involvement",
          "Focusing exclusively on public awareness billboards"
        ],
        answer: 1,
        why: "It empowers survivors to make their own choices about legal, medical, and support pathways."
      },
      {
        q: "Which landmark 1979 UN treaty is often described as an international bill of rights for women?",
        options: [
          "The Geneva Convention",
          "CEDAW (Convention on the Elimination of All Forms of Discrimination Against Women)",
          "The Kyoto Protocol",
          "The Universal Declaration of Human Rights"
        ],
        answer: 1,
        why: "Adopted by the UN General Assembly in 1979, it sets clear standards for achieving gender equality."
      },
      {
        q: "What is \"bystander intervention\" in preventing harassment and violence?",
        options: [
          "Waiting for law enforcement to arrive before taking any notice",
          "Safely stepping in, distracting, or offering support when witnessing harmful behavior",
          "Recording an incident on a phone to post on social media",
          "Confronting an aggressor with physical force"
        ],
        answer: 1,
        why: "Simple, safe actions (like the \"5Ds\": Distract, Delegate, Document, Delay, Direct) can stop harassment early."
      },
      {
        q: "According to the 2026 theme—\"Ensure justice, protect survivors, end impunity\"—which systemic gap most often prevents survivors from achieving justice?",
        options: [
          "Too many specialized women's courts",
          "Underreporting due to stigma, victim-blaming, and weak enforcement of existing laws",
          "Excessive funding for local shelters",
          "Overly strict penalties for minor offenses"
        ],
        answer: 1,
        why: "Laws only protect survivors when justice systems are accessible, empathetic, and enforced."
      }
    ]
  },

  subtle: {
    title: "Subtle Forms of Violence Quiz",
    short: "Subtle Forms of Violence Quiz",
    questions: [
      {
        q: "A team leader repeatedly interrupts a female colleague during project meetings, then praises the exact same idea two minutes later when a male coworker repeats it. When she points it out, the leader laughs and says, \"Don't be so sensitive, we're all on the same team.\" What dynamic is this scenario illustrating?",
        options: [
          "Constructive feedback delivered with humor",
          "Gaslighting and workplace dismissal that minimizes unequal treatment",
          "Standard brainstorming etiquette",
          "Effective conflict resolution"
        ],
        answer: 1,
        why: "Calling someone \"too sensitive\" shifts blame onto the person raising a valid issue instead of addressing exclusionary behavior."
      },
      {
        q: "A young woman receives a promotion that requires occasional travel. Her partner says, \"I support your career completely, I just worry about who will keep an eye on things at home and whether people will take you seriously if you're away so much.\" How can this statement function as a subtle form of control?",
        options: [
          "It uses protective framing to plant guilt and subtly discourage her independence",
          "It gives clear household budgeting advice",
          "It demonstrates open-minded negotiation",
          "It is strictly a neutral question about travel logistics"
        ],
        answer: 0,
        why: "Coercive or controlling behavior often sounds like \"care\" or \"worry\" while nudging a person to shrink their opportunities."
      },
      {
        q: "At a family gathering, a teenage girl is told, \"Sit properly, lower your voice, and let your brother finish speaking — boys naturally speak louder.\" Over time, what impact can everyday remarks like this have on girls?",
        options: [
          "They help girls build stronger public-speaking skills",
          "They enforce rigid gender roles and normalize silencing girls' voices early on",
          "They have no lasting effect once school starts",
          "They encourage equal participation in family decisions"
        ],
        answer: 1,
        why: "Everyday double standards teach girls to self-censor and treat unequal expectations as normal."
      },
      {
        q: "Someone shares an edited, unflattering photo of a classmate in a group chat as a \"joke,\" and when she asks for it to be taken down, members reply, \"Relax, it's just banter — don't ruin the vibe.\" Why does this count as subtle technology-facilitated harm?",
        options: [
          "It respects digital consent because no password was stolen",
          "It uses peer pressure and \"just a joke\" deflection to dismiss non-consensual image sharing and boundary violations",
          "It only affects people who leave the chat",
          "It is a harmless icebreaker"
        ],
        answer: 1,
        why: "Dismissing discomfort as \"banter\" pressures targets into staying quiet while digital harm spreads."
      },
      {
        q: "A woman's partner transfers money for groceries each week, tracks every receipt, and questions any small purchase she makes with her own freelance earnings, calling it \"being smart with finances.\" What pattern does this behavior point toward?",
        options: [
          "Healthy joint financial planning",
          "Financial control disguised as prudence, limiting her autonomy and independence",
          "Routine tax preparation",
          "Generous household budgeting"
        ],
        answer: 1,
        why: "Economic control doesn't always look like locking someone out of accounts; scrutinizing every choice and creating fear around spending can restrict freedom just as effectively."
      }
    ]
  }
};
