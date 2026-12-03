/* ==========================================================
   CONTENT / ΠΕΡΙΕΧΟΜΕΝΟ
   Κάθε κείμενο που αλλάζει ανά γλώσσα γράφεται ως { en: '...', el: '...' }.
   Αν λείπει η μία γλώσσα, εμφανίζεται η αγγλική.
   Κείμενα ίδια και στις δύο γλώσσες (π.χ. ISBN, σύνδεσμοι) γράφονται απλά.
   ========================================================== */
window.SITE_CONTENT = {

  /* ---------- 1. Στοιχεία ---------- */
  SITE: {
    name:     { en: 'Angelos Tsialides', el: 'Άγγελος Τσιαλίδης' },
    initials: { en: 'AT', el: 'ΑΤ' },
    role:     { en: 'Lacanian psychoanalyst', el: 'Λακανικός ψυχαναλυτής' },
    email: 'lacanianletter@gmail.com',
    phone: '+357 99 879967',
    blogUrl: 'https://tsialides.blogspot.com',
    // Υπηρεσία αποστολής της φόρμας επικοινωνίας (π.χ. https://formspree.io/f/xxxxxxx).
    // Αν μείνει κενό, η φόρμα ανοίγει το πρόγραμμα email του επισκέπτη.
    formEndpoint: 'https://formspree.io/f/xppradje'
  },

  /* ---------- 2. Κείμενα blog ----------
     Κάθε κείμενο είναι σε μία γλώσσα και εμφανίζεται έτσι σε όποια γλώσσα κι αν είναι ο ιστότοπος.
     status:   'published' (εμφανίζεται στον ιστότοπο) | 'draft' (πρόχειρο, δεν εμφανίζεται)
     language: 'el' | 'en'
     category: 'practice' | 'theory' | 'life' (οι ονομασίες είναι στο i18n.js)
     body:     το κείμενο σε HTML, όπως το γράφει ο επεξεργαστής του admin.html */
  POSTS: [
    {
      id: "silence-in-session",
      status: "draft", language: "el",
      date: "2026-09-10", category: "practice", read: 6,
      title: "Όταν στη συνεδρία δεν έρχονται λέξεις",
      excerpt: "Η σιωπή συχνά βιώνεται ως αποτυχία. Στην ψυχανάλυση όμως μπορεί να είναι η πρώτη μορφή που παίρνει κάτι που ζητά να ειπωθεί.",
      body: "<p>Πολλοί άνθρωποι έρχονται στην πρώτη συνάντηση με την ανησυχία ότι «δεν θα ξέρουν τι να πουν». Η ανησυχία αυτή είναι κατανοητή: στην καθημερινή ζωή η σιωπή συνήθως σημαίνει αμηχανία ή απόσταση.</p>\n<p>Στο πλαίσιο της ανάλυσης, η σιωπή δεν είναι κενό που πρέπει να γεμίσει γρήγορα. Μπορεί να είναι στιγμή σκέψης, αντίστασης, συγκίνησης ή απλώς ξεκούρασης. Ο αναλυτής δεν βιάζεται να την ερμηνεύσει· την ακούει όπως θα άκουγε και μια φράση.</p>\n<p>Με τον καιρό, πολλοί αναλυόμενοι ανακαλύπτουν ότι αυτό που δεν μπορούσε να ειπωθεί στην αρχή βρίσκει σιγά σιγά τις λέξεις του, ακριβώς επειδή δεν πιέστηκε.</p>"
    },
    {
      id: "first-meeting",
      status: "draft", language: "el",
      date: "2026-08-22", category: "practice", read: 4,
      title: "Τι συμβαίνει στην πρώτη συνάντηση",
      excerpt: "Μια πρακτική περιγραφή για όσους σκέφτονται να ξεκινήσουν: τι θα συζητήσουμε και τι δεν χρειάζεται να έχετε αποφασίσει.",
      body: "<p>Η πρώτη συνάντηση δεν είναι συνέντευξη με ερωτηματολόγιο· είναι μια ευκαιρία να μιλήσετε για ό,τι σας έφερε και να δείτε αν αυτός ο τρόπος δουλειάς σας ταιριάζει.</p>\n<p>Δεν χρειάζεται να έχετε καταλήξει σε «πρόβλημα» ή σε στόχο. Αρκεί μια διάθεση να μιλήσετε. Στο τέλος θα συζητήσουμε πρακτικά ζητήματα: συχνότητα, αμοιβή, ώρες.</p>\n<p>Συνήθως ακολουθούν δύο ή τρεις προκαταρκτικές συναντήσεις πριν αποφασίσουμε μαζί αν θα συνεχίσουμε.</p>"
    },
    {
      id: "mourning-and-time",
      status: "published", language: "el",
      date: "2026-07-05", category: "theory", read: 7,
      title: "Το πένθος δεν έχει χρονοδιάγραμμα",
      excerpt: "Από το «Πένθος και μελαγχολία» του Φρόυντ ως σήμερα: γιατί η απώλεια ζητά χρόνο και γιατί η βιασύνη να «προχωρήσουμε» συχνά την παρατείνει.",
      body: "<p>Το 1917 ο Φρόυντ περιέγραψε το πένθος ως μια εργασία: ο ψυχισμός αποσύρει σταδιακά την επένδυσή του από αυτό που χάθηκε, ανάμνηση προς ανάμνηση. Η εργασία αυτή είναι επίπονη και δεν μπορεί να συντομευτεί με απόφαση.</p>\n<p>Σήμερα συχνά αντιμετωπίζουμε το πένθος σαν διαταραχή που πρέπει να «θεραπευτεί» μέσα σε λίγους μήνες. Όμως η απώλεια αλλάζει τον τρόπο που σχετιζόμαστε με τον εαυτό μας και με τους άλλους, και αυτή η αλλαγή θέλει τον χρόνο της.</p>\n<p>Η ανάλυση δεν προσφέρει παρηγοριά με τη συνηθισμένη έννοια. Προσφέρει έναν χώρο όπου η απώλεια μπορεί να ειπωθεί ξανά και ξανά, μέχρι να γίνει μέρος της ιστορίας του ανθρώπου.</p>"
    },
    {
      id: "repetition",
      status: "published", language: "el",
      date: "2026-06-12", category: "theory", read: 5,
      title: "Γιατί επιστρέφουμε στα ίδια μοτίβα",
      excerpt: "Η ίδια σύγκρουση σε κάθε δουλειά, ο ίδιος τύπος σχέσης ξανά και ξανά. Τι ονομάζει η ψυχανάλυση «καταναγκασμό επανάληψης».",
      body: "<p>Συχνά κάποιος λέει: «Πάλι το ίδιο μου συνέβη». Η φράση περιγράφει κάτι που η ψυχανάλυση παίρνει πολύ σοβαρά: την τάση να επαναλαμβάνουμε αυτό που δεν έχουμε μπορέσει να θυμηθούμε και να επεξεργαστούμε.</p>\n<p>Η επανάληψη δεν είναι αδυναμία χαρακτήρα. Είναι ένας τρόπος με τον οποίο κάτι παλιό ζητά αναγνώριση. Στην ανάλυση, τα μοτίβα αυτά εμφανίζονται και μέσα στη σχέση με τον αναλυτή, όπου μπορούν να παρατηρηθούν χωρίς να κριθούν.</p>"
    },
    {
      id: "anxiety-as-message",
      status: "published", language: "el",
      date: "2026-05-18", category: "life", read: 5,
      title: "Το άγχος ως μήνυμα",
      excerpt: "Αντί να ρωτάμε μόνο πώς να σταματήσει το άγχος, μπορούμε να ρωτήσουμε τι προσπαθεί να μας δείξει.",
      body: "<p>Το άγχος είναι από τους πιο συχνούς λόγους για τους οποίους κάποιος ζητά βοήθεια. Είναι φυσικό να θέλουμε να φύγει όσο πιο γρήγορα γίνεται.</p>\n<p>Η ψυχαναλυτική προσέγγιση δεν υποτιμά την ανακούφιση, αλλά προτείνει και μια δεύτερη ερώτηση: σε ποιες στιγμές εμφανίζεται, τι προηγήθηκε, τι αποφεύγεται μέσα από αυτό; Συχνά το άγχος δείχνει προς μια επιθυμία ή μια σύγκρουση που δεν έχει ακόμη αναγνωριστεί.</p>"
    },
    {
      id: "online-sessions",
      status: "draft", language: "el",
      date: "2026-04-02", category: "practice", read: 4,
      title: "Ανάλυση μέσα από οθόνη: τι αλλάζει;",
      excerpt: "Οι διαδικτυακές συνεδρίες έγιναν συνηθισμένες. Τι κρατά το πλαίσιο σταθερό όταν αναλυτής και αναλυόμενος δεν βρίσκονται στο ίδιο δωμάτιο.",
      body: "<p>Η διαδικτυακή συνεδρία μπορεί να είναι μια πολύτιμη επιλογή για όσους ζουν μακριά ή μετακινούνται συχνά. Χρειάζεται όμως κάποια φροντίδα.</p>\n<p>Ένας ήσυχος, ιδιωτικός χώρος, σταθερή ώρα και σταθερή σύνδεση βοηθούν να διατηρηθεί το πλαίσιο. Αυτό που μένει αμετάβλητο είναι η ακρόαση: ο χώρος για να ειπωθεί ελεύθερα ό,τι έρχεται στον νου.</p>"
    }
  ],

  /* ---------- 3. Δημοσιεύσεις (Papers) ----------
     Κάθε δημοσίευση είναι σε μία γλώσσα (language) και εμφανίζεται έτσι σε όποια γλώσσα κι αν είναι ο ιστότοπος.
     status: "published" | "draft" (πρόχειρο, δεν εμφανίζεται)
     type: "article" | "talk" | "chapter" (οι ονομασίες είναι στο i18n.js)
     source: περιοδικό, τόμος, σελίδες ή συνέδριο · link: εξωτερικός σύνδεσμος (προαιρετικό)
     abstract: σύντομη περίληψη (απλό κείμενο) · body: κείμενο σε HTML (προαιρετικό)
     requestFile: true = κάτω από το κείμενο εμφανίζεται «Επικοινωνία με τον συγγραφέα» για αίτημα του αρχείου */
  PUBLICATIONS: [
    {
      "id": "pub-1",
      "status": "draft",
      "language": "el",
      "year": 2025,
      "type": "article",
      "title": "Η σιωπή στη συνεδρία: εμπόδιο ή μορφή λόγου;",
      "source": "Παράδειγμα Περιοδικού Ψυχανάλυσης, τ. 14, σ. 45–62",
      "link": "",
      "abstract": "Το άρθρο εξετάζει τη σιωπή του αναλυόμενου μέσα από τρεις κλινικές βινιέτες και προτείνει να διαβάζεται όχι μόνο ως αντίσταση αλλά και ως προϋπόθεση για την εμφάνιση νέου υλικού.",
      "body": "",
    "requestFile": true
    },
    {
      "id": "pub-2",
      "status": "draft",
      "language": "el",
      "year": 2025,
      "type": "talk",
      "title": "Διαδικτυακό πλαίσιο και μεταβίβαση",
      "source": "Παράδειγμα Ετήσιου Συνεδρίου, Πόλη",
      "link": "",
      "abstract": "Η ανακοίνωση παρουσιάζει παρατηρήσεις από πέντε χρόνια διαδικτυακών αναλύσεων και εξετάζει πώς η απουσία κοινού χώρου επηρεάζει τις μεταβιβαστικές εκφάνσεις.",
      "body": "",
    "requestFile": true
    },
    {
      "id": "pub-3",
      "status": "published",
      "language": "el",
      "year": 2023,
      "type": "chapter",
      "title": "Πένθος, επανάληψη και γραφή",
      "source": "Στο: Παράδειγμα συλλογικού τόμου, σ. 101–128",
      "link": "",
      "abstract": "Το κεφάλαιο συνδέει τη φροϋδική έννοια της εργασίας του πένθους με την εμπειρία της γραφής.",
      "body": "",
    "requestFile": true
    },
    {
      "id": "pub-4",
      "status": "published",
      "language": "el",
      "year": 2022,
      "type": "article",
      "title": "Το σύμπτωμα ως ερώτημα",
      "source": "Παράδειγμα Επιθεώρησης, τ. 8, σ. 12–30",
      "link": "",
      "abstract": "Το άρθρο αντιπαραβάλλει την ιατρική και την ψυχαναλυτική ανάγνωση του συμπτώματος και υποστηρίζει ότι το σύμπτωμα φέρει ένα ερώτημα του υποκειμένου που αξίζει να ακουστεί.",
      "body": "",
    "requestFile": true
    }
  ],

  /* ---------- 4. Βιβλία ----------
     Κάθε βιβλίο είναι στη γλώσσα του (language) και εμφανίζεται έτσι σε όποια γλώσσα κι αν είναι ο ιστότοπος.
     status: "published" | "draft" (πρόχειρο, δεν εμφανίζεται)
     image: εικόνα εξωφύλλου (αν δεν φορτώσει, εμφανίζεται σχεδιασμένο εξώφυλλο)
     link: σελίδα στο Lulu Bookstore · ebookLink: ebook (προαιρετικό)
     directLink: Direct Checkout Link από το Lulu Direct. Όταν υπάρχει, γίνεται το κύριο κουμπί αγοράς.
     otherEdition: id της έκδοσης σε άλλη γλώσσα (αν υπάρχει)
     titleStyled: τίτλος με μορφοποίηση για επικεφαλίδες (προαιρετικό)
     description: περιγραφή σε HTML (Quick view και σελίδα Content)
     pageText: επιπλέον κείμενο σε HTML για τη σελίδα Content, κάτω από τα κουμπιά αγοράς
     toc: πίνακας περιεχομένων [{ title, items: [[αρίθμηση, τίτλος, υποενότητες]] }] */
  BOOKS: [
    {
      "id": "therapy-or-truth",
      "status": "published",
      "language": "en",
      "title": "Therapy or Truth?",
      "subtitle": "",
      "author": "Angelos Tsialides",
      "credit": "",
      "publisher": "",
      "otherEdition": "therapeia-i-alitheia",
      "year": 2026,
      "pages": 176,
      "isbn": "978-1-291-75485-8",
      "color": "#2F5D62",
      "image": "https://assets.lulu.com/cover_thumbs/q/6/q68z6q5-front-shortedge-384.jpg",
      "link": "https://www.lulu.com/shop/angelos-tsialides/therapy-or-truth/paperback/product-q68z6q5.html",
      "ebookLink": "",
      "directLink": "",
      "short": "Why psychoanalysis cannot simply be subsumed under psychotherapy: the symptom not as a dysfunction to be cured, but as an unconscious solution that serves a truth.",
      "description": "<p>What is it that we truly seek when we turn to therapy?</p><p>Towards the end of his work, Freud came to recognise that the symptom resists: it does not disappear once and for all, but returns, as though serving a purpose that cannot be exhausted by understanding alone, nor by the restoration of psychic balance, as contemporary psychological language might put it.</p><p>Far from taking this as a sign of failure, Lacan made it a decisive point of reflection. For him, the symptom is not something to be cured, because it serves a truth: a discourse that articulates the way in which the subject relates to his enjoyment and desire. It is not, then, a dysfunction, but an unconscious solution.</p><p>This book shows why psychoanalysis cannot simply be subsumed under the broad field of psychotherapy. Its singularity lies not in offering another therapeutic technique, but in opening a space in which a truth may emerge that exceeds the image of oneself. At a time when mental health is increasingly framed in terms of regulation and symptom management, the psychoanalytic approach to the subject’s truth stands in contrast to the therapeutic pursuit of functionality, adaptation, and emotional well-being.</p><p>Written for readers who sense that suffering can neither be reduced to a demand for self-improvement nor resolved through reassurance, <em>Therapy or Truth?</em> is for those seeking an encounter with the desire that inhabits them.</p><p>Drawing on examples from psychoanalytic practice and everyday life, the book makes the ideas explored accessible and concrete.</p>",
      "pageText": "<p><em>Therapy or Truth?</em> is an introduction to the encounter between psychoanalysis and psychotherapy in terms of the fundamental difference in the questions each asks of human suffering.</p><p>Contemporary psychotherapies tend, in different ways, to orient themselves towards change, adaptation, well-being, or the construction of a more workable narrative of the self. Psychoanalysis, by contrast, begins from the proposition that the subject is not fully transparent to itself, and that this very lack of transparency constitutes its pursuit of truth, which emerges precisely where its speech escapes its intentions.</p><p>The book therefore asks what is at stake when the aim of treatment shifts from truth to therapy – or, what is lost when the question of truth is replaced by the promise of therapy – and whether the relief of suffering necessarily coincides with a fundamental shift in how one is implicated in it.</p><p>Drawing on Freud and Lacan and informed by the practice of psychoanalysis, while avoiding unnecessary technical language, <em>Therapy or Truth?</em> introduces psychoanalytic ideas through questions arising from everyday experience and the clinic: anxiety, desire, the symptom, repetition, love, transference, and the relation to others.</p><p>The book is therefore both an accessible introduction to a Lacanian orientation in psychoanalysis, offering those unfamiliar with the field a clear entry into its fundamental ideas, and a clinically rich work that draws extensively on insights arising from analytic practice, including observations of relevance to the experienced clinician.</p><p>&nbsp;</p><p><em>Therapy or Truth?</em> was originally published in Greek as <em>Θεραπεία ή Αλήθεια?</em> (2025). The present English edition also includes the English translation of his earlier work <em>Μια Γλώσσα Άλλη</em> (2023), a brief introduction to Lacanian psychoanalysis as a discourse distinct from contemporary psychology.</p>",
      "toc": [
        {
          "title": "Unit A — Psychoanalysis and Psychotherapy",
          "items": [
            [
              "1.",
              "Introduction"
            ],
            [
              "2.",
              "The unconscious: the discourse that inscribes the enjoying body"
            ],
            [
              "3.",
              "Language: not a medium, but the locus of the unconscious"
            ],
            [
              "4.",
              "The symptom and the signifier of desire"
            ],
            [
              "5.",
              "Epilogue: the subversion of the subject"
            ]
          ]
        },
        {
          "title": "Unit B — Truth",
          "items": [
            [
              "1.",
              "Introduction"
            ],
            [
              "2.",
              "Truth as hidden content"
            ],
            [
              "3.",
              "Truth as rational validity",
              [
                [
                  "3.1.",
                  "Common sense"
                ],
                [
                  "3.2.",
                  "The symptom that speaks"
                ],
                [
                  "3.3.",
                  "The subject as patient"
                ]
              ]
            ],
            [
              "4.",
              "Emotions as truth",
              [
                [
                  "4.1.",
                  "Emotions deceive"
                ],
                [
                  "4.2.",
                  "The Other’s enjoyment and the ideal image"
                ],
                [
                  "4.3.",
                  "Discourse upon emotion"
                ],
                [
                  "4.4.",
                  "Clinical vignette: the guilt that becomes anger"
                ]
              ]
            ],
            [
              "5.",
              "Anxiety does not deceive",
              [
                [
                  "5.1.",
                  "Anxiety is not fear"
                ],
                [
                  "5.2.",
                  "The uncanny object"
                ],
                [
                  "5.3.",
                  "Index of desire"
                ],
                [
                  "5.4.",
                  "Instead of treating anxiety"
                ]
              ]
            ],
            [
              "6.",
              "Truth as a functional construction",
              [
                [
                  "6.1.",
                  "A useful or a necessary construction?"
                ],
                [
                  "6.2.",
                  "Nonsensical truth (the limit of knowledge)"
                ],
                [
                  "6.3.",
                  "A subject made of discourse"
                ],
                [
                  "6.4.",
                  "For laughs instead of tears"
                ]
              ]
            ],
            [
              "7.",
              "Epilogue: the enjoyment of language"
            ]
          ]
        },
        {
          "title": "Unit C — Reason or Emotion?",
          "items": [
            [
              "1.",
              "Introduction"
            ],
            [
              "2.",
              "Logikē",
              [
                [
                  "2.1.",
                  "The names of reason",
                  [
                    [
                      "a.",
                      "Reason and its logic"
                    ],
                    [
                      "b.",
                      "Shared sense"
                    ]
                  ]
                ],
                [
                  "2.2.",
                  "An ego-centric logic"
                ],
                [
                  "2.3.",
                  "The logical preservation of a lie"
                ],
                [
                  "2.4.",
                  "The logic of the Other"
                ]
              ]
            ],
            [
              "3.",
              "Emotion",
              [
                [
                  "3.1.",
                  "A psychological view"
                ],
                [
                  "3.2.",
                  "Discourse upon biology"
                ],
                [
                  "3.3.",
                  "The function of the drive"
                ],
                [
                  "3.4.",
                  "Emotion as affect"
                ],
                [
                  "3.5.",
                  "Discourse produces affect"
                ],
                [
                  "3.6.",
                  "A clinical vignette"
                ],
                [
                  "3.7.",
                  "The integrity of the ego"
                ]
              ]
            ],
            [
              "4.",
              "The subject of discourse"
            ],
            [
              "5.",
              "Epilogue: the logos of desire"
            ]
          ]
        },
        {
          "title": "Afterword — On Transference and Truth"
        },
        {
          "title": "Appendix — An Other Language",
          "items": [
            [
              "I.",
              "An Other Language",
              [
                [
                  "a.",
                  "From presentation to question"
                ],
                [
                  "b.",
                  "The body as enunciation"
                ],
                [
                  "c.",
                  "Language, otherness, fragmentation"
                ],
                [
                  "d.",
                  "Desire and the Other Thing",
                  [
                    [
                      "i.",
                      "Scenes of identity and desire"
                    ],
                    [
                      "ii.",
                      "The enjoyment of the Other: The familiar language"
                    ]
                  ]
                ],
                [
                  "e.",
                  "An Other language"
                ]
              ]
            ],
            [
              "II.",
              "The Other Body (Note to Biology Students)",
              [
                [
                  "a.",
                  "‘I have a body’"
                ],
                [
                  "b.",
                  "From biology to psychoanalysis"
                ],
                [
                  "c.",
                  "Enjoyment and the body"
                ],
                [
                  "d.",
                  "Fantasy and fragmentation, desire and unity"
                ]
              ]
            ]
          ]
        }
      ]
    },
    {
      "id": "therapeia-i-alitheia",
      "status": "published",
      "language": "el",
      "title": "Θεραπεία ή Αλήθεια;",
      "subtitle": "",
      "author": "Άγγελος Τσιαλίδης",
      "credit": "",
      "publisher": "",
      "otherEdition": "therapy-or-truth",
      "year": 2025,
      "pages": 96,
      "isbn": "",
      "color": "#2F5D62",
      "image": "https://assets.lulu.com/cover_thumbs/7/k/7kvny67-front-shortedge-384.jpg",
      "link": "https://www.lulu.com/shop/%CE%AC%CE%B3%CE%B3%CE%B5%CE%BB%CE%BF%CF%82-%CF%84%CF%83%CE%B9%CE%B1%CE%BB%CE%AF%CE%B4%CE%B7%CF%82-and-angelos-tsialides/%CE%B8%CE%B5%CF%81%CE%B1%CF%80%CE%B5%CE%AF%CE%B1-%CE%AE-%CE%B1%CE%BB%CE%AE%CE%B8%CE%B5%CE%B9%CE%B1/paperback/product-7kvny67.html",
      "ebookLink": "",
      "directLink": "",
      "short": "Γιατί η ψυχανάλυση δεν μπορεί να ενταχθεί στις ψυχοθεραπείες: το σύμπτωμα δεν αποτελεί δυσλειτουργία προς θεραπεία, αλλά ασυνείδητη λύση που εξυπηρετεί μιαν αλήθεια.",
      "description": "<p>Ο Φρόυντ, προς το τέλος του έργου του, αναγνωρίζει ότι το σύμπτωμα αντιστέκεται: δεν εξαφανίζεται πλήρως, επανέρχεται — σαν να υπηρετεί έναν σκοπό που δεν εξαντλείται στην κατανόηση, ούτε στην αποκατάσταση της ψυχικής ισορροπίας, όπως θα έλεγε η σύγχρονη ψυχολογική γλώσσα.</p><p>Αυτή η διαπίστωση, μακριά από ένδειξη αποτυχίας, αποτέλεσε για τον Λακάν ένα κρίσιμο σημείο αναστοχασμού. Για τον ίδιο, το σύμπτωμα δεν είναι προς θεραπεία διότι εξυπηρετεί μιαν αλήθεια: έναν λόγο που αρθρώνει τον τρόπο με τον οποίο το υποκείμενο σχετίζεται με την απόλαυση και την επιθυμία του. Δεν πρόκειται λοιπόν για δυσλειτουργία, αλλά για μια ασυνείδητη λύση.</p><p>Το βιβλίο αυτό αναδεικνύει γιατί η ψυχανάλυση δεν μπορεί να ενταχθεί στο ευρύ φάσμα των ψυχοθεραπειών, καθώς δεν εργάζεται προς τη θεραπεία, αλλά προς τη δημιουργία ενός χώρου όπου μπορεί να αναδυθεί μια αλήθεια που υπερβαίνει την εικόνα του εαυτού. Σε μια εποχή όπου η έννοια της ψυχικής υγείας αντιμετωπίζεται όλο και περισσότερο ως υπόθεση ρύθμισης και διαχείρισης συμπτωμάτων, η ψυχαναλυτική λογική της αλήθειας του υποκειμένου έρχεται σε αντίστιξη με τη θεραπευτική επιδίωξη της λειτουργικότητας, της προσαρμογής και της συναισθηματικής ευεξίας.</p><p>Ένα κείμενο για αναγνώστες που αναζητούν κάτι πέρα από την αυτοβελτίωση: τη συνάντηση με την επιθυμία τους.</p>",
      "pageText": "",
      "toc": []
    },
    {
      "id": "mia-glossa-alli",
      "status": "published",
      "language": "el",
      "title": "Μια Γλώσσα Άλλη",
      "subtitle": "Γνωριμία με τη Λακανική Ψυχανάλυση",
      "author": "Άγγελος Τσιαλίδης",
      "credit": "",
      "publisher": "",
      "otherEdition": "",
      "year": 2024,
      "pages": 43,
      "isbn": "",
      "color": "#3E4A3D",
      "image": "https://assets.lulu.com/cover_thumbs/w/4/w4zd78m-front-shortedge-384.jpg",
      "link": "https://www.lulu.com/shop/angelos-tsialides-and-%CE%AC%CE%B3%CE%B3%CE%B5%CE%BB%CE%BF%CF%82-%CF%84%CF%83%CE%B9%CE%B1%CE%BB%CE%AF%CE%B4%CE%B7%CF%82/%CE%BC%CE%B9%CE%B1-%CE%B3%CE%BB%CF%8E%CF%83%CF%83%CE%B1-%CE%AC%CE%BB%CE%BB%CE%B7-%CE%B3%CE%BD%CF%89%CF%81%CE%B9%CE%BC%CE%AF%CE%B1-%CE%BC%CE%B5-%CF%84%CE%B7-%CE%BB%CE%B1%CE%BA%CE%B1%CE%BD%CE%B9%CE%BA%CE%AE-%CF%88%CF%85%CF%87%CE%B1%CE%BD%CE%AC%CE%BB%CF%85%CF%83%CE%B7/paperback/product-w4zd78m.html",
      "ebookLink": "https://www.lulu.com/shop/angelos-tsialides-and-%CE%AC%CE%B3%CE%B3%CE%B5%CE%BB%CE%BF%CF%82-%CF%84%CF%83%CE%B9%CE%B1%CE%BB%CE%AF%CE%B4%CE%B7%CF%82/%CE%BC%CE%B9%CE%B1-%CE%B3%CE%BB%CF%8E%CF%83%CF%83%CE%B1-%CE%AC%CE%BB%CE%BB%CE%B7-%CE%B3%CE%BD%CF%89%CF%81%CE%B9%CE%BC%CE%AF%CE%B1-%CE%BC%CE%B5-%CF%84%CE%B7-%CE%BB%CE%B1%CE%BA%CE%B1%CE%BD%CE%B9%CE%BA%CE%AE-%CF%88%CF%85%CF%87%CE%B1%CE%BD%CE%AC%CE%BB%CF%85%CF%83%CE%B7-ebook/ebook/product-rmegggd.html",
      "directLink": "",
      "short": "Μια πρώτη συνάντηση με τη λακανική ψυχανάλυση, μέσα από την προσωπική και κλινική εμπειρία του συγγραφέα.",
      "description": "<p>Ο Άγγελος Τσιαλίδης, με αφορμή την παρουσίαση των βιβλίων του <em>The Image of a Voice: The Mirror Stage of Jacques Lacan</em> και <em>Κοσμογονία: Σεμινάριο στο Οιδιπόδειο Σύμπλεγμα</em>, φέρνει το κοινό σε συνάντηση με το τι εστί λακανική ψυχανάλυση, μέσα από αναφορές στην προσωπική και κλινική του εμπειρία.</p>",
      "pageText": "",
      "toc": []
    },
    {
      "id": "oedipus-cosmogony-alien",
      "status": "published",
      "language": "en",
      "title": "The Oedipus, Cosmogony and the Alien",
      "subtitle": "",
      "author": "Angelos Tsialides",
      "credit": "",
      "publisher": "",
      "otherEdition": "",
      "year": 2023,
      "pages": 44,
      "isbn": "",
      "color": "#5B4E3A",
      "image": "https://assets.lulu.com/cover_thumbs/m/2/m22kyrp-front-shortedge-384.jpg",
      "link": "https://www.lulu.com/shop/angelos-tsialides/the-oedipus-cosmogony-and-the-alien/paperback/product-m22kyrp.html",
      "ebookLink": "",
      "directLink": "",
      "short": "The Oedipus complex read through Lacan: not as a developmental phase, but as a structure through which gender itself emerges.",
      "description": "<p>Lacan, in interpreting Freud, went beyond the part of psychological observation of the Oedipus Complex, i.e. the behavioural image given by the script of the myth, where it is reduced to a phase of human development observed around the age of four. Through Lacan, we encounter a metapsychological structure motivating this scenario, whereby we are not dealing with gender relations that guide it but rather whereby gender emerges through this very process. And because we are no longer talking about a boy or a girl but about a subject of λόγος, we locate an unconscious desire coming from parents that leads the subject through this process that is nothing but a Cosmogony.</p><p>This booklet comprises the script of the seminar given at Birkbeck University, on 23rd November 2019, for the School of the Freudian Letter, based on which the book <em>Κοσμογονία: Σεμινάριο στο Οιδιπόδειο Σύμπλεγμα</em> was written.</p><p>It addresses all people interested in psychoanalysis or in the Oedipus complex and requires no previous knowledge in order to be read.</p>",
      "pageText": "",
      "toc": []
    },
    {
      "id": "kosmogonia",
      "status": "published",
      "language": "el",
      "title": "Κοσμογονία",
      "subtitle": "Σεμινάριο στο Οιδιπόδειο Σύμπλεγμα",
      "author": "Άγγελος Τσιαλίδης",
      "credit": "",
      "publisher": "",
      "otherEdition": "",
      "year": 2023,
      "pages": 198,
      "isbn": "",
      "color": "#6B3F5A",
      "image": "https://assets.lulu.com/cover_thumbs/k/r/kr6zzn-front-shortedge-384.jpg",
      "link": "https://www.lulu.com/shop/angelos-tsialides-and-%CE%AC%CE%B3%CE%B3%CE%B5%CE%BB%CE%BF%CF%82-%CF%84%CF%83%CE%B9%CE%B1%CE%BB%CE%AF%CE%B4%CE%B7%CF%82/%CE%BA%CE%BF%CF%83%CE%BC%CE%BF%CE%B3%CE%BF%CE%BD%CE%AF%CE%B1-%CF%83%CE%B5%CE%BC%CE%B9%CE%BD%CE%AC%CF%81%CE%B9%CE%BF-%CF%83%CF%84%CE%BF-%CE%BF%CE%B9%CE%B4%CE%B9%CF%80%CF%8C%CE%B4%CE%B5%CE%B9%CE%BF-%CF%83%CF%8D%CE%BC%CF%80%CE%BB%CE%B5%CE%B3%CE%BC%CE%B1/paperback/product-kr6zzn.html",
      "ebookLink": "",
      "directLink": "",
      "short": "Μια ανάγνωση του Οιδιπόδειου συμπλέγματος με οδηγό τον Λακάν, πέρα από τη γνώριμη εικόνα της παιδικής αντιζηλίας.",
      "description": "<p>Το βιβλίο αυτό αποτελεί μια διάνοιξη του ορίζοντα του Οιδιπόδειου συμπλέγματος πέρα από την εκδοχή με την οποία το γνωρίζουμε. Αντί να προσκρούουμε στη συμπεριφορική εικόνα με την οποία είναι εδραιωμένο στη λαϊκή αντίληψη, αυτήν του παιδιού που έλκεται από τον γονέα του αντίθετου φύλου και που εκδηλώνει αντιζηλία προς τον γονέα του ίδιου φύλου, έχοντας τον Λακάν ως καθοδηγητή συναντιόμαστε με έναν είδους ζήλο του όντος που ομιλεί, με τον οποίον ποιεί κόσμους για να εγγράψει την εμπειρία της απόλαυσής του. Αποκτούμε μια γεύση του τι εστί επιθυμία.</p><p>Με προσανατολισμό την επιθυμία, η συγγραφή του παρόντος έργου αποτελεί ένα έμπρακτο εγχείρημα μετάδοσης της ψυχαναλυτικής εμπειρίας, μέσα από λογής καθημερινά περιστατικά που ακουμπούν μια ευρεία θεματολογία.</p>",
      "pageText": "",
      "toc": []
    },
    {
      "id": "image-of-a-voice",
      "status": "published",
      "language": "en",
      "title": "The Image of a Voice",
      "titleStyled": "The Image of <em>a</em> Voice",
      "subtitle": "The Mirror Stage of Jacques Lacan",
      "author": "Angelos Tsialides",
      "credit": "Illustrations: Stella Violari",
      "publisher": "Scribe of the Letter",
      "otherEdition": "",
      "year": 2021,
      "pages": 197,
      "isbn": "978-1-7947-7686-9",
      "color": "#4A5D78",
      "image": "https://assets.lulu.com/cover_thumbs/7/n/7n9pyw-front-shortedge-384.jpg",
      "link": "https://www.lulu.com/shop/angelos-tsialides-and-stella-violari/the-image-of-a-voice/paperback/product-7n9pyw.html",
      "ebookLink": "",
      "directLink": "",
      "short": "Lacan's mirror stage, explained through illustrations and examples from everyday life, mythology and the clinic.",
      "description": "<p>It has been since forever that man as a speaking subject has used metaphors to describe the world. Jacques Lacan is the first to bring this fact into a psychoanalytic context, noting that this very metaphorization draws reference from another metaphor that is primordial, where the individual takes his mirror image as a representation of his being.</p><p>Man is granted access to his body through his mirror reflection that he mistakes as his own self, which means that the speaking being defines themselves by what characterises that image. The mirror stage is about the constitution of oneself that takes place through the process where the subject attempts to identify with the locus from which the image receives its description.</p><p>This book illustrates the mirror stage of Jacques Lacan not only in the metaphorical sense of the word, but also literally: plurality of illustrations supports the text that is full of examples from everyday life, popular stories, mythology and psychoanalytic cases. <em>The Image of a Voice</em> addresses not only the audience that desires to be introduced to the field of Lacanian psychoanalysis, but also those whose desire has led them to the path of psychoanalytic formation, whether practicing analysts or not.</p>",
      "pageText": "<p><em>The Image of a Voice</em> offers an illustrated introduction to Lacan’s mirror stage, written for readers wishing to discover psychoanalysis without prior familiarity with its concepts.</p><p>Beginning with the 1949 essay in <em>Écrits</em> and drawing on Lacan’s later teaching, it moves beyond an account of how identification with an image forms the ego to explore its clinical consequences. Everyday examples, mythology and clinical narratives show how the words and desire of the Other shape our experience of ourselves, our bodies and our relationships.</p><p>The illustrations make the text more inviting and enjoyable to read, while its exploration remains firmly grounded in clinical practice. Its distinctive movement from image towards voice and desire provides a starting point for introducing students to both Lacanian thought and what is at stake in psychoanalysis.</p>",
      "toc": [
        {
          "title": "BODY",
          "items": [
            [
              "",
              "Introducing the Looking-Glass: The Imaginary Relation"
            ],
            [
              "",
              "Mediation: The Symbolic Relation"
            ],
            [
              "",
              "A Body defined by the Signifier"
            ],
            [
              "",
              "Transitivism"
            ],
            [
              "",
              "Inversion"
            ],
            [
              "",
              "The Threshold of the Visible World"
            ],
            [
              "",
              "<em>Das Unheimliche</em> and the Fragmented Body"
            ],
            [
              "",
              "Beauty Immortality Death"
            ],
            [
              "",
              "Enjoyment Truth Desire"
            ],
            [
              "",
              "Relation = Participation"
            ],
            [
              "",
              "Synopsis: Half-a-Conclusion"
            ],
            [
              "",
              "Exodos"
            ]
          ]
        },
        {
          "title": "APPENDIX",
          "items": [
            [
              "",
              "The Case of Steve"
            ]
          ]
        }
      ]
    }
  ]
};
